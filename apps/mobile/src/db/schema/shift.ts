import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

/**
 * Shift aktif device (single-writer per device, SDD §7.3). Saat ini menyimpan
 * shift yang sedang berjalan; rekap/closed menyusul. `kasAwal` = integer rupiah.
 */
export const shift = sqliteTable("shift", {
  id: text("id").primaryKey(),
  code: text("code").notNull(),
  outletId: text("outlet_id").notNull(),
  openedAt: text("opened_at").notNull(),
  kasAwal: integer("kas_awal").notNull(),
});

export type ShiftRow = typeof shift.$inferSelect;
