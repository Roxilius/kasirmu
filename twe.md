# Audit Arsitektur, Dokumentasi & Kode — KasirMu

## Konteks

Permintaan: (1) memahami arsitektur monorepo + seluruh `docs/`, (2) memeriksa apakah
`docs/conventions.md` masih kurang aturan kode/arsitektur, (3) mencari pelanggaran kode
(web/mobile), lintas-domain/feature, tipe duplikat/tak terpakai, data tak konsisten, dan
(4) inkonsistensi antar-dokumen.

Dokumen ini = **laporan audit + rencana implementasi**. Scope aksi sudah dikonfirmasi user
(perbaiki docs + lengkapi conventions.md + perbaiki kode). Rencana eksekusi di bagian E.

### Keputusan terkonfirmasi (user)
1. **Backend = Spring Boot langsung untuk KEDUA front-end (web & mobile).** Next.js **bukan** backend
   bersama. Karena BE belum siap, keduanya pakai `@kasirmu/mock` dulu, **switchable via env** (`API_BASE_URL`
   web / `EXPO_PUBLIC_API_BASE_URL` mobile). Penyamaan ke Next.js dahulu hanya soal type+mock; sekarang
   type kanonik di `@kasirmu/*`.
2. **DB = PostgreSQL** (backend, db-per-tenant). **DB lokal mobile = SQLite.**
3. **D-5:** mobile **harus** pakai `@kasirmu/mock` di lapisan mock dan **bisa di-switch** ke BE saat env
   diisi — pola switchable yang sama dengan web. → **kode mobile yang belum lengkap**, perbaiki.

Metode: membaca 9 file `docs/`, struktur `apps/web` (~90 route), `apps/mobile`, dan `packages/*`;
3 audit paralel + verifikasi manual atas temuan bernilai tinggi.

---

## A. Pemahaman arsitektur (ringkas)

- **Monorepo pnpm + Turborepo.** `apps/web` (Next.js 16 BFF — Owner+Admin), `apps/mobile` (Expo —
  Kasir, online-first + fallback offline tunai), `packages/@kasirmu/*` (types, constants, calc,
  format, contracts, theme, mock).
- **Graf paket** (acyclic): `types` leaf; `constants/calc/format/mock → types`;
  `contracts → types+constants` (bukan calc); `theme` leaf. **Terverifikasi bersih.**
- **Backend Spring Boot + PostgreSQL (db-per-tenant) belum ada** → jalan via mock, env-switchable
  `API_BASE_URL`. Web = BFF (proxy/mock); mobile = **langsung ke Spring Boot** + cache SQLite/outbox.
- **Aturan inti:** uang = integer rupiah, pembulatan `roundRp` HALF_UP urut subtotal→−diskon→+pajak;
  tipe domain hanya di `@kasirmu/types`; kalkulasi uang hanya di `@kasirmu/calc`; wire camelCase;
  `packages/*` pure TS; mobile `app/` tanpa logic; token UI dari `@kasirmu/theme`.
- **Domain-layering** (`docs/domain-layering.md`): `@kasirmu/types` = BASE (ikut DB + denormalisasi
  + agregat BE); web/mobile mem-`Pick` + tambah view/form-nya; field device-local (clientTxnId,
  synced, credit, change, cashReceived) hanya di view mobile.

**Verdict packages:** `packages/*` patuh penuh — pure TS, graf acyclic, tak ada duplikasi tipe,
constants FE-only (tak ada limit/harga), Midtrans di mock, `roundRp` + golden fixtures + test ada,
**base type sudah bersih dari field device-local** (Transaction/TransactionItem benar), mock konsisten
dengan BASE. Tidak ada perubahan dibutuhkan di sini.

---

## B. Inkonsistensi antar-dokumen (temuan utama)

1. **`docs/README.md` (PRD Mobile draft v1.0) sudah usang vs dokumen lain** — prioritas TINGGI:
   - **Topologi backend bertentangan.** README §3–4: "**Perluas API Next.js jadi backend bersama**"
     + diagram "Mobile → Backend bersama (Next.js Route Handlers `/app/api/**`)". Sedangkan
     `SDD-MOBILE.md` §2 tegas: "**Backend: Langsung ke Spring Boot — bukan via Next.js BFF**", dan
     `architecture.md`/`CLAUDE.md`/`SDD-WEB.md` = backend = **Spring Boot terpisah**. README mencerminkan
     keputusan lama (sebelum Spring Boot).
   - **Path file usang.** README §4 menyebut sumber kebenaran tipe = `src/types/owner.ts`,
     `src/lib/api/response.ts`, `d:/projek/fajri/kasirmu`, "ticket FND-2" — semua dari era pra-monorepo.
     Seharusnya `@kasirmu/types` / `@kasirmu/contracts`.
   - **Auth.** README §3 menyiratkan JWT umum; final (`API_CONTRACT.md`/`SDD-WEB.md`) = **web Opsi B
     (opaque session, BUKAN JWT)**, hanya mobile JWT.
   - **Peran ganda file.** Tabel peta-dokumen (§0) masih akurat, tetapi badan §1–9 = PRD mobile lama.

