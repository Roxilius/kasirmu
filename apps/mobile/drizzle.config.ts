import type { Config } from "drizzle-kit";

// Konfig drizzle-kit untuk SQLite di Expo (driver "expo"). Migrasi di-generate ke
// src/db/migrations lalu dibundel via babel-plugin-inline-import + useMigrations.
export default {
  dialect: "sqlite",
  driver: "expo",
  schema: "./src/db/schema/index.ts",
  out: "./src/db/migrations",
} satisfies Config;
