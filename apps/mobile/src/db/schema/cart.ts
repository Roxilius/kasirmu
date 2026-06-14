import { sqliteTable, text } from "drizzle-orm/sqlite-core";

/**
 * Draft POS berjalan (tahan app-kill, SDD §7.1). Single-row (id "active");
 * `state` = JSON cermin slice POS persisten (cart, held, member, diskon).
 * db/ tak boleh impor features → tipe konkret dicasting di lapisan fitur.
 */
export const cartDraft = sqliteTable("cart_draft", {
  id: text("id").primaryKey(),
  state: text("state", { mode: "json" }).$type<unknown>(),
});

export type CartDraftRow = typeof cartDraft.$inferSelect;
