import { openDatabaseSync } from "expo-sqlite";
import { drizzle } from "drizzle-orm/expo-sqlite";
import * as schema from "./schema";

const DB_NAME = "kasirmu.db";

/**
 * Titik isolasi driver SQLite. HANYA file ini + `reactive.ts` yang menyentuh
 * `expo-sqlite`/`drizzle-orm/expo-sqlite`. Untuk swap ke op-sqlite (production,
 * SDD §4) cukup ganti di kedua file ini — schema/DAO/fitur tak berubah.
 *
 * `enableChangeListener` wajib agar `useLiveQuery` (reactive query) bekerja.
 */
export const sqliteDb = openDatabaseSync(DB_NAME, {
  enableChangeListener: true,
});

/**
 * DEV wipe: drop semua tabel (termasuk `__drizzle_migrations`) lewat koneksi yang
 * SUDAH terbuka → migrasi + seed jalan ulang dari awal bersih. Sengaja TIDAK pakai
 * `deleteDatabaseSync`: di Expo Go koneksi native bertahan lintas reload JS, jadi
 * hapus-file gagal (SQLITE_BUSY) tanpa kill app. Drop-table jalan walau file dipakai.
 * Aktifkan `EXPO_PUBLIC_RESET_DB=1` di .env, reload sekali, lalu kosongkan lagi.
 */
if (process.env.EXPO_PUBLIC_RESET_DB === "1") {
  const tables = sqliteDb.getAllSync<{ name: string }>(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'",
  );
  sqliteDb.execSync("PRAGMA foreign_keys = OFF");
  for (const { name } of tables) sqliteDb.execSync(`DROP TABLE IF EXISTS "${name}"`);
  sqliteDb.execSync("PRAGMA foreign_keys = ON");
}

export const db = drizzle(sqliteDb, { schema });

export type DB = typeof db;
