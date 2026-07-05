import { createClerkClient } from "@clerk/express";
import type { User } from "@workspace/db";
import { storage } from "../storage";

export const FREE_GENERATION_LIMIT = 3;

// One-time credit pack sold for users who don't want a subscription.
export const CREDIT_PACK = { credits: 20, amount: 500 } as const;

export type Plan = "free" | "premium" | "agency";

export async function getOrCreateUser(clerkId: string): Promise<User> {
  let user = await storage.getUser(clerkId);
  if (!user) {
    const clerk = createClerkClient({ secretKey: process.env.CLERK_SECRET_KEY });
    const clerkUser = await clerk.users.getUser(clerkId);
    const email =
      clerkUser.emailAddresses.find((e) => e.id === clerkUser.primaryEmailAddressId)?.emailAddress ??
      clerkUser.emailAddresses[0]?.emailAddress ??
      "";
    user = await storage.upsertUser(clerkId, email);
  }
  return user;
}

export function freeGenerationsRemaining(user: Pick<User, "isPremium" | "freeGenerationsUsed">): number {
  if (user.isPremium) return Number.POSITIVE_INFINITY;
  return Math.max(0, FREE_GENERATION_LIMIT - user.freeGenerationsUsed);
}