2. **DB engine tidak konsisten.** `architecture.md`/`DB-SCHEMA.md`/`CLAUDE.md` = **PostgreSQL**;
   `SDD-WEB.md` §4 & README §4 menulis "**Postgres/MySQL**". Pilih satu (PostgreSQL).

3. **`conventions.md` §7 sedikit usang.** "Tipe domain in-tree diganti **bertahap**… (hapus aggregator
   lama)" — padahal aggregator `shared/types/{owner,admin}` **sudah dihapus** (terverifikasi tak ada).
   Ubah ke bentuk selesai.

---

## C. Aturan yang kurang / perlu ditegaskan di `conventions.md`

`conventions.md` solid untuk uang, shared packages, taksonomi enum, Midtrans. Yang **belum tercakup**
padahal ada di dokumen lain / terbukti dibutuhkan oleh temuan kode:

1. **Larangan import lintas-feature (WEB).** §7 tak melarang `features/owner/X` ↔ `features/owner/Y`
   atau `owner` ↔ `admin`. Temuan D-1 membuktikan aturan ini perlu eksplisit (komponen bersama →
   `shared/ui`; logika bersama → `shared`/paket).
2. **Arah dependensi & "screen lewat hooks" (MOBILE).** `SDD-MOBILE.md` §5.2 punya aturan
   `app→features→services/db/shared`, *features tak impor features lain*, *screen tak akses DB/HTTP
   langsung*. Belum dicerminkan di `conventions.md` §6.
3. **Pointer ke `domain-layering.md`.** Model BASE-vs-view + penempatan field device-local adalah
   aturan arsitektur besar tapi tak dirujuk dari `conventions.md` (§2 hanya "jangan duplikasi tipe").
4. **Format tampilan = `@kasirmu/format`.** `ui-guidelines.md` menyebutnya; `conventions.md` belum
   menjadikannya aturan ("jangan re-implement format Rp/tanggal").
5. **Konvensi mobile `api/` switch `mock|http`.** `architecture.md` §4 mendefinisikannya; §6 mobile
   belum menyebut — relevan dengan temuan D-5.
6. **Idempotency-Key WAJIB** untuk semua mutasi mobile (UUID `idempotencyKey` per mutasi, dikirim header
   `Idempotency-Key`). Sudah ada di `architecture.md`/`SDD-MOBILE` **dan kode sudah menerapkannya**
   (outbox + http client + sync engine) — tinggal dijadikan **aturan eksplisit** di `conventions.md`
   (bukan opsional) + masuk checklist `CONTRIBUTING.md`.

---

## D. Pelanggaran kode (terverifikasi)

### D-1. Import lintas-feature di WEB — KONFIRMASI (sedang)
- `apps/web/src/features/owner/dashboard/components/overview-kpi.tsx:21` →
  `import { KPICard } from "@/features/admin/shared/components/kpi-card"`. Owner mengimpor komponen
  milik Admin. **Perbaikan:** pindahkan `KPICard` ke `shared/ui/`.
- `apps/web/src/features/owner/langganan/api/service.ts:12–14` → impor `getPaymentConfig`,
  `getPakets`, `getFeatureCatalogue` dari `features/admin/*/api/service`. **Catatan:** ada komentar
  in-code bahwa ini sengaja (mock-only single-source, gated `API_BASE_URL`). Tetap smell lintas-feature
  di lapisan service; pertimbangkan sumber bersama di `@kasirmu/mock` atau `server/`.

### D-2. Sumber token warna ganda/berkonflik di WEB — KONFIRMASI (tinggi, sistemik)
Melanggar prinsip "satu sumber token, jangan hardcode hex" (`ui-guidelines.md` §1, `conventions.md` §8):
- `@kasirmu/theme` `palette.primary.DEFAULT = #1daa8b` (Mint Breeze).
- `apps/web/src/shared/lib/theme.ts` `BRAND = #1D9E75` — **hijau berbeda**, dipakai inline-style/chart
  di ~10+ file komponen (searchable-select, pagination, footer, testimonials, owner/kasir, owner/keuangan,
  dst.).
