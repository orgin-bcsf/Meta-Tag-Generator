import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, captionsTable } from "@workspace/db";
import {
  GenerateCaptionsBody,
  GenerateCaptionsResponse,
  ListCaptionHistoryResponse,
} from "@workspace/api-zod";
import { logger } from "../lib/logger";
import { requireAuth } from "../middlewares/requireAuth";
import { captionGenerateRateLimit } from "../middlewares/aiRateLimit";
import { storage } from "../storage";
import OpenAI from "openai";

const router: IRouter = Router();

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

router.post("/captions/generate", requireAuth, captionGenerateRateLimit, async (req, res): Promise<void> => {
  const clerkId: string = (req as any).userId;

  // Check premium status
  const user = await storage.getUser(clerkId);
  if (!user?.isPremium) {
    res.status(403).json({ error: "premium_required" });
    return;
  }

  const parsed = GenerateCaptionsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { description, mood } = parsed.data;

  try {
    const moodPromptMap: Record<string, string> = {
      energetic: "high energy, action-oriented, uses power words, exclamation points, dynamic language",
      professional: "polished, authoritative, clear, confident, business-appropriate",
      viral: "hook-driven, curiosity-inducing, scroll-stopping, trending language, relatable",
      funny: "humorous, witty, playful, self-aware, uses light sarcasm or wordplay",
      inspirational: "uplifting, motivational, thought-provoking, empowering, heartfelt",
      chill: "relaxed, casual, conversational, laid-back, authentic",
    };

    const moodDesc = moodPromptMap[mood] || mood;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 500,
      messages: [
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
      ],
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
