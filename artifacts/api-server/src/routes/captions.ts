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
import { captionGenerateRateLimit, anonCaptionRateLimit } from "../middlewares/aiRateLimit";
import { storage } from "../storage";
import { getOrCreateUser, FREE_GENERATION_LIMIT } from "../lib/users";
import OpenAI from "openai";

// Cookie that marks an anonymous visitor as having used their one free "try it"
// generation. It's a soft gate (a user can clear cookies); the IP rate limit is
// the real abuse backstop.
const ANON_TRY_COOKIE = "capgen_anon_used";

// For a non-premium user, spend a free-trial generation first, then fall back to
// purchased credits. Both operations are atomic. Returns true if a generation
// was allowed (and charged), false if the user has nothing left to spend.
async function consumeGenerationQuota(clerkId: string): Promise<boolean> {
  const usedFree = await storage.consumeFreeGeneration(clerkId, FREE_GENERATION_LIMIT);
  if (usedFree) return true;
  const usedCredit = await storage.consumeCredit(clerkId);
  return usedCredit != null;
}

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

// gpt-4o-mini occasionally emits JSON wrapped in markdown fences or with a
// trailing comma before a closing ] / }, which makes JSON.parse throw and turns
// a normal generation into a 500 the user has to retry. Strip those artifacts
// before parsing so a stray comma never fails the whole request.
function parseCaptionJson(raw: string): { captions: string[]; hashtags: string[] } {
  let text = raw.trim();
  const fence = text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fence) text = fence[1].trim();
  text = text.replace(/,(\s*[}\]])/g, "$1");
  return JSON.parse(text);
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

  // Charge on attempt (free trial, then credits) so the quota can't be bypassed
  // or raced. Premium/agency users are unlimited.
  if (!user.isPremium) {
    const allowed = await consumeGenerationQuota(clerkId);
    if (!allowed) {
      res.status(403).json({ error: "free_limit_reached" });
      return;
    }
  }

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 500,
      response_format: { type: "json_object" },
      messages: buildCaptionMessages(description, mood),
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      res.status(500).json({ error: "No response from AI" });
      return;
    }

    let parsed_ai: { captions: string[]; hashtags: string[] };
    try {
      parsed_ai = parseCaptionJson(content);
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

  // Charge before streaming starts (free trial, then credits). Consuming up
  // front (rather than after completion) means a client disconnect can't be
  // used to receive generated content without spending quota.
  if (!user.isPremium) {
    const allowed = await consumeGenerationQuota(clerkId);
    if (!allowed) {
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
      response_format: { type: "json_object" },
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
      parsed_ai = parseCaptionJson(full);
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

// Public "try before signup" endpoint: one free, non-streaming generation for
// anonymous visitors. No auth. Gated by a cookie (one per visitor) plus an IP
// rate limit as the abuse backstop. Results are NOT persisted (no account yet).
router.post("/captions/generate/public", anonCaptionRateLimit, async (req, res): Promise<void> => {
  if (req.cookies?.[ANON_TRY_COOKIE]) {
    res.status(403).json({ error: "signup_required" });
    return;
  }

  const parsed = GenerateCaptionsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { description, mood } = parsed.data;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 500,
      response_format: { type: "json_object" },
      messages: buildCaptionMessages(description, mood),
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      res.status(500).json({ error: "No response from AI" });
      return;
    }

    let parsed_ai: { captions: string[]; hashtags: string[] };
    try {
      parsed_ai = parseCaptionJson(content);
    } catch {
      req.log.error({ content }, "Failed to parse AI JSON response (public)");
      res.status(500).json({ error: "Failed to parse AI response" });
      return;
    }

    // Mark this visitor as having used their free try. httpOnly so client JS
    // can't trivially read/forge it; long-lived so it persists across visits.
    res.cookie(ANON_TRY_COOKIE, "1", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 1000 * 60 * 60 * 24 * 30,
      path: "/",
    });

    res.json({ captions: parsed_ai.captions, hashtags: parsed_ai.hashtags });
  } catch (err) {
    logger.error({ err }, "Public caption generation failed");
    res.status(500).json({ error: "Caption generation failed" });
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
