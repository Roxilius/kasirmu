# KasirMu — System Design / Architecture

Dokumen ini menjelaskan arsitektur monorepo dan alur data KasirMu. Untuk aturan koding yang
wajib diikuti lihat [conventions.md](conventions.md); untuk design system lihat
[ui-guidelines.md](ui-guidelines.md).

Referensi spesifikasi domain (tidak diduplikasi di sini):
[API_CONTRACT.md](API_CONTRACT.md), [DB-SCHEMA.md](DB-SCHEMA.md),
[SDD-WEB.md](SDD-WEB.md), [SDD-MOBILE.md](SDD-MOBILE.md).

## 1. Gambaran besar

KasirMu = SaaS POS multi-tenant. Tiga aktor: **super_admin** (platform), **owner** (tenant),
**kasir** (operator POS). Web melayani Admin + Owner; Mobile melayani Kasir (dan Owner R1).

```
┌───────────┐     ┌───────────┐
│  apps/web │     │apps/mobile│
│ Next.js   │     │ Expo RN   │
└─────┬─────┘     └─────┬─────┘
      │  keduanya pakai  │
      ▼                  ▼
   ┌──────────────────────────┐
   │  packages/@kasirmu/*      │  types · constants · calc · format · contracts · theme
   └──────────────────────────┘
      │ (saat ini mock)  │ (nanti)
      ▼                  ▼
   mock store / data   Backend Spring Boot  ──►  PostgreSQL (master + DB per owner)
```

## 2. Model multi-tenant (target backend)

- **DB `master`**: identitas login (`accounts`), tenant (`owners`, menyimpan `db_name`),
  langganan/billing, dan definisi RBAC (`roles`, `permissions`).
- **DB per owner**: data operasional (produk, varian, stok, shift, transaksi, member, hutang).
- **Tanpa FK lintas-DB**: referensi antar-DB bersifat logical, divalidasi di application layer.
- Routing tenant: login di `master.accounts` → ambil `owners.db_name` → JWT/`session` membawa
  `tenantDb` → request berikutnya diarahkan ke DB yang benar.

Detail tabel & kolom: [DB-SCHEMA.md](DB-SCHEMA.md) dan `db/migration/{master,owner}`.

## 3. Autentikasi

| Platform | Mekanisme                             | Role               |
| -------- | ------------------------------------- | ------------------ |
| Web      | Cookie httpOnly (opaque session)      | super_admin, owner |
| Mobile   | JWT Bearer (access 15m + refresh 30d) | kasir, owner (R1)  |

Satu identitas (`master.accounts`), dua mekanisme token. Mobile menyimpan token di
`expo-secure-store`.

## 4. Strategi mock → backend (env-switchable)

Tujuan: jalan tanpa backend, lalu **cukup isi `.env`** untuk beralih.

- **Web** (`apps/web`): BFF berupa route handler Next.js + in-memory mock store. Bila
  `API_BASE_URL` di-set, BFF mem-proxy ke backend nyata; bila kosong, melayani dari mock.
  Envelope respons memakai `ApiResponse<T>` dari `@kasirmu/types`.
- **Mobile** (`apps/mobile`): memanggil **Spring Boot langsung** (bukan via BFF web), env-switchable via
  `src/config/env.ts` (`env.useMock` = true bila `EXPO_PUBLIC_API_BASE_URL` kosong). Karena mobile
  cache-first, switch ada di **lapisan yang tepat** (bukan `*.mock.ts` tiap domain):
  (a) **reads/mutasi domain** lewat **sync engine** (`src/sync/engine`) yang `return` saat `env.useMock`
  — mock = SQLite **di-seed dari `@kasirmu/mock`** (`data/mock/seed`), mutasi mengantre di outbox; saat env
  terisi engine pull/push ke BE. Lapisan `api/*.http.ts` = satu impl (dipakai engine).
  (b) **domain dipanggil langsung dari UI** sebelum/ tanpa sync — `auth` (login) switch via `api/index.ts`
  (`auth.mock|auth.http`), `payment` via cabang `env.useMock` di `*.http.ts`. Keduanya baca `@kasirmu/mock`
  saat mock. Detail cleanup saat BE aktif: [SDD-MOBILE.md](SDD-MOBILE.md) §14.1.

## 5. Data flow request (mobile, contoh transaksi)

```
Screen (features/pos/screens)
  → hook React Query (features/pos/hooks/useCreateTransaction)
    → api/index.ts (switch mock|http)
      → validasi payload via @kasirmu/contracts (zod)
      → total dihitung @kasirmu/calc (HARUS sama dengan server, ±Rp0)
      → mock: simpan ke store + outbox  |  http: POST + Idempotency-Key
  ← ApiResponse<Transaction> (@kasirmu/types)
  ← update cache React Query + Zustand store
```

Web mengikuti pola sama tetapi melalui BFF route handler dan React/Redux di sisi UI.

## 6. Peran shared packages & graf dependensi

