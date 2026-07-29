import path from "node:path";
import { defineConfig } from "vitest/config";

/**
 * Test unit untuk lapisan murni saja: `src/core/**` (usecase + port).
 *
 * Sengaja TIDAK menjalankan test komponen/hook — lapisan itu butuh RN runtime.
 * Usecase bisa diuji di Node karena semua dependensinya disuntik lewat port
 * (SQLite/HTTP/jam/uuid tak pernah diimpor langsung).
 */
export default defineConfig({
  resolve: {
    // Cermin `paths` di tsconfig.json ("@/*" → "./*").
    alias: { "@": path.resolve(__dirname) },
  },
  test: {
    environment: "node",
    include: ["src/core/**/*.test.ts"],
  },
});