- `apps/web/src/app/globals.css` = **MIRROR manual** `@kasirmu/theme` (`#1daa8b`/`#0f3d33` …), bukan
  import — komentar sendiri menulis "Jaga tetap sinkron". 
→ Akibatnya web punya **dua brand-green** (`#1D9E75` via JS + `#1daa8b` via CSS-var) dan satu mirror
  rawan drift. **Perbaikan:** satukan ke `@kasirmu/theme` (BRAND* diturunkan dari token; globals.css
  digenerasi/diimpor dari token, bukan disalin).

### D-3. Hardcode hex tersebar — KONFIRMASI (sedang, banyak)
- Web: hex langsung di inline-style/`iconColor` (mis. `admin/dashboard/.../dash-overview.tsx`,
  `admin/config/.../config-view.tsx`, `shared/ui/searchable-select.tsx`, `(admin)/layout.tsx`).
- Mobile: 40–50+ instance hex/rgba di `app/(app)/(tabs)/_layout.tsx` (`#1daa8b`/`#7a958c`),
  `features/pos/components/*`, `shared/ui/*` (button/input/gradient-button/screen-header),
  `features/sync/components/SyncBadge.tsx` (rgba), dst.
→ Banyak yang sebenarnya nilai token (mis. `#1daa8b`); seharusnya rujuk token, bukan literal.
(Pengecualian sah: `avatarBg` sebagai **data** di mock — bukan styling.)

### D-4. Re-implementasi rumus uang di WEB — KONFIRMASI sebagian (sedang/perlu telaah)
- `features/owner/setting/components/payment-tax-tab.tsx:~786` — formula **PPN inclusive/exclusive**
  (`base*rate/(100+rate)`, `base*rate/100`) ditulis inline. Idealnya konsisten lewat `@kasirmu/calc`.
- `features/owner/keuangan/api/service.ts:~137–154` — agregasi P&L (HPP `Σ hargaBeli*qty`, margin
  `Math.round((laba/pendapatan)*1000)/10`). **Nuansa:** ini **laporan/agregasi** (bukan total transaksi)
  → mungkin di luar scope `@kasirmu/calc` saat ini. Keputusan: definisikan scope calc utk reporting,
  atau pindah ke BE. (Bukan bug uang transaksi.)
- `features/owner/stok/components/stock-in-modal.tsx:~113` — `Σ qty*hargaBeli` (display-only) — minor.

### D-5. Mobile `api/` hanya `http`, tanpa `mock` + switch — KONFIRMASI (sedang)
`architecture.md` §4 menjanjikan tiap domain mobile punya `*.mock.ts` + `*.http.ts` + switch di
`api/index.ts`. Faktanya **hanya `auth`** punya `auth.mock.ts`. Domain `catalog, members, debt, shift,
transactions, settings, payment` = **http-only**. 
→ Bukan bug fatal (baca mobile lewat cache SQLite yang di-seed `db/seed.ts` dari `@kasirmu/mock`), tapi
  **inkonsistensi doc↔kode**: entah lengkapi mock layer, atau perbarui doc agar mencerminkan pola
  "seed DB + http" untuk mobile. **Perlu konfirmasi arah.**

### D-6. Item minor
- Mobile `pos/store.ts:274` — `change = Math.max(0, cashReceived - total)` inline. Wajar; opsional
  jadikan helper `@kasirmu/calc`. (Total inti sudah pakai `computeTotals` — bersih.)
- Mobile `auth/screens/LoginScreen.tsx` — akses `settingsDao` langsung untuk "remember email"
  (bukan business logic). Borderline §"screen lewat hooks"; opsional bungkus hook.

### D-7. Hardcode vocabulary bisnis + data `biz_type` tak konsisten — KONFIRMASI (sedang)
Field **`biz_type` (Jenis Usaha)** punya 3 representasi berbeda:
- `apps/web/src/features/auth/components/register-form.tsx:14` — **daftar tertutup hardcoded inline**
  `["Warung","Minimarket","Kafe","Restoran","Toko","Lainnya"]` (dropdown `SearchableSelect`).
- `apps/web/src/features/admin/users/components/owner-form.tsx:195` — **input teks bebas** (hint
  "mis. F&B, Retail, Minimarket").
- `@kasirmu/mock` owners (`packages/mock/src/admin/owners.ts`) — nilai `"F&B","Retail","Minimarket",
  "Laundry","Jasa"` → **nyaris tak ada yang cocok** dengan daftar register-form.