```
types      ← (leaf) sumber kebenaran tipe
constants  ← types
calc       ← types
format     ← types
mock       ← types
contracts  ← types, constants
theme      ← (leaf, tanpa dependensi)

apps/web, apps/mobile ──► semua paket di atas
```

- `@kasirmu/types` — kontrak data (entity, DTO, envelope). Sumber kebenaran tipe.
- `@kasirmu/constants` — enum, permission key, role, status, nama header.
- `@kasirmu/calc` — **satu-satunya** sumber kalkulasi uang. Lihat §7.
- `@kasirmu/format` — format tampilan (Rp, tanggal id-ID).
- `@kasirmu/contracts` — skema zod untuk validasi boundary (request/response/outbox). Depend `types` + `constants` (**bukan** `calc`).
- `@kasirmu/mock` — data mock dev (pure TS) dikonsumsi BFF web (`_mock`) saat `API_BASE_URL` kosong.
- `@kasirmu/theme` — design tokens (warna/spacing/tipografi) untuk web + mobile.

Aturan: paket hanya berisi kode **pure TS** (tanpa React/DOM/react-native/I/O). UI, state
management, dan data-fetch tetap di app masing-masing.

## 7. Konsistensi uang (±Rp0)

Uang disimpan sebagai **BIGINT rupiah bulat**. Persentase (diskon/PPN) menghasilkan pecahan
yang dibulatkan dengan `roundRp` (**HALF_UP**) pada urutan: `subtotal → −diskon → +pajak`.
Backend nanti wajib memakai `RoundingMode.HALF_UP` di langkah yang sama. Untuk menjamin client
dan server identik, `@kasirmu/calc` menyertakan **golden fixtures** (`packages/calc/fixtures`)
yang dipakai test kedua sisi. Client yang totalnya tidak cocok dengan server akan ditolak.

## 8. Offline / sync (mobile)

- **Postur**: online-first; fallback offline hanya untuk transaksi tunai.
- **Pull delta granular**: katalog/member ditarik **per-resource** (`GET /<resource>?since=<cursor>`), cursor per koleksi di `sync_meta` — **bukan** endpoint `/sync` agregat (BE granular per-resource).
- **Outbox**: transaksi yang dibuat offline masuk antrian (`pending → sending → synced`/`needs_review`).
- **Idempotency**: tiap transaksi punya `idempotency_key` (UUID) dikirim via header
  `Idempotency-Key`; retry memakai key sama agar server tidak menggandakan.
- **Server authoritative** untuk uang & stok; hasil rekalkulasi server adalah kebenaran final.

Tipe outbox/idempotency ada di `@kasirmu/types`, skema validasinya di `@kasirmu/contracts`.

> **Design note — kenapa pull PER-RESOURCE + cursor (bukan endpoint `/sync` agregat)?**
>
> Ini **keputusan di lapisan sinkronisasi klien, bukan dipaksa arsitektur backend.** BE granular
> per-resource bisa melayani kedua pola (per-resource maupun agregat); yang menentukan pilihan adalah
> **bentuk/ukuran/laju-perubahan working-set klien + profil konektivitas.**
>
> Untuk KasirMu (POS), **per-resource + cursor per-koleksi** dipilih karena:
> - **Reuse endpoint resource yang sudah ada** — endpoint per-resource dipakai bersama web (owner) &
>   mobile (kasir) dan sudah **difilter field per-permission (RBAC)**; menambah `?since=<cursor>` = reuse,
>   menghindari endpoint agregat yang harus menduplikasi logika RBAC/field-filtering di satu tempat.
> - **Delta granular per-koleksi** — katalog POS (produk/varian/harga/stok) & member **besar dan berubah
>   dengan laju berbeda** per koleksi; cursor terpisah di `sync_meta` membuat mobile menarik **hanya yang
>   berubah** per koleksi + memungkinkan **refresh selektif** (mis. hanya katalog).
> - **Simetris dengan push** — push offline juga per-endpoint (`POST /transactions`, `/debts`, …), bukan
>   `/sync/batch` agregat → satu model mental resource-oriented untuk pull & push.
>
> **Trade-off yang diterima:** lebih banyak round-trip dan konsistensi lintas-koleksi lebih lemah (tak ada
> snapshot atomik satu titik waktu) → dimitigasi urutan apply + idempotency.
>
> _(Sebagai pembanding: sistem dengan working-set kecil/terbatas per-sesi yang bisa dirakit server + profil
> konektivitas buruk — mis. sales lapangan — lebih cocok memakai satu endpoint pull AGREGAT: satu round-trip
> atomik lebih andal, dengan trade-off delta yang lebih kasar.)_

## 9. Tooling

pnpm workspaces + Turborepo. Shared packages didistribusikan sebagai **raw TS** dan
di-transpile konsumen: web via `transpilePackages` (next.config), mobile via `metro.config.js`
(`watchFolders` ke root). `.npmrc` memakai `node-linker=hoisted` agar Metro bisa me-resolve.
