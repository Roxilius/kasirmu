# KasirMu — Monorepo

SaaS Point-of-Sale (POS) multi-tenant untuk UMKM Indonesia. Monorepo ini berisi aplikasi
**web** (Next.js) dan **mobile** (Expo / React Native) beserta paket TypeScript bersama
(`@kasirmu/*`) yang dipakai keduanya.

> Backend (Spring Boot + PostgreSQL, database-per-tenant) **belum dikembangkan**. Tahap ini
> berjalan dengan **mock data** yang dirancang agar saat backend siap cukup mengisi `.env`
> (`API_BASE_URL`) tanpa refactor. Lihat [docs/architecture.md](docs/architecture.md).

## Struktur

```
kasirmu/
├─ apps/
│  ├─ web/          Next.js 16 (App Router) — cockpit Owner & panel Admin
│  └─ mobile/       Expo Router — POS untuk Kasir
├─ packages/
│  ├─ types/        @kasirmu/types       tipe DTO/entity + envelope API
│  ├─ constants/    @kasirmu/constants    enum, permission, role, status
│  ├─ calc/         @kasirmu/calc         kalkulasi uang/pricing/total (±Rp0)
│  ├─ format/       @kasirmu/format       format tampilan id-ID
│  ├─ contracts/    @kasirmu/contracts    skema validasi zod
│  ├─ theme/        @kasirmu/theme        design tokens lintas-platform
│  ├─ tsconfig/     @kasirmu/tsconfig     base tsconfig bersama
│  └─ eslint-config @kasirmu/eslint-config config lint bersama
├─ docs/            spesifikasi & aturan (sumber kebenaran)
└─ db/migration/    skrip Flyway untuk backend (referensi schema)
```

## Prasyarat

- **Node.js** >= 20 (disarankan 22)
- **pnpm** >= 11 (`npm i -g pnpm`)
- Untuk mobile: **Expo Go** / emulator Android / simulator iOS

## Mulai

```bash
pnpm install          # install semua workspace
pnpm dev              # jalankan semua app (turbo)
pnpm web              # hanya web  (http://localhost:3000)
pnpm mobile           # hanya mobile (Expo)
```

Perintah lintas-workspace:

```bash
pnpm typecheck        # tsc semua paket & app
pnpm lint             # eslint
pnpm test             # unit test (utama: @kasirmu/calc)
pnpm format           # prettier
```

Per-target:

```bash
pnpm --filter web dev
pnpm --filter mobile start
pnpm --filter @kasirmu/calc test
```

## Beralih ke backend nyata

Saat backend siap, set `API_BASE_URL` di `apps/web/.env` dan `apps/mobile/.env`
(lihat `.env.example` masing-masing). Tanpa nilai itu, kedua app memakai mock.

## Dokumentasi

- [docs/architecture.md](docs/architecture.md) — system design & data flow
- [docs/conventions.md](docs/conventions.md) — aturan koding (WAJIB dibaca)
- [docs/ui-guidelines.md](docs/ui-guidelines.md) — design system (shadcn/ui + rnr)
- [CONTRIBUTING.md](CONTRIBUTING.md) — alur kerja & PR
- [CLAUDE.md](CLAUDE.md) — konteks untuk AI/Claude Code
