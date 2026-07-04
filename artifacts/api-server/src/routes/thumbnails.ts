import { Router, type IRouter } from "express";
import { GenerateThumbnailBody, GenerateThumbnailResponse } from "@workspace/api-zod";
import { logger } from "../lib/logger";
import { requireAuth } from "../middlewares/requireAuth";
import { thumbnailGenerateRateLimit } from "../middlewares/aiRateLimit";
import { storage } from "../storage";
import OpenAI from "openai";

const router: IRouter = Router();

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const stylePromptMap: Record<string, string> = {
  bold: "bold, high-contrast, vivid saturated colors, punchy, large focal subject, MrBeast-style clickbait energy, dramatic lighting",
  minimal: "clean, minimal, lots of negative space, elegant simple composition, muted refined palette, modern",
  cinematic: "cinematic, moody dramatic lighting, filmic color grade, shallow depth of field, epic and atmospheric",
  playful: "playful, fun, bright cheerful colors, energetic, cartoonish accents, friendly and approachable",
  luxury: "luxury, premium, champagne-gold and warm neutral tones, sophisticated, sleek, high-end aesthetic",
};

router.post(
  "/thumbnails/generate",
  requireAuth,
  thumbnailGenerateRateLimit,
  async (req, res): Promise<void> => {
    const clerkId: string = (req as any).userId;

    const user = await storage.getUser(clerkId);
    if (!user?.isPremium) {
      res.status(403).json({ error: "premium_required" });
      return;
    }

    const parsed = GenerateThumbnailBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }

    const { description, style, format } = parsed.data;
    const styleDesc = stylePromptMap[style] ?? style;
    const size = format === "portrait" ? "1024x1536" : "1536x1024";

    const prompt = `A scroll-stopping thumbnail for a short-form video (${
      format === "portrait" ? "vertical 9:16 for TikTok/Reels/Shorts" : "horizontal 16:9 for YouTube"
    }).

Subject: ${description}

Visual style: ${styleDesc}.

Requirements:
- Eye-catching, high visual impact, clear single focal point that reads well as a small thumbnail
- Strong composition and lighting that stands out in a crowded feed
- No text, no captions, no logos, no watermarks
- Professional, polished, and clickable`;

    try {
      const result = await openai.images.generate({
        model: "gpt-image-1",
        prompt,
        size,
        n: 1,
      });

      const b64 = result.data?.[0]?.b64_json;
      if (!b64) {
        res.status(500).json({ error: "No image returned from AI" });
        return;
      }

      res.json(
        GenerateThumbnailResponse.parse({
          imageDataUrl: `data:image/png;base64,${b64}`,
          format,
        })
      );
    } catch (err) {
      logger.error({ err }, "Thumbnail generation failed");
      res.status(500).json({ error: "Thumbnail generation failed" });
    }
  }
);

export default router;
