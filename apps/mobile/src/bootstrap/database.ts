import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import { db } from "@/src/db/client";
import migrations from "@/src/db/migrations/migrations";

export interface MigrationState {
  success: boolean;
  error?: Error;
}

/**
 * Jalankan migrasi skema lokal saat cold start (SDD §7.4 — migrasi sebelum sync).
 * Mengembalikan `{ success, error }`; root layout menahan splash sampai `success`.
 */
export function useDatabaseMigrations(): MigrationState {
  return useMigrations(db, migrations);
}