→ Pelanggaran taksonomi enum (`conventions.md` §2): `biz_type` adalah **open/extensible set** → mestinya
  teks bebas / daftar dari BE-mock yang **konsisten** di kedua form, **bukan** daftar tertutup yang
  di-hardcode inline & berbeda dari data. **Perbaikan:** satukan sumber (teks bebas konsisten, atau satu
  daftar saran dari BE/mock); samakan nilai contoh.
- *(Catatan bersih)* `EXPENSE_CATEGORIES`/`STOCK_OUT_REASONS` **sudah** terpusat di `@kasirmu/constants`
  (benar). Tak ada hardcode limit/harga/tenor di komponen yang ditemukan (limit dari `MOCK_PAKETS`).

### D-8. Path seed mobile beda dari doc — minor
`SDD-MOBILE.md` §5 mendokumentasikan seed di **`db/seed.ts`**; implementasi ada di
`apps/mobile/src/data/mock/seed.ts` (isi benar: map dari `@kasirmu/mock`, bukan hardcode). Selaraskan
doc atau path (low).

### F. `CONTRIBUTING.md` — sebagian besar KONSISTEN
- Script `pnpm test` & `pnpm format:check` **ada** di root `package.json` ✓; checklist selaras conventions.
- CONTRIBUTING §"Fitur mobile baru" **sudah mewajibkan** `api/*.mock.ts + *.http.ts + switch` — artinya
  **kode D-5 melanggar CONTRIBUTING juga** (memperkuat D-5; bukan masalah dokumen).
