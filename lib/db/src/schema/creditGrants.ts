import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";

// Records each completed one-time credit purchase, keyed by the Stripe checkout
// session id. Used to make credit granting idempotent: Stripe delivers webhook
// events at least once, so we insert-on-conflict-do-nothing and only add
// credits when the row is newly inserted.
export const creditGrantsTable = pgTable("credit_grants", {
  sessionId: text("session_id").primaryKey(),
  clerkId: text("clerk_id").notNull(),
  credits: integer("credits").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type CreditGrant = typeof creditGrantsTable.$inferSelect;
export type InsertCreditGrant = typeof creditGrantsTable.$inferInsert;
