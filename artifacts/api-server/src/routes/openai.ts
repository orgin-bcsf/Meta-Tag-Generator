import { Router, type IRouter } from "express";
import { Buffer } from "node:buffer";
import {
  openai,
  ensureCompatibleFormat,
  speechToText,
} from "@workspace/integrations-openai-ai-server/audio";
import type { Request, Response } from "express";
import { requireAuth } from "../middlewares/requireAuth";
import {
  voiceChatRateLimit,
  voiceChatDemoRateLimit,
} from "../middlewares/aiRateLimit";
import { getOrCreateUser } from "../lib/users";
import { logger } from "../lib/logger";

const router: IRouter = Router();

// Voice profiles surfaced in the UI, each mapped to a gpt-audio voice.
const VOICE_MAP = {
  professional: "alloy",
  energetic: "nova",
  calm: "onyx",
} as const;
type VoiceProfile = keyof typeof VOICE_MAP;

const SYSTEM_PROMPT = `You are CapGen's voice brainstorming partner for short-form video creators on TikTok, Instagram Reels, and YouTube Shorts. Help the user brainstorm video ideas, hooks, captions, and hashtags out loud. Speak naturally and conversationally, and keep spoken replies concise — 2 to 4 sentences unless the user asks for more. Be upbeat, practical, and specific.`;

// Bound decoded audio to reject junk/garbage payloads before they reach the
// paid ffmpeg/OpenAI path. The route-level express.json limit already caps the
// encoded body at 25mb; these bound the decoded audio a turn may contain.
const MIN_AUDIO_BYTES = 512;
const MAX_AUDIO_BYTES = 20 * 1024 * 1024;
// Hard ceiling for a single turn's server work so an early client disconnect or
// a slow/hung upstream cannot keep consuming OpenAI/CPU spend indefinitely.
const TURN_TIMEOUT_MS = 60_000;
const BASE64_RE = /^[A-Za-z0-9+/]+={0,2}$/;

async function runVoiceChat(req: Request, res: Response): Promise<void> {
    const audio =
      typeof req.body?.audio === "string" ? (req.body.audio as string) : "";
    if (!audio || !BASE64_RE.test(audio) || audio.length % 4 !== 0) {
      res.status(400).json({ error: "invalid_request" });
      return;
    }

    const profileRaw =
      typeof req.query.voice === "string" ? req.query.voice : "professional";
    const profile: VoiceProfile =
      profileRaw in VOICE_MAP ? (profileRaw as VoiceProfile) : "professional";
    const voice = VOICE_MAP[profile];

    const audioBuffer = Buffer.from(audio, "base64");
    if (
      audioBuffer.length < MIN_AUDIO_BYTES ||
      audioBuffer.length > MAX_AUDIO_BYTES
    ) {
      res.status(400).json({ error: "invalid_audio" });
      return;
    }

    // Tie all expensive downstream work to the request lifecycle: abort on client
    // disconnect or when the per-turn deadline elapses so we never keep paying for
    // OpenAI/CPU work the client can no longer receive.
    const controller = new AbortController();
    const onClose = (): void => controller.abort();
    req.on("close", onClose);
    const timeout = setTimeout(() => controller.abort(), TURN_TIMEOUT_MS);
    const cleanup = (): void => {
      clearTimeout(timeout);
      req.off("close", onClose);
    };

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    const send = (obj: unknown): void => {
      if (!res.writableEnded) res.write(`data: ${JSON.stringify(obj)}\n\n`);
    };

    try {
      const { buffer, format } = await ensureCompatibleFormat(audioBuffer);

      // Best-effort transcription of the user's turn so the chat shows both
      // sides. The assistant reply (gpt-audio) consumes the audio directly and
      // does NOT need this text, so run it CONCURRENTLY with the reply instead
      // of blocking on it — otherwise every turn pays Whisper latency before
      // the spoken response can even start. A failure here must not abort the
      // reply. Awaited before res.end() so we never write after the stream ends.
      const transcriptionPromise = speechToText(buffer, format)
        .then((userText) => {
          if (userText.trim()) {
            send({ type: "user_transcript", data: userText.trim() });
          }
        })
        .catch((err) => {
          logger.warn({ err }, "voice-chat: user transcription failed");
        });

      const audioBase64 = buffer.toString("base64");
      const stream = await openai.chat.completions.create(
        {
          model: "gpt-audio",
          modalities: ["text", "audio"],
          audio: { voice, format: "pcm16" },
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            {
              role: "user",
              content: [
                {
                  type: "input_audio",
                  input_audio: { data: audioBase64, format },
                },
              ],
            },
          ],
          stream: true,
        },
        { signal: controller.signal },
      );

      for await (const chunk of stream) {
        if (controller.signal.aborted) break;
        const delta = chunk.choices?.[0]?.delta as
          | { audio?: { transcript?: string; data?: string } }
          | undefined;
        if (!delta) continue;
        if (delta.audio?.transcript) {
          send({ type: "transcript", data: delta.audio.transcript });
        }
        if (delta.audio?.data) {
          send({ type: "audio", data: delta.audio.data });
        }
      }

      // On a normal finish, let the concurrent transcription settle so its
      // user_transcript (if any) is flushed before we close the stream — it has
      // usually resolved long before the spoken reply finishes, so this rarely
      // adds latency. On an aborted turn (client disconnect / deadline) do NOT
      // wait on Whisper: tear down immediately so a disconnect can't keep the
      // request (and paid work) alive until transcription returns.
      if (!controller.signal.aborted) {
        await transcriptionPromise;
      }

      cleanup();
      if (!res.writableEnded) {
        send({ done: true });
        res.end();
      }
    } catch (err) {
      cleanup();
      // A client disconnect / deadline abort is expected teardown, not a fault.
      if (controller.signal.aborted) {
        if (!res.writableEnded) res.end();
        return;
      }
      logger.error({ err }, "voice-chat: stream failed");
      if (res.headersSent) {
        if (!res.writableEnded) {
          send({ type: "error", error: "voice_chat_failed" });
          res.end();
        }
      } else {
        res.status(500).json({ error: "voice_chat_failed" });
      }
    }
}

// Premium, authenticated voice chat used in the dashboard.
router.post(
  "/openai/voice-chat",
  requireAuth,
  voiceChatRateLimit,
  async (req, res): Promise<void> => {
    const clerkId = (req as { userId?: string }).userId ?? "";
    const user = await getOrCreateUser(clerkId);
    if (!user.isPremium) {
      res.status(403).json({ error: "premium_required" });
      return;
    }
    await runVoiceChat(req, res);
  },
);

// Public, unauthenticated demo on the landing page. A hard per-IP rate limit
// bounds anonymous OpenAI spend; there is no auth or premium gate here.
router.post(
  "/openai/voice-chat/public",
  voiceChatDemoRateLimit,
  async (req, res): Promise<void> => {
    await runVoiceChat(req, res);
  },
);

export default router;
