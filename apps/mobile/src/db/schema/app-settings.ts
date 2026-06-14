import { sqliteTable, text } from "drizzle-orm/sqlite-core";

/**
 * Key-value untuk setting app & cache sesi non-sensitif:
 * `rememberedEmail`, profil sesi (AuthUser JSON), `activeOutletId`.
 * Token sensitif TETAP di expo-secure-store (SDD §10.2), bukan di sini.
 */
export const appSettings = sqliteTable("app_settings", {
  key: text("key").primaryKey(),
  /** Nilai JSON-encoded (string apa pun lewat JSON.stringify). */
  value: text("value"),
});

export type AppSettingRow = typeof appSettings.$inferSelect;
