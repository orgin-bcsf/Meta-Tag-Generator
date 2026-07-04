import { Router, type IRouter } from "express";
import express from "express";
import OpenAI, { toFile } from "openai";
import { requireAuth } from "../middlewares/requireAuth";
import { storage } from "../storage";
import { logger } from "../lib/logger";

const router: IRouter = Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

router.post(
  "/captions/transcribe",
  requireAuth,
  express.raw({ type: ["audio/*", "application/octet-stream"], limit: "25mb" }),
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

      const file = await toFile(req.body, "recording.webm", {
        type: "audio/webm",
      });

      const transcription = await openai.audio.transcriptions.create({
        file,
        model: "whisper-1",
      });

      res.json({ text: transcription.text });
    } catch (err) {
      logger.error({ err }, "Transcription failed");
      res.status(500).json({ error: "Transcription failed" });
    }
  },
);

export default router;
