# CLAUDE.md — Konteks untuk AI / Claude Code

Panduan ringkas agar AI bekerja konsisten di repo ini. Detail lengkap di `docs/`.

## Apa ini

KasirMu = SaaS POS multi-tenant (UMKM Indonesia). Monorepo **pnpm + Turborepo**:

- `apps/web` — Next.js 16 (App Router, React 19, Redux, Tailwind v4, shadcn/ui). Admin + Owner.
- `apps/mobile` — Expo Router (Zustand, React Query, react-hook-form, zod, NativeWind + rnr). Kasir.
- `packages/@kasirmu/*` — `types`, `constants`, `calc`, `format`, `contracts`, `theme`, `mock`,
  plus config `tsconfig` & `eslint-config`.

Backend (Spring Boot + PostgreSQL, db-per-tenant) **belum ada** → jalan dengan **mock**,
env-switchable via `API_BASE_URL`. `kasirmumobile/` (di luar workspace) = donor referensi, jangan dikembangkan.

## Perintah

```bash
pnpm install
pnpm web | pnpm mobile | pnpm dev
pnpm typecheck | pnpm lint | pnpm test | pnpm format
pnpm --filter @kasirmu/calc test
```

## Aturan keras (lihat docs/conventions.md)

1. **Jangan duplikasi tipe domain** — hanya di `@kasirmu/types`.
2. **Jangan re-implement kalkulasi uang** — wajib `@kasirmu/calc` (`roundRp` HALF_UP, urut
   subtotal→−diskon→+pajak, total cocok server ±Rp0). Ubah rumus = update golden fixtures + test.
3. **`packages/*` pure TS** — tanpa React/next/react-native/DOM/I/O.
4. **Mobile `app/` tanpa logic** — hanya route + re-export screen; logic di `src/features/*`.
5. **Uang = integer rupiah**; soft-delete via `deleted_at`; line item pakai snapshot kolom.
6. **UI** pakai token `@kasirmu/theme` (tanpa hardcode warna); web shadcn/ui, mobile rnr+NativeWind.
7. Envelope respons `ApiResponse<T>`; validasi boundary pakai zod `@kasirmu/contracts`.

## Saat menambah kode

- Cari util/komponen yang sudah ada sebelum membuat baru.
- Wire API = **camelCase** (BE serialisasi camelCase via Jackson/OpenAPI; DB tetap snake_case → konversi di sisi BE). FE **tidak** perlu lapisan konversi snake↔camel ("BE ready = tinggal isi env").
- Jalankan `pnpm typecheck` + `pnpm lint` sebelum menyatakan selesai.

## Pointer

`docs/architecture.md` (system design) · `docs/conventions.md` (aturan) ·
`docs/ui-guidelines.md` (design system) · `docs/DB-SCHEMA.md` + `db/migration` (schema).
