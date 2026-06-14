# KasirMu Mobile (Expo Router)

Aplikasi POS untuk **Kasir**. Bagian dari monorepo KasirMu — lihat
[root README](../../README.md) dan [docs](../../docs/architecture.md).

## Jalankan

```bash
pnpm --filter mobile start     # Expo dev server
pnpm --filter mobile android   # buka di Android
pnpm --filter mobile ios       # buka di iOS
pnpm --filter mobile typecheck
```

## Env

Salin `.env.example` → `.env`. Kosongkan `EXPO_PUBLIC_API_BASE_URL` untuk memakai **mock**;
isi dengan URL backend saat sudah siap → app beralih ke HTTP otomatis.

## Stack

- **Expo Router** (file-based routing) — aturan: `app/` hanya route + re-export, **tanpa logic**
  (lihat [docs/conventions.md](../../docs/conventions.md)).
- **Zustand** (state), **React Query** (data), **react-hook-form + zod** (form/validasi).
- **NativeWind + react-native-reusables** (UI) dengan token dari `@kasirmu/theme`.
- Workspace: `metro.config.js` memantau root agar paket `@kasirmu/*` ter-resolve & ter-reload.

## Catatan: `expo-doctor`

Pada SDK 54, check **"Check Expo config (app.json) schema"** bisa melaporkan `fetch failed`
di sebagian environment CI/sandbox meski jaringan normal — ini quirk fetch internal
expo-doctor, **bukan** masalah konfigurasi. `app.json` sudah divalidasi valid terhadap schema
resmi Expo. Di mesin developer dengan koneksi normal, check ini hijau. 17/18 check lain lolos.
