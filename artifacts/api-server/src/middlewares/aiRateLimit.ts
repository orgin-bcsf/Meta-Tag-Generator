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

export const transcribeRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  keyGenerator: userKeyGenerator,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "rate_limit_exceeded" },
  skipFailedRequests: false,
});
