import { pgTable, text, boolean, timestamp, integer } from "drizzle-orm/pg-core";

export const usersTable = pgTable("users", {
  clerkId: text("clerk_id").primaryKey(),
  email: text("email").notNull(),
  isPremium: boolean("is_premium").notNull().default(false),
  // Subscription tier: 'free' | 'premium' | 'agency'. isPremium is true for
  // both paid tiers; plan distinguishes entitlements like priority processing.
  plan: text("plan").notNull().default("free"),
  freeGenerationsUsed: integer("free_generations_used").notNull().default(0),
  // One-time purchased generation credits (consumed after the free trial runs
  // out, for users who don't want a subscription).
  credits: integer("credits").notNull().default(0),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type User = typeof usersTable.$inferSelect;
export type InsertUser = typeof usersTable.$inferInsert;
