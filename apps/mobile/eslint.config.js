// Flat config ESLint untuk Expo (SDK 54).
// Plugin `import` sudah didaftarkan eslint-config-expo — jangan daftarkan ulang
// (flat config menolak redefinisi plugin), cukup nyalakan rule-nya.
const fs = require("node:fs");
const path = require("node:path");
const expoConfig = require("eslint-config-expo/flat");

/**
 * Arah dependensi (docs/conventions.md §6). Lapisan dari atas ke bawah:
 *
 *   app  →  features  →  stores · queries · sync  →  core · db · services · shared
 *
 * Aturan di bawah menegakkannya secara otomatis — sebelumnya §6 hanya dokumen,
 * jadi 24 pelanggaran menumpuk tanpa ketahuan.
 */

const FEATURES_DIR = path.join(__dirname, "src/features");
const features = fs
  .readdirSync(FEATURES_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);

/**
 * Satu zone per fitur: fitur X dilarang mengimpor fitur mana pun selain dirinya.
 * Dibuat per-fitur (bukan satu zone `from: ./src/features`) karena rule ini
 * me-resolve path relatif ke absolut — satu zone lebar akan ikut memblokir
 * impor antar-file di dalam fitur yang sama.
 */
const crossFeatureZones = features.map((feature) => ({
  target: `./src/features/${feature}/**`,
  from: features.filter((other) => other !== feature).map((other) => `./src/features/${other}`),
  message: `features/${feature} tidak boleh mengimpor fitur lain. Yang dipakai bersama naikkan ke stores/ (state), queries/ (baca), core/ (usecase), atau shared/.`,
}));

const layerZones = [
  {
    target: ["./src/shared/**", "./src/services/**", "./src/db/**", "./src/core/**"],
    from: ["./src/features", "./src/stores", "./src/queries", "./src/sync"],
    message:
      "Lapisan dasar (shared/services/db/core) tidak boleh mengimpor lapisan di atasnya. Balik arahnya lewat port atau callback (lihat services/http/client.setAuthCallbacks).",
  },
  {
    target: "./src/queries/**",
    from: ["./src/stores", "./src/sync"],
    message: "queries/ adalah sisi BACA murni. Mutasi ke features/*/actions.ts atau core/usecases.",
  },
  {
    target: "./src/**",
    from: "./app",
    message: "src/ tidak boleh mengimpor app/ (route hanya titik masuk).",
  },
  {
    // Usecase hanya boleh kenal port-nya sendiri + paket @kasirmu/*.
    target: "./src/core/usecases/**",
    from: ["./src/db", "./src/services", "./src/adapters", "./src/stores", "./src/queries"],
    message:
      "Usecase hanya boleh mengenal port (core/ports.ts). Implementasi konkret dirakit di core/container.ts.",
  },
];

module.exports = [
  ...expoConfig,
  {
    ignores: ["dist/*", ".expo/*", "node_modules/*"],
  },
  {
    // File konfigurasi dieksekusi Node (CommonJS), bukan bundel RN.
    files: ["*.config.js", "*.config.ts"],
    languageOptions: {
      globals: { __dirname: "readonly", module: "writable", require: "readonly" },
    },
  },
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    rules: {
      "import/no-restricted-paths": ["error", { zones: [...crossFeatureZones, ...layerZones] }],
    },
  },
];
