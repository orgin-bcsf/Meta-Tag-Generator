import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, captionsTable } from "@workspace/db";
import {
  GenerateCaptionsBody,
  GenerateCaptionsResponse,
  ListCaptionHistoryResponse,
} from "@workspace/api-zod";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";
import { logger } from "../lib/logger";
import { requireAuth } from "../middlewares/requireAuth";
import { captionGenerateRateLimit } from "../middlewares/aiRateLimit";
import { storage } from "../storage";
import { getOrCreateUser, FREE_GENERATION_LIMIT } from "../lib/users";
import OpenAI from "openai";

const router: IRouter = Router();

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const moodPromptMap: Record<string, string> = {
  energetic: "high energy, action-oriented, uses power words, exclamation points, dynamic language",
  professional: "polished, authoritative, clear, confident, business-appropriate",
  viral: "hook-driven, curiosity-inducing, scroll-stopping, trending language, relatable",
  funny: "humorous, witty, playful, self-aware, uses light sarcasm or wordplay",
  inspirational: "uplifting, motivational, thought-provoking, empowering, heartfelt",
  chill: "relaxed, casual, conversational, laid-back, authentic",
};

function buildCaptionMessages(description: string, mood: string): ChatCompletionMessageParam[] {
  const moodDesc = moodPromptMap[mood] || mood;
  return [
    {
      role: "system",
      content: `You are a viral short-form video content specialist who creates captions and hashtags for TikTok, Instagram Reels, and YouTube Shorts. You understand what makes content perform well algorithmically and what resonates with audiences.`,
    },
    {
      role: "user",
      content: `Create content for a short-form video with the following description:
"${description}"

Mood/Tone: ${mood} (${moodDesc})

Generate exactly this JSON structure with no other text:
{
  "captions": [
    "Caption option 1 (1-3 sentences, ${mood} tone, engaging)",
    "Caption option 2 (1-3 sentences, different angle, ${mood} tone)",
    "Caption option 3 (1-3 sentences, another approach, ${mood} tone)"
  ],
  "hashtags": [
    "#hashtag1",
    "#hashtag2",
    "#hashtag3",
    "#hashtag4",
    "#hashtag5"
  ]
}

Rules:
- Captions should be distinct from each other (different hooks, angles, or structures)
- Hashtags should be a mix of high-volume and niche-relevant ones
- No emojis in captions unless they significantly improve the ${mood} tone
- Keep captions under 200 characters each`,
    },
  ];
}

router.post("/captions/generate", requireAuth, captionGenerateRateLimit, async (req, res): Promise<void> => {
  const clerkId: string = (req as any).userId;

  const user = await getOrCreateUser(clerkId);

  const parsed = GenerateCaptionsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { description, mood } = parsed.data;

  // Atomically consume a free credit up front for non-premium users. This
  // charges on attempt so the quota can't be bypassed and can't be raced.
  if (!user.isPremium) {
    const consumed = await storage.consumeFreeGeneration(clerkId, FREE_GENERATION_LIMIT);
    if (!consumed) {
      res.status(403).json({ error: "free_limit_reached" });
      return;
    }
  }

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 500,
      messages: buildCaptionMessages(description, mood),
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      res.status(500).json({ error: "No response from AI" });
      return;
    }

    let parsed_ai: { captions: string[]; hashtags: string[] };
    try {
      parsed_ai = JSON.parse(content);
    } catch {
      req.log.error({ content }, "Failed to parse AI JSON response");
      res.status(500).json({ error: "Failed to parse AI response" });
      return;
    }

    const [saved] = await db
      .insert(captionsTable)
      .values({
        clerkId,
        description,
        mood,
        captions: parsed_ai.captions,
        hashtags: parsed_ai.hashtags,
      })
      .returning();

    res.json(
      GenerateCaptionsResponse.parse({
        id: saved.id,
        description: saved.description,
        mood: saved.mood,
        captions: saved.captions,
        hashtags: saved.hashtags,
        createdAt: saved.createdAt?.toISOString() ?? null,
      })
    );
  } catch (err) {
    logger.error({ err }, "Caption generation failed");
    res.status(500).json({ error: "Caption generation failed" });
  }
});

router.post("/captions/generate/stream", requireAuth, captionGenerateRateLimit, async (req, res): Promise<void> => {
  const clerkId: string = (req as any).userId;

  const user = await getOrCreateUser(clerkId);

  const parsed = GenerateCaptionsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { description, mood } = parsed.data;

  // Atomically consume a free credit before streaming starts. Consuming up
  // front (rather than after completion) means a client disconnect can't be
  // used to receive generated content without spending quota.
  if (!user.isPremium) {
    const consumed = await storage.consumeFreeGeneration(clerkId, FREE_GENERATION_LIMIT);
    if (!consumed) {
      res.status(403).json({ error: "free_limit_reached" });
      return;
    }
  }

  res.setHeader("Content-Type", "application/x-ndjson");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();

  const write = (obj: unknown): void => {
    res.write(JSON.stringify(obj) + "\n");
  };

  let aborted = false;
  req.on("close", () => {
    aborted = true;
  });

  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 500,
      stream: true,
      messages: buildCaptionMessages(description, mood),
    });

    let full = "";
    for await (const chunk of stream) {
      if (aborted) return;
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) {
        full += delta;
        write({ type: "delta", text: delta });
      }
    }

    if (aborted) return;

    let parsed_ai: { captions: string[]; hashtags: string[] };
    try {
      parsed_ai = JSON.parse(full);
    } catch {
      req.log.error({ full }, "Failed to parse AI JSON response (stream)");
      write({ type: "error", error: "Failed to parse AI response" });
      res.end();
      return;
    }

    const [saved] = await db
      .insert(captionsTable)
      .values({
        clerkId,
        description,
        mood,
        captions: parsed_ai.captions,
        hashtags: parsed_ai.hashtags,
      })
      .returning();

    write({
      type: "done",
      result: GenerateCaptionsResponse.parse({
        id: saved.id,
        description: saved.description,
        mood: saved.mood,
        captions: saved.captions,
        hashtags: saved.hashtags,
        createdAt: saved.createdAt?.toISOString() ?? null,
      }),
    });
    res.end();
  } catch (err) {
    logger.error({ err }, "Caption stream generation failed");
    if (!res.headersSent) {
      res.status(500).json({ error: "Caption generation failed" });
    } else if (!aborted) {
      write({ type: "error", error: "Caption generation failed" });
      res.end();
    }
  }
});

router.get("/captions/history", requireAuth, async (req, res): Promise<void> => {
  const clerkId: string = (req as any).userId;
  try {
    const history = await db
      .select()
      .from(captionsTable)
      .where(eq(captionsTable.clerkId, clerkId))
      .orderBy(desc(captionsTable.createdAt))
      .limit(20);

    res.json(
      ListCaptionHistoryResponse.parse(
        history.map((item) => ({
          id: item.id,
          description: item.description,
          mood: item.mood,
          captions: item.captions,
          hashtags: item.hashtags,
          createdAt: item.createdAt.toISOString(),
        }))
      )
    );
  } catch (err) {
    logger.error({ err }, "Failed to fetch caption history");
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

export default router;