- **Tambahkan** ke checklist PR: butir Idempotency-Key untuk mutasi mobile (bagian C #6).

### Yang BERSIH (terverifikasi)
- Tidak ada duplikasi tipe domain (web `features/*/types.ts` hanya `*FormValues/*Stats/*View`;
  `shared/types/` web sudah tidak ada; mobile pakai `@kasirmu/types` + field device-local benar).
- Tidak ada lapisan konversi snake↔camel di web maupun mobile.
- Batas BFF web aman (`_mock`/`service.ts`/`_ids` hanya di route + cabang auth mock yang gated).
- `apps/web/src/shared/lib/format.ts` = **adapter tipis** re-export `@kasirmu/format` (bukan duplikasi).
- Mobile `app/` = re-export tipis (tanpa logic); `src/app/` tidak ada; calc inti via `@kasirmu/calc`.
- `shared/` web tidak mengimpor `features/`.

---

## E. Rencana implementasi (berurutan; verifikasi tiap fase)

### Fase 1 — Dokumentasi (cepat, tanpa risiko kode)
- **`docs/README.md`** — perbarui §3–4 + diagram: backend = **Spring Boot langsung** untuk web & mobile
  (Next.js BUKAN backend bersama); sementara `@kasirmu/mock` switchable via env. Ganti path usang
  (`src/types/owner.ts`, `src/lib/api/response.ts`, `d:/projek/...`, "FND-2") → `@kasirmu/types`/
  `@kasirmu/contracts`. Auth: web Opsi B (opaque session), mobile JWT.
- **`docs/SDD-WEB.md` §4 + `docs/README.md` §4** — "Postgres/MySQL" → **PostgreSQL** (lokal mobile = SQLite).
- **`docs/architecture.md` §4** — tegaskan mobile mock = `@kasirmu/mock` (di-seed ke SQLite + dipakai
  lapisan `api/*.mock.ts`), switchable env — selaras keputusan #1/#3.
- **`docs/conventions.md` §7** — ubah "diganti **bertahap**…(hapus aggregator lama)" → status **selesai**
  (aggregator `shared/types/{owner,admin}` sudah dihapus).

### Fase 2 — Lengkapi `conventions.md` (bagian C)
- **§6 Mobile** tambah: arah dependensi `app→features→services/db/shared`; *features tak impor features
  lain*; *screen lewat hooks → dao/services (tak akses DB/HTTP langsung)*; lapisan `api/index.ts` =
  **switch `mock|http`** dengan mock dari `@kasirmu/mock` (rujuk `architecture.md` §4).
- **§7 Web** tambah: **larangan import lintas-feature** (`owner`↔`admin`, antar-domain); komponen bersama
  → `shared/ui`, logika bersama → `shared`/paket/`server`.
- **§2** tambah pointer ke **`docs/domain-layering.md`** (model BASE vs view + field device-local).
- **§8/baru** tambah: format tampilan (Rp/tanggal/angka) **hanya** via `@kasirmu/format` (jangan
  re-implement) — selaras `ui-guidelines.md`.
- **§5/baru** tambah aturan **WAJIB**: setiap mutasi mobile membawa `idempotencyKey` (UUID) + header
  `Idempotency-Key` (bukan opsional).
- **`CONTRIBUTING.md`** — tambah butir checklist PR: "Mutasi mobile membawa Idempotency-Key".

### Fase 3 — Kode P0: satukan token warna (D-2)
- **`apps/web/src/shared/lib/theme.ts`** — `BRAND*`/`ERR`/`WARN`/`INFO` **diturunkan dari
  `@kasirmu/theme`** (`palette`/`semanticColors`), bukan literal `#1D9E75`. → web ikut Mint Breeze
  `#1daa8b`. (Konsekuensi: pergeseran visual brand-green; ini resolusi "satu sumber" yang benar.)
- **`apps/web/src/app/globals.css`** — pastikan semua `--token` = nilai `@kasirmu/theme`; pertahankan
  sebagai mirror tetapi beri header eksplisit "generated/mirror dari packages/theme — jangan edit manual".
- Verifikasi: `pnpm --filter web typecheck`; web tetav render (jalankan dev / `/run`).

### Fase 4 — Kode P1: lintas-feature web (D-1)
- Pindah `features/admin/shared/components/kpi-card.tsx` → **`shared/ui/kpi-card.tsx`**; update importnya
  di `owner/dashboard/components/overview-kpi.tsx:21` + pemakai admin.
- `owner/langganan/api/service.ts` — pindahkan sumber bersama (payment config/paket katalog) ke
  `@kasirmu/mock` atau helper `server/`, hilangkan impor `features/admin/*/api/service`.

### Fase 5 — Kode P1: lengkapi mock layer mobile switchable (D-5)
Untuk tiap domain (`catalog, members, debt, shift, transactions, settings, payment`), ikuti pola **auth**:
- Buat `*.mock.ts` yang membaca `@kasirmu/mock` dan mengembalikan bentuk respons yang sama dengan
  `*.http.ts` (mis. delta `since=null` → seluruh data + `deletedIds:[]` + cursor `now`).
- Ubah `api/index.ts` jadi **switch** `env.useMock ? <mock> : <http>` (lihat `auth/api/index.ts`).
- File acuan: `auth/api/index.ts`, `auth/api/auth.mock.ts`, `catalog/api/catalog.http.ts`,
  `services/http/client.ts`. Verifikasi: app jalan tanpa `EXPO_PUBLIC_API_BASE_URL` (mode mock).

### Fase 6 — Kode P1: satukan `biz_type` (D-7)
- Tetapkan `biz_type` sebagai **open set**: kedua form (`register-form.tsx`, admin `owner-form.tsx`)
  pakai pendekatan sama (teks bebas, atau satu daftar saran dari `@kasirmu/mock`/BE). Hapus daftar
  tertutup hardcoded di `register-form.tsx:14`. Samakan nilai contoh dengan mock (`F&B/Retail/…`).

### Fase 7 — Kode P2 (bertahap): hardcode hex (D-3)
- Ganti literal hex yang sebenarnya token (mis. `#1daa8b`, `#1D9E75`, `#7a958c`, `#0f3d33`) dengan
  rujukan token (`@kasirmu/theme` / class NativeWind / `BRAND*`). Kerjakan per-file, **bukan** sekaligus.
- Kecualikan `avatarBg` di mock (itu DATA, bukan styling).

### Fase 8 — Telaah (D-4/D-6/D-8, tanpa perubahan dulu)
- Putuskan scope `@kasirmu/calc` untuk reporting (HPP/margin/PPN preview) vs biarkan di BE. Catat.
- Selaraskan path seed mobile vs doc (D-8) — pilih perbarui doc atau pindah file.

---

## Verifikasi
- `pnpm typecheck` + `pnpm lint` (root) hijau setelah tiap fase kode.
- Token: grep literal `#1D9E75` di `apps/web/src` → 0 (hanya boleh di definisi token kanonik).
- Lintas-feature: grep `from "@/features/admin` di `features/owner` (& sebaliknya) → 0.
- Mobile: tiap `features/*/api/index.ts` punya cabang `env.useMock`; app jalan tanpa env (mock) — uji `/run`.
- Doc: README tak lagi menyebut "Next.js sebagai backend bersama"; path `src/types/owner.ts` hilang;
  tak ada "Postgres/MySQL".
- `biz_type`: tak ada daftar tertutup hardcoded di `register-form.tsx`; kedua form konsisten.
- Idempotency: aturan tertulis di `conventions.md` + checklist `CONTRIBUTING.md`; grep mutasi mobile
  http memuat `idempotencyKey` (sudah terpenuhi di kode).