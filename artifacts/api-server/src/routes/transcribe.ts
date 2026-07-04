import { Router, type IRouter } from "express";
import express from "express";
import OpenAI, { toFile } from "openai";
import { requireAuth } from "../middlewares/requireAuth";
import { transcribeRateLimit } from "../middlewares/aiRateLimit";
import { storage } from "../storage";
import { logger } from "../lib/logger";

const router: IRouter = Router();

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

// ISO-639-1 codes supported for explicit language selection. Anything not in
// this set (including "auto" or an empty value) means "let the model
// auto-detect the spoken language".
const SUPPORTED_LANGUAGES = new Set([
  "en", // English
  "hi", // Hindi
  "es", // Spanish
  "fr", // French
  "de", // German
  "pt", // Portuguese
  "it", // Italian
  "ja", // Japanese
  "zh", // Chinese
  "ko", // Korean
  "ar", // Arabic
  "ru", // Russian
]);

// Map an incoming Content-Type to a filename + type the transcription API
// understands. Different browsers record different containers (Chrome/Firefox
// produce webm/opus, Safari produces mp4/aac).
function resolveAudioFile(contentType: string | undefined): {
  filename: string;
  type: string;
} {
  const ct = (contentType || "").toLowerCase();
  if (ct.includes("mp4") || ct.includes("m4a") || ct.includes("aac")) {
    return { filename: "recording.mp4", type: "audio/mp4" };
  }
  if (ct.includes("mpeg") || ct.includes("mp3")) {
    return { filename: "recording.mp3", type: "audio/mpeg" };
  }
  if (ct.includes("wav")) {
    return { filename: "recording.wav", type: "audio/wav" };
  }
  if (ct.includes("ogg")) {
    return { filename: "recording.ogg", type: "audio/ogg" };
  }
  // Default to webm, which is what Chromium-based browsers produce.
  return { filename: "recording.webm", type: "audio/webm" };
}

router.post(
  "/captions/transcribe",
  requireAuth,
  transcribeRateLimit,
  express.raw({
    type: ["audio/*", "application/octet-stream"],
    limit: "25mb",
  }),
  async (req: any, res): Promise<void> => {
    try {
      const clerkId: string = req.userId;
      const user = await storage.getUser(clerkId);
      if (!user?.isPremium) {
        res.status(403).json({ error: "premium_required" });
        return;
      }

      if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        res.status(400).json({ error: "No audio data received" });
        return;
      }

      const requestedLanguage =
        typeof req.query.language === "string"
          ? req.query.language.toLowerCase()
          : "";
      const language = SUPPORTED_LANGUAGES.has(requestedLanguage)
        ? requestedLanguage
        : undefined;

      const { filename, type } = resolveAudioFile(req.headers["content-type"]);
      const file = await toFile(req.body, filename, { type });

      const transcription = await openai.audio.transcriptions.create({
        file,
        model: "gpt-4o-mini-transcribe",
        response_format: "json",
        // When omitted, the model auto-detects the spoken language.
        ...(language ? { language } : {}),
      });

      res.json({ text: transcription.text });
    } catch (err) {
      logger.error({ err }, "Transcription failed");
      res.status(500).json({ error: "Transcription failed" });
    }
  },
);

export default router;
