import { sqliteTable, text } from "drizzle-orm/sqlite-core";

/** Cursor/lastSyncAt per koleksi untuk pull delta (SDD §7.1). */
export const syncMeta = sqliteTable("sync_meta", {
  collection: text("collection").primaryKey(),
  cursor: text("cursor"),
  updatedAt: text("updated_at"),
});

export type SyncMetaRow = typeof syncMeta.$inferSelect;
