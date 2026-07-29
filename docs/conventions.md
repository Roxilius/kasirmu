# KasirMu — Coding Conventions (WAJIB)

Aturan ini mengikat semua kontributor (manusia & AI). Tujuan: konsistensi & mencegah
duplikasi logic yang menyebabkan bug uang/stok.

## 1. Bahasa & penamaan

- Kode, identifier, dan komentar teknis: boleh Indonesia/Inggris, **konsisten dalam satu file**.
  Istilah domain ikut skema (mis. `kasir`, `outlet`, `shift`, `harga_jual`).
- **DB / kolom**: `snake_case` (sesuai Flyway). **TypeScript**: `camelCase` untuk variabel/fungsi,
  `PascalCase` untuk tipe/komponen. **Wire API = `camelCase`** — BE meng-emit camelCase (Jackson/OpenAPI),
  konversi snake→camel ada di **sisi BE**, sehingga FE tidak memerlukan lapisan konversi.
- File komponen React: `PascalCase.tsx`. File util/hook: `kebab-case.ts` atau `camelCase.ts`
  mengikuti konvensi app terkait (web sudah `kebab-case`).

## 2. Aturan shared packages (`@kasirmu/*`)

- **Pure TS saja**: dilarang `import` React, `next/*`, `react-native`, DOM, atau I/O
  (fetch/fs/AsyncStorage) di dalam `packages/*`.
- **Jangan duplikasi tipe**: entity & DTO hanya didefinisikan di `@kasirmu/types`. App tidak
  boleh mendeklarasikan ulang bentuk data domain. `@kasirmu/types` = **BASE** (ikut DB + denormalisasi
  - agregat BE); app mem-`Pick`/proyeksikan + tambah view/form-nya (`*FormValues/*Stats/*View`) dan field
    **device-local** (mobile: `clientTxnId/synced/credit/change/cashReceived/clientMemberId/clientShiftId`).
    Lihat [domain-layering.md](domain-layering.md) untuk model BASE-vs-view & penempatan field device-local.
- **Jangan re-implement kalkulasi**: semua hitung subtotal/diskon/pajak/total/wholesale/aging
  **wajib** lewat `@kasirmu/calc`. Dilarang menulis ulang rumus di app.
