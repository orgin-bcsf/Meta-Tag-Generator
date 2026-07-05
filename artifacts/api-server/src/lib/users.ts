import { createClerkClient } from "@clerk/express";
import type { User } from "@workspace/db";
import { storage } from "../storage";

export const FREE_GENERATION_LIMIT = 3;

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
