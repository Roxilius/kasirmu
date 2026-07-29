import { defineConfig } from "vitest/config";

/**
 * Agregator monorepo: `npx vitest` dari root menjalankan tiap paket memakai
 * config-nya masing-masing (mobile butuh alias "@" — lihat apps/mobile/vitest.config.ts).
 *
 * Jalur resmi CI tetap `pnpm test` (turbo → script test tiap paket); file ini
 * supaya pemanggilan dari root tidak diam-diam melewatkan alias dan gagal resolve.
 */
export default defineConfig({
  test: {
    projects: ["packages/calc", "packages/contracts", "apps/mobile"],
  },
});