- **Import lintas-paket harus acyclic** sesuai graf di [architecture.md](architecture.md#6).
- **`@kasirmu/constants` = FE-only**: kosakata enum kontrak (closed enum, mirror CHECK DB) + konfig
  UI/UX + label tampilan. **DILARANG** menyimpan _value bisnis_ milik server (limit paket, tarif,
  harga, tenor, daftar outlet/paket aktif). FE **tidak tahu data/value** — hanya kontrak API.
  Taksonomi "enum-like" (pisahkan **nilai** dari **aturan atas nilai**):
  1. **Closed enum (vocabulary)** — dikunci skema/DB CHECK → kontrak: type `@kasirmu/types` + array
     `@kasirmu/constants` + zod `@kasirmu/contracts`. Daftar nilai **satu sumber** di constants (jangan
     di-hardcode ulang inline di komponen/form).
  2. **Open/extensible set** — bisa ditambah owner/tenant → **DATA** dari BE/mock; FE tak mengonstankan.
  3. **Hybrid** — key enum tetap (kontrak), tapi _mana aktif_ + config per-tenant = DATA (mis. metode bayar).
  4. **Aturan/logic atas nilai** (transisi status, limit, threshold, tenor) → **business rule BE**, bukan FE.
  5. **Presentasi** (label/warna/ikon) → FE; key-kan ke enum terpusat agar exhaustive.
- **Limit/kapasitas paket** (`maxKasir/maxOutlet/maxSku`) datang dari data paket (BE/mock); konvensi
  nilai **`-1` = unlimited**. FE tak boleh mengonstankan angka limit.
- **`@kasirmu/mock` hanya di lapisan data boundary** (yang ikut dihapus saat BE siap): web → route
  `app/api/**`, `api/service.ts`, `_mock/`, `server/`; mobile → `data/mock/seed` + `bootstrap/seed` (sumber
  utama, di-seed ke SQLite), plus mock domain UI-langsung `auth/api/auth.mock.ts` (lihat §6 — domain via sync
  engine **tidak** punya `*.mock.ts`). **DILARANG**
  impor `@kasirmu/mock` di komponen/UI/screen/hooks/form — agar komponen tak rusak saat mock dihapus.
  Data yang dibutuhkan UI datang lewat props/action/endpoint (mis. pola `/api/public/*` → server action).

## 3. Uang & angka

- Semua nominal = **integer rupiah** (`Rupiah` dari `@kasirmu/types`), tanpa desimal.
- Pembulatan hanya via `roundRp` (**HALF_UP**). Urutan resmi: `subtotal → −diskon → +pajak`.
- Total yang ditampilkan/dikirim app harus cocok dengan server **±Rp0**.
- **Scope `@kasirmu/calc`** = matematika uang **transaksi**: subtotal, diskon, pajak (`ppnDari`),
  total (`computeTotals`), harga grosir/UOM (`effectiveUnitPrice/Cost`), kembalian (`kembalian`),
  aging piutang. Rumus ini WAJIB lewat calc (jangan inline `Math.round`/formula di app).
- **Agregasi laporan** (HPP, margin, laba, omzet per periode) = **dikomputasi BE** (FE paginasi → angka
  dari BE; lihat [domain-layering.md](domain-layering.md)). Di fase mock ada di lapisan service/derive web
  (mock-only, ikut dihapus saat BE siap) — **bukan** scope `@kasirmu/calc`.

## 4. Pola data

- **Soft delete**: jangan hapus baris konfigurasi/master; set `deleted_at`. Query list selalu
  `WHERE deleted_at IS NULL`.
- **Snapshot**: line item transaksi menyimpan `product_name`, `unit`, `harga_jual`, `harga_beli`
  saat transaksi (jangan andalkan join ke master untuk struk/laporan historis).
- **Append-only** (transaksi, stock_movements, shift): tidak di-soft-delete; pakai `status`.

## 5. API & validasi

- Semua respons memakai envelope `ApiResponse<T>` / `PageResponse<T>` dari `@kasirmu/types`.
- Validasi input/output di boundary `api/` memakai skema **zod** dari `@kasirmu/contracts`.
- Map error envelope (`errors`) ke field form (react-hook-form) di kedua app.

## 6. Mobile (Expo Router) — aturan struktur

- **`app/` TANPA logic.** Direktori `app/` hanya untuk deklarasi route + wrapper tipis
  (re-export screen). Contoh: `app/(app)/kasir/index.tsx` hanya
  `export { PosScreen as default } from "@/features/pos"`.
- Semua logic/UI/state/data-fetch di `src/`, dipisah menurut **peran**, bukan menurut domain:

  | Folder                          | Isi                                                    | Catatan                                                                      |
  | ------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------- |
  | `src/features/<domain>/`        | `screens`, `components`, `actions.ts`                  | **hanya** yang dipakai satu fitur                                            |
  | `src/core/`                     | `ports.ts`, `usecases/`, `container.ts`                | logic aplikasi murni (lihat aturan usecase di bawah)                         |
  | `src/stores/`                   | Zustand sesi & app state + `reset`/`restore`/`session` | sisi **TULIS**                                                               |
  | `src/queries/`                  | read-model reaktif atas SQLite                         | sisi **BACA** murni — dilarang memuat mutasi                                 |
  | `src/sync/`                     | `engine`, `outbox`, `terminal`, `api/*`                | orkestrasi lintas-domain; `api/` di sini karena hanya engine yang memakainya |
  | `src/db/`                       | `client`, `schema`, `dao`                              | satu-satunya yang menyentuh `expo-sqlite`                                    |
  | `src/services/`                 | `http`, `storage`, `printer`, `network`                | I/O perangkat                                                                |
  | `src/adapters/`                 | implementasi port non-DB (`system`, `sync-port`)       |                                                                              |
  | `src/shared/`                   | `ui`, `theme`, `lib`, `types`                          | lapisan terbawah                                                             |
  | `src/providers/`, `src/config/` | komposisi provider, `env.ts`                           |                                                                              |

  Aturan turunan: **sesuatu yang dipakai >1 fitur tidak boleh tinggal di `features/`** — naikkan ke
  `stores/` (state), `queries/` (baca), `core/` (logic), atau `shared/` (UI/util).

- **JANGAN buat `src/app/`** — Expo Router memperlakukan `src/app` sebagai folder ROUTE dan akan
  mengabaikan `app/` (route asli tidak ter-bundle). Taruh komposisi app di `src/providers`/`src/stores`.
- **State**: Zustand per-domain (bukan Context bertumpuk). Sediakan `resetAllStores()` untuk logout.
- **Baca server-state lewat SQLite, bukan React Query.** Mobile offline-first: sumber kebenaran layar
  = SQLite (`queries/*` + `useLiveQuery`), yang diisi `src/sync/engine`. **Dilarang** `useQuery` untuk
  data domain — itu membuat dua cache yang bisa berbeda isi.
  React Query dipakai **hanya** untuk mutasi online-langsung yang tak lewat outbox (saat ini: login),
  karena butuh state `isPending`/`error` di form.
- **Mock vs BE = env-switchable** (`env.useMock` true bila `EXPO_PUBLIC_API_BASE_URL` kosong). Mobile
  online-first/cache-first, jadi switch ada di **lapisan yang tepat**, bukan harus di tiap `api/index.ts`:
  1. **Domain via sync engine** (catalog/members/shift/transaksi/debt/settings): mock = SQLite **di-seed
     dari `@kasirmu/mock`** (`data/mock/seed`); `src/sync/engine` `return` saat `env.useMock` (pull/push
     BE inert). Saat env terisi → engine pull/push ke Spring Boot. Lapisan `api/*.http.ts` = **satu impl**
     (dipakai engine), tak perlu `*.mock.ts` (akan jadi dead-code karena engine short-circuit).
  2. **Domain dipanggil langsung dari UI sebelum/ tanpa sync** (`auth` saat login): **WAJIB** switch
     sendiri — `auth` lewat `api/index.ts` (`auth.mock|auth.http`).
     Aturan emas: **mock selalu baca `@kasirmu/mock`** (sama dengan web), dan mengisi env = beralih ke BE
     tanpa ubah kode fitur.
- **Form**: react-hook-form + zod (`@kasirmu/contracts`).
- **Arah dependensi** — ditegakkan otomatis oleh `import/no-restricted-paths`
  (`apps/mobile/eslint.config.js`), bukan sekadar konvensi:

  ```
  app  →  features  →  stores · queries · sync  →  core · db · services · shared
  ```

  **`features` tidak mengimpor `features` lain** (impor sefitur wajib path relatif);
  `core`/`db`/`services`/`shared` tidak mengimpor lapisan di atasnya; `queries` tidak mengimpor
  `stores`/`sync`; `src` tidak mengimpor `app`. Bila dua lapisan harus saling kenal, **balik
  arahnya** lewat port atau callback — contoh: `services/http/client.setAuthCallbacks` didaftarkan
  `stores/session`, bukan client yang mengimpor sesi.

- **Kapan wajib usecase (`src/core/usecases/`)** — batasnya **bukan selera**:

  > Wajib usecase bila alur **mengubah uang, mengubah stok, atau menulis ke outbox**.
  > Selain itu cukup di `stores/` atau `features/<domain>/actions.ts`.

  Contoh wajib: `processPayment`, `payDebt`, `closeShift`, `computeShiftReport`.
  Contoh tak perlu: `findProductByBarcode` (baca saja), CRUD member, hold/resume order.
  Usecase = fungsi murni; **semua** dependensi disuntik lewat port (`core/ports.ts`), termasuk
  `now()` dan `uuid()` — tanpa itu logic uang tak bisa dites tanpa emulator. Implementasi konkret
  dirakit **hanya** di `core/container.ts`; adapter menyatakan `satisfies XxxPort`.

- **Screen tanpa akses DB/HTTP langsung**: layar memanggil `queries/*` (baca) atau
  `features/*/actions.ts` → usecase/dao (tulis). Tak ada `import` drizzle client / `apiFetch` /
  `dao` langsung di dalam `screens/*` maupun `components/*`.
- **Idempotency WAJIB**: setiap mutasi (sale, shift, debt, cancel-request, member CRUD) membawa
  `idempotencyKey` (UUID per mutasi) dan dikirim via header `Idempotency-Key` agar retry/sync tak
  menggandakan data di server.

## 7. Web (Next.js App Router)

- Tetap feature-based (`src/features/{admin,owner,auth}`, `src/shared`, `src/server`).
- BFF route handler di `src/app/api/**` adalah satu-satunya tempat akses mock store / proxy backend.
- Tipe domain memakai `@kasirmu/types` (aggregator lama `shared/types/{owner,admin}` **sudah dihapus**);
  `features/*/types.ts` hanya boleh berisi view/form/turunan (`*FormValues`, `*Stats`, `*View`, `*Option`),
  bukan deklarasi ulang entity domain.
- **Dilarang import lintas-feature.** `features/owner/X` tidak mengimpor `features/owner/Y` (domain lain)
  maupun `features/admin/*` (dan sebaliknya). Komponen bersama → `shared/ui`; logika/data bersama →
  `shared/` atau paket `@kasirmu/*` atau `server/`. `shared/` tidak boleh mengimpor `features/`.

## 8. UI

- Web: **shadcn/ui** (komponen di `src/components/ui`). Mobile: **react-native-reusables**
  (komponen di `src/shared/ui`).
- Warna/spacing/tipografi hanya dari `@kasirmu/theme` (jangan hardcode hex). Lihat
  [ui-guidelines.md](ui-guidelines.md).
- **Format tampilan** (Rupiah, tanggal, angka) **hanya** via `@kasirmu/format` — jangan re-implement
  `Intl.NumberFormat`/`toLocaleString` di app. Web boleh mem-`re-export` tipis (mis. `shared/lib/format.ts`),
  bukan mendefinisikan ulang.

## 9. Pembayaran Midtrans langganan SaaS (web; UI custom, tanpa redirect Snap)

Hanya untuk **langganan SaaS (web owner)** — owner membayar biaya langganan ke platform via gateway
Midtrans milik platform. **POS in-store (mobile & web owner) TIDAK memakai gateway**: semua metode
(tunai/QRIS statis/transfer manual) dikonfirmasi manual oleh kasir. Lihat endpoint di
[API_CONTRACT.md](API_CONTRACT.md) (`/subscription/checkout`, `/subscription/payment-status`,
`/subscription/client-key`).

- **serverKey = server-only.** Charge (pakai serverKey) **selalu** di server/BE (web: API route; nanti
  BE). **JANGAN** pernah bundle serverKey ke client web.
- **clientKey + `apiBaseUrl` = publik, dari BE/mock.** Dipakai FE hanya untuk **tokenisasi kartu
  client-side** (PCI: nomor kartu tak boleh ke server kita). FE **tak menurunkan/hardcode URL** Midtrans.
- **FE buta protokol Midtrans.** FE mengirim **`method`** langganan (`card | ewallet | bank_transfer |
qris`); BE/mock memetakan ke `payment_type` & **menormalisasi status** ke `pending | paid | failed`.
  FE merender berdasarkan **bentuk hasil** charge (`vaNumber` / `qrImageUrl` / `redirectUrl3ds`).
- **Lokasi nilai:** katalog channel, mapping method→payment_type, base URL, arti status mentah,
  kredensial → **`@kasirmu/mock`** (+ gateway server) sebagai pengganti BE. `packages/constants` hanya
  menyimpan konstanta murni FE (mis. `MIDTRANS_POLL_INTERVAL_MS`) — **tanpa data/protokol BE**.
- Env-switchable: isi `API_BASE_URL` (web) + `MIDTRANS_*` → otomatis pakai BE/Core API nyata; mock
  dipakai saat kosong.

## 10. Commit, lint, test

- Jalankan `pnpm lint` & `pnpm typecheck` sebelum PR. Format: `pnpm format`.
- Tambah/ubah rumus di `@kasirmu/calc` **wajib** disertai update golden fixtures + unit test.
- **TDD (Red → Green → Refactor)** — wajib untuk perubahan `@kasirmu/calc` & `@kasirmu/contracts`,
  disarankan untuk semua logic baru. 🔴 tulis test yang gagal dulu → 🟢 kode seminimal mungkin agar lulus
  → 🔵 refactor tanpa ubah perilaku (test tetap hijau). Bug fix dimulai dari regression test yang
  mereproduksi bug. Test pakai **vitest**, colocated `*.test.ts`. Detail & perintah:
  [CONTRIBUTING.md](../CONTRIBUTING.md#test-driven-development-tdd).
- **Branch & rilis**: branch kerja dari `dev` (`feat/`, `fix/`, dst.), PR ke `dev`; promosi
  `dev → staging → main`, rilis = tag `web-v*`/`mobile-v*` di `main`. Lihat
  [CONTRIBUTING.md](../CONTRIBUTING.md#model-branch) & [CICD.md](CICD.md).
