import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import type { OutboxEntry } from "@kasirmu/types";

/**
 * Antrian mutasi offline (SDD §7.1/§7.4). `payload` = JSON; `status` mengikuti
 * OutboxEntry: pending → sending → synced | needs_review.
 */
export const outbox = sqliteTable("outbox", {
  id: text("id").primaryKey(),
  kind: text("kind").notNull(),
  idempotencyKey: text("idempotency_key").notNull(),
  payload: text("payload", { mode: "json" }).$type<unknown>(),
  status: text("status").$type<OutboxEntry["status"]>().notNull(),
  attempts: integer("attempts").notNull(),
  lastError: text("last_error"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export type OutboxRow = typeof outbox.$inferSelect;
