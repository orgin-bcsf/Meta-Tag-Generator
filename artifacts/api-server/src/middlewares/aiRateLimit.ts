import { rateLimit, ipKeyGenerator } from "express-rate-limit";
import type { Request } from "express";

function userKeyGenerator(req: Request): string {
  const userId = (req as any).userId as string | undefined;
  if (userId) return userId;
  return req.ip ? ipKeyGenerator(req.ip) : "anonymous";
}

export const captionGenerateRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  keyGenerator: userKeyGenerator,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "rate_limit_exceeded" },
  skipFailedRequests: false,
});

export const thumbnailGenerateRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  keyGenerator: userKeyGenerator,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "rate_limit_exceeded" },
  skipFailedRequests: false,
});

// Public, unauthenticated "try it" endpoint. Keyed strictly by IP (there is no
// user) and kept low to bound OpenAI spend from anonymous traffic. The primary
// one-per-visitor gate is a cookie; this is the abuse backstop.
export const anonCaptionRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  keyGenerator: (req) => (req.ip ? ipKeyGenerator(req.ip) : "anonymous"),
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "rate_limit_exceeded" },
  skipFailedRequests: false,
});

export const transcribeRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  keyGenerator: userKeyGenerator,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "rate_limit_exceeded" },
  skipFailedRequests: false,
});

// Voice chat is a cost-amplifying speech-to-speech operation (each turn runs
// transcription + gpt-audio streaming). Keep the per-user turn budget tight to
// bound OpenAI spend, in line with the other paid audio route (transcribe).
export const voiceChatRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  keyGenerator: userKeyGenerator,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "rate_limit_exceeded" },
  skipFailedRequests: false,
});

// Public, unauthenticated voice-chat demo on the landing page. Each turn runs
// transcription + gpt-audio, so keep the anonymous per-IP budget very low to
// bound OpenAI spend from guests before they sign up. Deliberately capped at a
// short taste (3 replies) so interested guests are nudged to create an account
// to keep talking, rather than getting an open-ended free demo.
export const voiceChatDemoRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 3,
  keyGenerator: (req) => (req.ip ? ipKeyGenerator(req.ip) : "anonymous"),
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "rate_limit_exceeded" },
  skipFailedRequests: false,
});
