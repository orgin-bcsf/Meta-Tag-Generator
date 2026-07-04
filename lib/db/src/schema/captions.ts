import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const captionsTable = pgTable("captions", {
  id: serial("id").primaryKey(),
  clerkId: text("clerk_id").notNull(),
  description: text("description").notNull(),
  mood: text("mood").notNull(),
  captions: text("captions").array().notNull(),
  hashtags: text("hashtags").array().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertCaptionSchema = createInsertSchema(captionsTable).omit({ id: true, createdAt: true });
export type InsertCaption = z.infer<typeof insertCaptionSchema>;
export type Caption = typeof captionsTable.$inferSelect;
