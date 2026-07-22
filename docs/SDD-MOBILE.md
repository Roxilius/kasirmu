# System Design Document — KasirMu Mobile (Aplikasi Kasir, React Native)

> Dokumen desain sistem untuk **aplikasi mobile role Kasir** dari KasirMu, dibangun dengan
> **React Native (Expo)**. Berpasangan dengan [`SDD-WEB.md`](./SDD-WEB.md) (frontend web + BFF) dan
> [`API_CONTRACT.md`](./API_CONTRACT.md) (kontrak endpoint backend). Dokumen ini fokus pada
> **arsitektur online-first (+ fallback offline tunai), alur POS kasir, sinkronisasi, autentikasi, dan integrasi perangkat keras**.
> Detail bentuk endpoint yang sudah ada tidak diduplikasi — lihat kontrak; endpoint **baru** yang
> dibutuhkan kasir dirinci di §14.
>
> **Model data (keputusan tim): _online-first dengan fallback offline_.**
> Saat online, backend = otoritatif. DB lokal berperan sebagai **cache baca** + **draft cart** +
> **outbox** untuk transaksi yang dibuat saat koneksi putus. Semua metode bayar (tunai · QRIS statis ·
> transfer) dikonfirmasi **manual** oleh kasir (tanpa gateway online) → **semuanya bisa diselesaikan
> offline** dan diantre ke outbox.

|                    |                                                                                                       |
| ------------------ | ----------------------------------------------------------------------------------------------------- |
| **Produk**         | KasirMu Mobile — aplikasi Point-of-Sale untuk **role Kasir**                                          |
| **Platform**       | Android & iOS (prioritas Android — tablet/HP kasir UMKM)                                              |
| **Stack inti**     | React Native (Expo) · TypeScript · SQLite (cache + outbox) · React Navigation                         |
| **Backend**        | **Langsung ke Spring Boot** (REST, JWT) — bukan via Next.js BFF web                                   |
| **Status backend** | Spring Boot belum dibangun; mobile dikembangkan terhadap **kontrak** (mock dapat disediakan terpisah) |
| **Bahasa**         | Dokumen Bahasa Indonesia; istilah teknis (online-first, sync, outbox, JWT) tetap Inggris              |

---

## 1. Pendahuluan

### 1.1 Tujuan

Menjelaskan desain aplikasi mobile Kasir agar developer dapat membangunnya dengan arsitektur
**online-first yang tetap andal saat sinyal tidak stabil** (fallback offline untuk transaksi tunai),
konsisten dengan domain KasirMu (produk, transaksi, shift, member/hutang), dan siap terhubung ke
backend Spring Boot lewat kontrak yang sama dengan web.

### 1.2 Ruang Lingkup

Mencakup: aplikasi RN untuk kasir — **buka/tutup shift, transaksi penjualan (POS), pembayaran,
member & hutang, struk, sinkronisasi offline**, autentikasi kasir, dan integrasi hardware (scanner,
printer thermal, QRIS). **Di luar lingkup:** aplikasi owner/admin (web), implementasi backend Spring
Boot, dan infrastruktur deployment backend.

### 1.3 Audiens

Mobile engineer (RN), backend engineer (penyedia kontrak resource-oriented + RBAC), dan reviewer arsitektur.

### 1.4 Istilah

- **Online-first** — saat online, semua mutasi dikirim & dikonfirmasi backend (otoritatif); DB lokal hanya cache baca + draft.
- **Fallback offline (tunai)** — bila koneksi putus, **hanya transaksi tunai** boleh diselesaikan dan diantre di outbox; non-tunai butuh online.
- **Sync engine** — komponen yang menarik delta katalog/member (pull) dan mendorong outbox (push) saat online.
- **Shift** — sesi kerja satu kasir di satu outlet (kas awal → transaksi → kas akhir/selisih).
- **Outbox** — antrian mutasi yang belum terkirim (terutama transaksi tunai offline + cancel request offline).
- **Idempotency key** — UUID dibuat di device per mutasi agar sync ulang tak menggandakan data.

### 1.5 Rujukan

- [`SDD-WEB.md`](./SDD-WEB.md) — desain web + BFF (entitas domain, envelope, role).
- [`API_CONTRACT.md`](./API_CONTRACT.md) — kontrak endpoint (envelope `ApiResponse<T>`, `PageResponse<T>`); resource-oriented + RBAC.
- [`DB-SCHEMA.md`](./DB-SCHEMA.md) — skema DB multi-tenant (DB `master` + per-owner), identitas/login terpusat (`accounts`), RBAC, `product_barcodes`, `document_sequences`.
- Entitas yang dipakai ulang: `Product`, `Transaction`/`TransactionItem`, `Kasir`, `Shift`, `Member`, `DebtRecord`.

---

## 2. Ikhtisar Sistem

Kasir adalah **role baru** di ekosistem KasirMu — belum punya permukaan di web (web hanya `owner` &
`super_admin`). Aplikasi mobile ini adalah **satu-satunya permukaan Kasir**. Kasir adalah entitas yang
**dikelola owner** (dibuat di web owner: nama, `password`, `outletIds`, `permissions`), lalu beroperasi di
lapangan lewat mobile.

| Aktor       | Permukaan            | Fungsi                                                                                     |
| ----------- | -------------------- | ------------------------------------------------------------------------------------------ |
| Owner       | Web (owner)          | Membuat kasir, outlet, produk, melihat laporan, **menyetujui pembatalan**                  |
| **Kasir**   | **Mobile (app ini)** | Buka/tutup shift, melayani penjualan, terima pembayaran, kelola hutang member, cetak struk |
| Super Admin | Web (admin)          | Konsol platform (di luar lingkup)                                                          |

```mermaid
graph TD
  Kasir["Kasir (HP/Tablet)"] --> App["KasirMu Mobile (RN, online-first)"]
  App -->|"REST + Bearer JWT (mutasi: otoritatif)"| BE["Spring Boot + DB"]
  Owner["Owner (web)"] --> WebBFF["Next.js (web + BFF)"]
  WebBFF -->|"REST"| BE
  App -. "cache baca + draft + outbox (fallback tunai)" .-> LocalDB[("SQLite lokal\n(katalog, cart, outbox)")]
```

**Prinsip kunci:** backend adalah **sistem-of-record** dan otoritatif saat online. Agar **penjualan
tidak gagal hanya karena sinyal**, bila koneksi putus penjualan diselesaikan secara lokal lalu diantre
(outbox) untuk disinkronkan. Semua metode bayar dikonfirmasi manual (tanpa gateway), jadi QRIS &
transfer pun bisa diselesaikan offline sama seperti tunai.

---

## 3. Arsitektur

### 3.1 Berlapis (online-first + fallback)

```
┌──────────────────────────────────────────────────────────────┐
│ UI (React Native screens: Shift, POS, Pembayaran, Struk)     │
├──────────────────────────────────────────────────────────────┤
│ Domain/UseCase (cart, hitung total/tier, validasi shift)     │
├──────────────────────────────────────────────────────────────┤
│ Repository — pilih jalur:                                    │
│   ONLINE  → API Client (otoritatif)                          │
│   OFFLINE → Local Store (cache baca) + Outbox (semua metode) │
├──────────────────────────────────────────────────────────────┤
│ Local Store (SQLite) — cache katalog/member · draft cart ·   │
│   outbox (transaksi offline) · shift aktif                   │
├──────────────────────────────────────────────────────────────┤
│ Sync Engine — pull katalog/delta + push outbox (saat online) │
├──────────────────────────────────────────────────────────────┤
│ API Client (REST, Bearer JWT, ApiResponse<T>) → Spring Boot   │
└──────────────────────────────────────────────────────────────┘
```

### 3.2 Aliran data (baca vs tulis)

```
BACA (katalog, member, riwayat shift):
  UI → Local Store cache (instan)
        ▲
        └── Sync Engine pull delta saat online (refresh background)

TULIS (sale, buka/tutup shift, cancel request):
  ┌ ONLINE (jalur utama) ─ UI → Domain → API Client → Spring Boot (otoritatif: stok)
  │                                              └─ simpan kode device apa adanya + balas stok
  └ OFFLINE (semua metode) ─ UI → Domain → tulis Local Store + Outbox
                                              └─ Sync Engine push saat online
  (Semua metode bayar = manual, jadi tak ada yang diblokir saat offline.)
```

### 3.3 Prinsip arsitektur

- **Online-first** — saat online, mutasi dikirim & dikonfirmasi backend sebelum dianggap final; backend otoritatif.
- **Fallback offline = semua metode** — semua metode bayar manual (tunai/QRIS statis/transfer), jadi transaksi apa pun bisa diantre saat offline (outbox + `idempotencyKey`).
- **Server-authoritative untuk stok** — stok final ditentukan backend; saat offline device optimistic, direkonsiliasi saat sync. **Nomor dokumen (`code`) = device-authoritative**: device membuat kode FINAL dari `document_sequences` lokal (segmen terminal mencegah tabrakan); backend **menyimpannya apa adanya**, **tidak renumber** (dedup via `idempotencyKey`) → kode di struk tak pernah berubah. Lihat DB-SCHEMA §4.7.
- **Kontrak = sumber kebenaran** — bentuk request/response identik dengan `API_CONTRACT.md`; endpoint resource baru mengikuti konvensi yang sama (§14).
- **Idempotent sync** — push boleh diulang aman; backend deduplikasi via `idempotencyKey`.
- **Fondasi siap diperdalam** — outbox & repository berlapis dibangun sejak awal, sehingga cakupan offline dapat diperluas nanti **tanpa rewrite** (mis. menuju offline-first penuh bila data pemakaian menuntut).

---

## 4. Tech Stack & Rasional

| Teknologi         | Pilihan                                                                                                          | Alasan                                                                                                                                                              |
| ----------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework         | **Expo (managed) + EAS Dev Build**                                                                               | DX cepat, OTA update; **dev build** (bukan Expo Go) karena butuh native module (printer BT)                                                                         |
| Bahasa            | TypeScript                                                                                                       | Tipe DTO end-to-end selaras kontrak                                                                                                                                 |
| Navigasi          | React Navigation (native-stack + bottom-tabs)                                                                    | Standar RN, deep-link, gesture                                                                                                                                      |
| Local DB          | **Drizzle ORM + SQLite** — driver **`expo-sqlite`** (fase mock/dev), **swappable** ke **op-sqlite** (production) | Cache katalog/member + draft cart + outbox; SQL terketik + migrasi. Reaktivitas via **`useLiveQuery`** (live-query Drizzle). Lihat _Catatan driver SQLite_ di bawah |
| Server cache/sync | TanStack Query (untuk read online) + Sync Engine kustom (write/outbox)                                           | Pemisahan jelas read-cache vs write-queue                                                                                                                           |
| State UI efemeral | Zustand                                                                                                          | Cart interaktif & state layar ringan                                                                                                                                |
| Form              | React Hook Form + Zod                                                                                            | Validasi input (jumlah bayar, diskon)                                                                                                                               |
| HTTP              | Fetch wrapper (`apiClient`)                                                                                      | Bearer JWT, parsing `ApiResponse<T>`, retry/timeout                                                                                                                 |
| Scanner           | `expo-camera` (barcode/QR)                                                                                       | Pindai SKU produk                                                                                                                                                   |
| Printer           | ESC/POS via Bluetooth (config plugin, dev build)                                                                 | Cetak struk thermal                                                                                                                                                 |
| Penyimpanan aman  | `expo-secure-store` / Keychain-Keystore                                                                          | Simpan `accessToken` + `refreshToken` kasir                                                                                                                         |
| Uang/format       | helper lokal (rupiah, tanggal ISO)                                                                               | Konsisten dengan konvensi web (`shared/lib/format`)                                                                                                                 |

> **Catatan Expo:** printer thermal Bluetooth & beberapa integrasi memerlukan **custom dev client**
> (EAS Build) — tidak berjalan di Expo Go. Tetap "managed" lewat **config plugins**.

> **Catatan driver SQLite (expo-sqlite → op-sqlite).** Fase mock/dev memakai **`expo-sqlite`**
> agar tetap jalan di workflow managed/Expo Go (iterasi cepat, didukung resmi Drizzle:
> `drizzle-orm/expo-sqlite`). Akses DB **diisolasi** sehingga switch ke op-sqlite untuk production
> murah — production memang sudah butuh dev build (printer BT), jadi requirement op-sqlite selaras.
>
> **Yang di-set saat switch ke op-sqlite** (hanya menyentuh 2 file + konfig; **schema/DAO/migrations/fitur tak berubah**):
>
> 1. `pnpm add @op-engineering/op-sqlite` + pastikan **dev build** (`expo-dev-client`, `eas build`/`prebuild`) — Expo Go tak lagi dipakai.
> 2. **`src/db/client.ts`** — ganti `openDatabaseSync` (expo-sqlite) → `open()` op-sqlite, dan `drizzle` dari `drizzle-orm/op-sqlite`.
> 3. **`src/db/reactive.ts`** — ganti `useLiveQuery` ke mekanisme reactive-query op-sqlite (atau pertahankan observer TanStack Query).
> 4. **`drizzle.config.ts`** — sesuaikan `driver` bila perlu; runner migrasi `useMigrations` dari paket op-sqlite.
> 5. **babel** (`babel-plugin-inline-import` untuk `.sql`) & **metro** (`sourceExts` += `sql`) tetap sama.
>
> Semua query lewat **Drizzle + DAO** (`src/db/dao/*`), jadi tak ada perubahan di lapisan fitur.

---

## 5. Struktur Proyek & Konvensi

Pola **feature-based** (mirip web, `SDD-WEB.md §5`) disesuaikan untuk RN + online-first/fallback-offline:

```
src/
├── app/                          # komposisi root (provider + navigator) — BUKAN layar
│   ├── App.tsx                   #   root: provider tree + RootNavigator
│   ├── navigation/               #   RootNavigator, AuthStack, ShiftGate, POSTabs, types
│   ├── providers/                #   QueryProvider · DbProvider · AuthProvider · ThemeProvider · NetworkProvider
│   └── bootstrap/                #   init DB (migrasi), restore sesi, start sync engine, runner seed (`bootstrap/seed.ts`)
├── features/                     # modul per-domain (inti aplikasi) — lihat §5.1
│   ├── auth/                     #   login akun kasir, pilih outlet, sesi/token (§10)
│   ├── shift/                    #   buka/tutup shift, rekap kas
│   ├── pos/                      #   katalog, cart, checkout, pembayaran
│   ├── member/                   #   pilih member, harga member, hutang
│   ├── receipt/                  #   render & cetak/berbagi struk
│   └── history/                  #   riwayat transaksi shift + cancel request
├── db/                           # lapisan data lokal (SQLite via Drizzle; driver swappable)
│   ├── client.ts                 #   instance drizzle + driver (expo-sqlite→op-sqlite) — titik isolasi
│   ├── reactive.ts               #   wrapper useLiveQuery — titik isolasi reactivity
│   ├── schema/                   #   tabel Drizzle: products, members, cart_draft, shift, outbox, sync_meta (§7.1)
│   ├── migrations/               #   migrasi ter-generate Drizzle (+ migrations.js untuk useMigrations)
│   └── dao/                      #   query reusable (getProducts, searchByBarcode, upsertCartItem, …)
├── data/mock/seed.ts             # builder data seed dari @kasirmu/mock → bentuk kolom SQLite (env.useMock)
├── sync/                         # outbox, sync-engine, pull-delta, push, konflik, idempotency (§7.2)
├── services/                     # integrasi eksternal (wrapper + antarmuka abstrak, mudah di-mock)
│   ├── api/                      #   apiClient (fetch + Bearer JWT + parse ApiResponse), endpoints, error-map
│   ├── printer/                  #   ESC/POS Bluetooth (interface + impl)
│   ├── scanner/                  #   expo-camera barcode/QR
│   ├── qris/                     #   tampil/inisiasi QRIS
│   ├── secure-store/             #   token (Keychain/Keystore)
│   └── network/                  #   NetInfo (status online → pemicu sync)
├── shared/                       # primitif lintas-fitur (TIDAK impor features)
│   ├── ui/                       #   komponen presentasi (Button, Money, NumPad, EmptyState, …)
│   ├── lib/                      #   format (rupiah/tanggal), pricing (tier/member), id (uuid)
│   ├── hooks/                    #   useDebounce, useOnline, useColors
│   └── types/                    #   DTO kontrak (cerminan API_CONTRACT.md / DB-SCHEMA.md)
├── config/                       # env (API_BASE_URL), konstanta, token tema
├── assets/                       # ikon, font, gambar
└── __tests__/ (atau colocated)   # unit test logika domain & sync
```

### 5.1 Anatomi satu modul fitur

Tiap fitur (mis. `features/pos/`) mengikuti pola berlapis berikut:

```
features/pos/
├── screens/            # layar (CatalogScreen, CartScreen, PaymentScreen) — UI saja
├── components/         # komponen khusus fitur (ProductCard, CartRow, PayMethodSheet)
├── hooks/              # orkestrasi: use-cart, use-catalog-search (gabung dao + services + store)
├── domain/            # logika MURNI ter-unit-test: hitung total, tier grosir, kembalian, validasi
├── store.ts            # Zustand state efemeral fitur (langkah checkout, fokus input)
└── index.ts            # public surface modul (re-export terbatas)
```

- **screens** = presentasi + panggil **hooks**; **tak** mengakses DB/HTTP langsung.
- **domain/** = fungsi murni (input → output), tanpa I/O → cepat & deterministik untuk di-unit-test.
- **hooks** menarik data dari `db/dao` (baca), `services/api` (mutasi online), atau `db/sync` outbox (mutasi offline).

### 5.2 Aturan dependensi (arah impor)

```
app → features → (services · db · shared)
features → shared ✓ · services ✓ · db ✓        (TIDAK impor features lain)
db · services → shared ✓                        (TIDAK impor features)
shared → tidak impor ke atas (lapisan paling bawah)
```

> Sama prinsipnya dengan web: lapisan bawah tak tahu lapisan atas; `shared` murni primitif.

### 5.3 Konvensi

- **Alias impor:** `@/` → `src/` (tsconfig `paths` + `babel-plugin-module-resolver`).
- **Penamaan:** file kebab-case; komponen `PascalCase`; hook `useX`; DAO `getX`/`upsertX`/`queryX`.
- **Tipe DTO** kontrak hidup di `shared/types/` = **satu sumber kebenaran**, cerminan `API_CONTRACT.md` & `DB-SCHEMA.md`.
- **Logika domain murni** (cart/tier/kembalian) **terpisah dari UI & I/O** → unit test wajib.
- **Tak ada akses DB/HTTP langsung di screen** — selalu lewat `hooks → dao/services`.
- **Uang** = integer rupiah (`number`); pemformatan **hanya** di lapisan UI (`shared/lib/format`).
- **Error:** `services/api` memetakan ke tipe error seragam; mutasi **offline tak pernah melempar** ke UI (masuk outbox, status terlihat).
- **Testing:** Jest + React Native Testing Library — fokus `domain/` & `db/sync` (uji offline→online).

---

## 6. Navigasi & App Shell

Tiga gerbang berurutan sebelum POS bisa dipakai: **Sesi → Shift → POS**.

```mermaid
flowchart TD
  A[Buka app] --> B{Sesi valid?}
  B -- tidak --> Auth[AuthStack: login akun + pilih outlet]
  B -- ya --> C{Shift aktif?}
  Auth --> C
  C -- tidak --> Shift[Buka Shift: pilih outlet + kas awal]
  C -- ya --> POS[POS Tabs]
  POS --> T1[Katalog/Cart] & T2[Riwayat] & T3[Shift/Tutup]
```

### 6.1 Struktur navigator (React Navigation)

```
RootNavigator (native-stack)
├── AuthStack                 # belum ada sesi
│   ├── LoginScreen
│   └── SelectOutletScreen    #   bila outletIds > 1
├── ShiftGateScreen           # sesi ada, belum ada shift aktif → buka shift
└── POSTabs (bottom-tabs)     # sesi + shift aktif
    ├── JualTab (stack)       #   Catalog → Cart → Payment → Receipt
    ├── RiwayatTab            #   History → TransactionDetail
    └── ShiftTab              #   ShiftSummary (rekap + tutup)
```

### 6.2 Inventaris layar

| Layar                 | Fitur   | Fungsi                                       |
| --------------------- | ------- | -------------------------------------------- |
| Login                 | auth    | email/HP + password                          |
| SelectOutlet          | auth    | pilih outlet bila kasir punya > 1            |
| ShiftGate / BukaShift | shift   | input kas awal → buka shift                  |
| Catalog               | pos     | grid/cari/scan produk → tambah cart          |
| Cart                  | pos     | edit qty/diskon/member → ke pembayaran       |
| Payment               | pos     | pilih metode, tunai/kembalian, hutang        |
| Receipt               | receipt | cetak BT / share / QR                        |
| History               | history | transaksi shift + status sync + ajukan batal |
| ShiftSummary          | shift   | rekap omzet + tutup shift                    |

### 6.3 Logika gerbang

- **AuthGate** — cek `accessToken` (secure-store) + refresh bila perlu; gagal → `AuthStack`.
- **ShiftGate** — query `shift` lokal (`status='active'`); tak ada → layar buka shift. Tutup shift → kembali ke gate ini.
- Gerbang dievaluasi oleh provider di `app/` (`AuthProvider`, `ShiftProvider`) + conditional di `RootNavigator`.
- **Tombol back di POS tidak keluar shift** (cegah tak sengaja) — keluar hanya via "Tutup Shift".

---

## 7. Model Data Lokal & Sinkronisasi

### 7.1 Tabel lokal (SQLite)

| Tabel                      | Isi                                                                                                                                 | Sumber/arah sync                   |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | -------- | ------------------ |
| `products`                 | katalog **variant-centric** (produk + `variants[]` masing-masing: sku, barcode, harga, tier grosir, stok per outlet), kategori, uom | **pull** dari backend (delta)      |
| `members` / `member_types` | data member + harga/tipe                                                                                                            | **pull**                           |
| `shift`                    | shift aktif device (kasAwal, status, opened/closed)                                                                                 | **push** (open/close) + pull rekap |
| `cart_draft`               | keranjang berjalan (tahan app-kill)                                                                                                 | lokal saja                         |
| `transactions`             | online: dibuat langsung di server; offline: ditulis lokal (status `local                                                            | synced                             | failed`) | **push** (offline) |
| `transaction_items`        | baris item per transaksi                                                                                                            | ikut `transactions`                |
| `debt_records`             | catatan hutang/bayar member dari device                                                                                             | **push**                           |
| `outbox`                   | antrian mutasi (`type`, `payload`, `idempotencyKey`, `retryCount`, `status`)                                                        | mesin sync                         |
| `sync_meta`                | cursor/`lastSyncAt` per koleksi                                                                                                     | internal                           |

### 7.2 Sync engine

> **Catatan:** saat online, mutasi **tidak** lewat outbox — dikirim langsung ke server (otoritatif).
> Outbox hanya menampung mutasi yang dibuat **saat offline** (transaksi penjualan + cancel request).

- **Pemicu:** saat online kembali (NetInfo), saat app foreground, setelah tiap mutasi offline, dan interval berkala.
- **Push (outbox):** kirim mutasi berurutan; sertakan `idempotencyKey`. Sukses → tandai `synced` (kode **tidak** diganti — device-authoritative; bila relevan simpan id kanonik untuk pemetaan shift). Gagal jaringan → entri tetap `pending` & dicoba ulang **interval berkala** sampai sukses atau `MAX_ATTEMPTS` (lalu `needs_review`). Gagal validasi (4xx) → tandai untuk tinjauan + tampilkan ke kasir.
- **Pull (delta):** granular per-resource — `GET /products?since=<cursor>`, `GET /members?since=<cursor>`, dst (BE per-resource, **tanpa** `/sync` agregat); tiap koleksi punya cursor sendiri di `sync_meta`. Terapkan ke local store, update cursor per koleksi.
- **Urutan:** buka shift harus ter-sync sebelum/registrasi bersama sale; sale merujuk `shiftId` lokal yang dipetakan ke id server saat shift ter-sync (atau backend menerima `clientShiftId`).

### 7.3 Strategi konflik

| Data             | Strategi                                                                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Penjualan (sale) | **Append-only** — tak ada konflik; `code` **device-authoritative** (backend simpan apa adanya, tak renumber). Dedup via `idempotencyKey`.         |
| Stok produk      | **Server-authoritative** — device optimistic decrement; saat pull, stok backend menimpa. Oversell saat offline ditandai untuk rekonsiliasi owner. |
| Hutang member    | **Akumulatif** — tiap `DebtRecord` append; saldo dihitung backend.                                                                                |
| Buka/tutup shift | **Single-writer** — satu shift aktif per device; tutup shift mengunci penambahan transaksi.                                                       |

### 7.4 Status & ketahanan sync

- **Status mutasi (outbox):** `pending` → (`syncing`) → `synced` | `failed`. `failed` (validasi 4xx) tampil ke kasir untuk tindak lanjut; gagal jaringan tetap `pending` + retry.
- **Retry:** exponential backoff (mis. 1s, 2s, 4s, … dengan cap); berhenti saat offline (NetInfo), lanjut saat online.
- **Urutan & dependensi:** outbox FIFO per shift; `buka shift` mendahului `sale` (sale bawa `clientShiftId`).
- **Migrasi skema lokal:** versi skema dijaga (Drizzle migrations); upgrade app menjalankan migrasi sebelum sync.
- **Indikator:** badge antrian outbox + `lastSyncAt` terlihat di tab **Shift**.

---

## 8. Manajemen State

Tiga kategori, dipisah berdasarkan **umur & sumber kebenaran**:

| Kategori                  | Teknologi                 | Isi                                                  | Bertahan?          | Sumber kebenaran          |
| ------------------------- | ------------------------- | ---------------------------------------------------- | ------------------ | ------------------------- |
| Cache & antrian persisten | **SQLite (Drizzle)**      | katalog, member, shift aktif, **draft cart**, outbox | app-kill & offline | lokal (saat offline)      |
| Server state (online)     | **TanStack Query**        | validasi stok terkini, konfirmasi transaksi          | memori sesi        | **backend** (saat online) |
| UI efemeral               | **Zustand** / state lokal | langkah checkout, modal, fokus input, query cari     | tidak              | UI                        |

- **Reaktivitas baca:** UI mengamati DB lewat **reactive-query op-sqlite / live-query Drizzle** (atau observer TanStack Query) → re-render otomatis saat data lokal berubah (mis. hasil sync masuk).
- **Cart** = draft persisten di SQLite (tahan crash) + cermin Zustand untuk interaksi instan; di-commit saat checkout.
- **Validasi kritis online** (stok) lewat TanStack Query **sebelum** konfirmasi transaksi (saat online).

---

## 9. Lapisan API / Integrasi Backend

### 9.1 `apiClient` (`services/api/`)

- Fetch wrapper: base `API_BASE_URL`, tempel `Authorization: Bearer <JWT>` + `Content-Type`, timeout, **retry idempotent** (GET & mutasi ber-`idempotencyKey`).
- Parse **envelope** → kembalikan `data` saat sukses, atau lempar **`ApiError` seragam** (`{ status, message, errors }`).
- **Auto-refresh:** pada `401` → coba `POST /auth/refresh` sekali → ulang request; gagal → logout.

### 9.2 Envelope & resource (selaras kontrak)

- `ApiResponse<T>` = `{ success, message, data, errors, timestamp, path, status }`; list = `ApiResponse<PageResponse<T>>`.
- **Resource-oriented + RBAC (§14):** panggil endpoint **per resource** (`GET /products`, `/members`, `/outlets`) dengan **JWT kasir** — tanpa prefix `/owner`/`/kasir`. Backend **scope dari token** (outlet) + **filter field per permission** (`hargaBeli` butuh `cost_price:view`).

### 9.3 Siklus request (online vs offline)

| Aksi                     | Online                                     | Offline                                                |
| ------------------------ | ------------------------------------------ | ------------------------------------------------------ |
| Baca (katalog/member)    | cache lokal + pull delta (background)      | cache lokal saja                                       |
| Mutasi (sale/shift/debt) | langsung `apiClient` → server (otoritatif) | tulis lokal + outbox (semua metode) → push saat online |
| Auth refresh             | `POST /auth/refresh`                       | sesi lokal valid s/d TTL                               |

### 9.4 Penanganan error

- `ApiError` dipetakan ke pesan UI ramah; `errors` per-field untuk form (jumlah bayar, diskon).
- Mutasi **offline tak pernah melempar** ke UI — masuk outbox; status `pending/failed` terlihat di tab **Shift**.
- `5xx`/timeout pada mutasi online aman di-retry karena ber-`idempotencyKey` (backend deduplikasi).

---

## 10. Autentikasi & Otorisasi

> **Keputusan tim (final):** dipilih **login akun kasir** (email / no. HP + password). Tiap kasir
> punya kredensial sendiri dan dapat login di **device mana pun**. Trust anchor = **akun kasir**
> (bukan device). Opsi alternatif (device+PIN, hybrid) tidak dipakai.

### 10.1 Alur login

1. Kasir membuka app → **layar login** (email atau no. HP + password).
2. `POST /auth/login` (dengan `platform: "mobile"`) → backend verifikasi → balas **JWT kasir** + profil (`Kasir`, `permissions`, `outletIds`).
3. `outletIds` > 1 → **pilih outlet** untuk sesi ini; bila hanya 1 → otomatis.
4. Lanjut ke **ShiftGate** (§6): buka shift untuk outlet terpilih.

```mermaid
sequenceDiagram
  participant K as Kasir
  participant App as Mobile App
  participant BE as Spring Boot
  K->>App: email/HP + password
  App->>BE: POST /auth/login {..., platform: "mobile"}
  BE->>BE: cek role × platform (mobile hanya 'kasir')
  alt role bukan kasir (super_admin/owner)
    BE-->>App: 403 Forbidden
  else role = kasir
    BE-->>App: JWT + refreshToken + profil (permissions, outletIds)
    App->>App: simpan token (secure-store) + pilih outlet
    App->>BE: POST /shifts (Bearer JWT)
  end
```

### 10.2 Sesi & token

- **Penyimpanan:** `accessToken` (JWT, TTL pendek) + `refreshToken` di **`expo-secure-store`** (Keychain/Keystore) — **tidak** di AsyncStorage biasa.
- **Refresh:** `POST /auth/refresh` saat access token kedaluwarsa (online).
- **Offline:** sesi lokal dianggap valid selama belum melewati TTL panjang yang disepakati; **transaksi** tetap jalan & masuk outbox. Saat online kembali token disegarkan; bila refresh ditolak → app terkunci & minta login ulang (data di outbox tetap aman).
- **Logout / ganti shift:** logout penuh membersihkan token; pergantian kasir antar-shift = logout → login kasir berikutnya.

### 10.3 Implikasi backend (penting)

- **Kredensial terpusat:** password kasir disimpan di **`master.accounts`** (identitas terpusat — [`DB-SCHEMA.md`](./DB-SCHEMA.md) §1.1/§3.1), **bukan** di tabel `kasirs` tenant (yang taut via `account_id`). Inilah yang membuat **tenant ter-resolve otomatis** saat login (email/HP unik global → owner/tenant), sehingga kasir login di device mana pun **tanpa** memasukkan kode bisnis. Tabel `kasirs` tenant hanya menyimpan profil operasional — tanpa PIN.
- **Provisioning (final):** **owner men-set password kasir** saat mengelola kasir di web — backend menulis kredensial ke `master.accounts` + profil ke `kasirs` tenant. Owner dapat **reset password** kapan saja. _(Opsional, di luar v1: kasir ganti password sendiri.)_
- **Tanpa** pendaftaran/binding device — login berbasis akun, jalan di device mana pun.
- **Gerbang platform (di BACKEND):** `/auth/login` menerima `platform` (`web|mobile`) dan menegakkan role × platform — **mobile** hanya menerima role `kasir`; `SUPER_ADMIN|OWNER` yang coba login di mobile ditolak **403**. Simetris dengan web (hanya `SUPER_ADMIN|OWNER`). Penegakan ada di BE, bukan klien.

### 10.4 Otorisasi

`permissions` di JWT (dari **RBAC di DB** — default `role_permissions` + override `kasir_permissions`, [`DB-SCHEMA.md`](./DB-SCHEMA.md) §3.8) menggerakkan UI & validasi. Nama di app ↔ permission key backend:

| Permission (app)     | Key backend                  | Efek di app                                                        |
| -------------------- | ---------------------------- | ------------------------------------------------------------------ |
| `canDiscount`        | `discount:apply`             | boleh menerapkan diskon manual di cart                             |
| `canCancel`          | `transaction:cancel-request` | boleh ajukan pembatalan; → `cancel_requested` (**approval owner**) |
| `canViewCostPrice`   | `cost_price:view`            | boleh lihat harga beli (HPP)                                       |
| `canViewShiftReport` | `shift-report:view`          | boleh lihat rekap omzet shift                                      |

Pembatalan transaksi **tidak final di device** — mengikuti alur `completed → cancel_requested → cancelled`
yang disetujui owner (selaras `Transaction.status` di domain web).

---

## 11. Fitur Inti Kasir

### 11.1 Shift

- **Buka:** pilih outlet (dari `outletIds`) → input **kas awal** → shift `active`.
- **Selama shift:** semua transaksi terikat `shiftId`; akumulasi `txnCount`, `totalOmzet`.
- **Tutup:** input kas fisik akhir → app hitung **kas akhir & selisih** (`kasAwal + totalOmzet`) → shift `closed` → tampilkan rekap (jika `canViewShiftReport`).

### 11.2 POS / Cart

- **Tambah item:** cari (nama/SKU varian), **scan barcode/QR** (cocokkan `barcode` → resolve **varian** → fallback `sku`), atau tap dari grid kategori. **Pilih varian wajib** (produk simpel = varian "Default" otomatis) + **konversi UOM**.
- **Harga otomatis:** terapkan **tier grosir per varian** (`variants[].wholesalePrices` per qty) & **harga member** bila member dipilih (logika murni, ter-unit-test — cerminan `getEffectivePrice`).
- **Edit:** qty, hapus, **diskon** (gated `canDiscount`), catatan.
- **Total:** subtotal, diskon, pajak, total. Cart = **draft di SQLite** (tahan app-kill).

### 11.3 Pembayaran

- Metode: **`tunai` · `qris` · `transfer`** (selaras `TransactionMethod`). Semua dikonfirmasi **manual** oleh kasir (tanpa gateway online).
- **Online (jalur utama):** transaksi dikirim ke `POST /transactions` & **dikonfirmasi server** sebelum struk final (stok ikut terupdate).
- **Offline:** semua metode bisa diselesaikan → transaksi ditulis lokal (`local`) + masuk outbox, struk dicetak.
- **Tunai:** input nominal → hitung kembalian. **QRIS:** tampilkan **gambar QRIS statis** dari setting owner. **Transfer:** tampilkan **daftar rekening** tujuan dari setting owner. Kasir konfirmasi manual setelah pembayaran diterima.
- **Hutang (member):** boleh tandai sebagian/penuh sebagai **hutang** → `DebtRecord` (langsung saat online; via outbox bila transaksi offline).

### 11.4 Member & Hutang

- Pilih/cari member di cart → harga sesuai tipe member; tampilkan **saldo hutang** (`totalDebt`).
- Pencatatan hutang & pembayaran hutang menghasilkan `DebtRecord` (sinkron ke backend; saldo dihitung server).

### 11.5 Struk & Riwayat

- **Struk:** cetak **thermal BT (ESC/POS)**, atau **bagikan digital** (share sheet/WhatsApp) / tampilkan **QR**.
- **Riwayat:** daftar transaksi shift berjalan (status sync terlihat: `local`/`synced`/`failed`); ajukan pembatalan (gated).

---

## 12. Perangkat Keras & Integrasi

| Kapabilitas                   | Teknologi                                     | Catatan                                                                                                                                                                                                 |
| ----------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Scan barcode/QR produk**    | `expo-camera`                                 | Cocokkan scan → tabel **`product_barcodes`** (multi-barcode **per varian** — [`DB-SCHEMA.md`](./DB-SCHEMA.md) §4.2) → resolve varian, lalu fallback `variants[].sku`/cari manual. Sudah masuk skema DB. |
| **Printer thermal Bluetooth** | ESC/POS via BT (config plugin, **dev build**) | Pairing printer, template struk, fallback ke struk digital bila gagal                                                                                                                                   |
| **Struk digital**             | Share sheet / deep link WA / render QR        | Tanpa printer fisik                                                                                                                                                                                     |
| **Pembayaran QRIS**           | QRIS **statis** (gambar dari setting owner)   | Ditampilkan ke pelanggan untuk discan; konfirmasi **manual** oleh kasir (tanpa gateway) — bisa offline                                                                                                  |

Semua integrasi hardware dibungkus di `services/` dengan antarmuka abstrak agar mudah di-mock & diuji.

---

## 13. Atribut Non-Fungsional

- **Keandalan saat sinyal buruk:** alur jual–bayar–struk **tetap jalan tanpa internet** untuk semua metode (tunai/QRIS statis/transfer manual). Transaksi yang dibuat offline **tak hilang** (outbox persisten + idempotency).
- **Performa:** tambah item & hitung total < 100 ms (operasi lokal); katalog ribuan item tetap mulus (index SQLite, list virtualisasi).
- **Keamanan:** `accessToken` + `refreshToken` di secure storage (Keychain/Keystore); **password di-hash di backend** (mis. bcrypt); auto-lock setelah idle; tolak refresh → login ulang.
- **Integritas data:** mutasi transaksional; idempotency mencegah duplikasi; rekonsiliasi stok ditandai untuk owner.
- **Baterai/daya tahan:** sync di-batch & saat foreground; hindari polling agresif.
- **Observability:** log sync (sukses/gagal), antrian outbox terlihat di layar "Shift/Status sinkron".

---

## 14. Endpoint Backend yang Dibutuhkan (resource-oriented + RBAC)

> **Resource-oriented + RBAC (§16.3.3).** Semua endpoint kasir — read resource **dan** operasi alur —
> kini **sudah tercantum lengkap** di [`API_CONTRACT.md`](./API_CONTRACT.md) (**Domain: Kasir Mobile / POS**,
>
> - `POST /auth/login`/`/auth/refresh` di Domain Auth). Akses via permission + role, scope dari JWT
>   (kasir → outletnya). **Semua endpoint mutasi menerima `idempotencyKey`.** Tabel di bawah = ringkasan;
>   spesifikasi request/response penuh ada di kontrak.

**Read (resource bersama, scope dari JWT):** `GET /products` · `/categories` · `/uom` · `/members` ·
`/member-types` · `/outlets` — kasir menerima subset sesuai outlet + field sesuai permission.

**Operasi/alur kasir (spesifikasi penuh di `API_CONTRACT.md` → Domain Kasir Mobile / POS):**

| Endpoint                                 | Tujuan                                                                                           | Otorisasi                                                                                      |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| `POST /auth/login`                       | Login (email/HP + password, `platform: "mobile"`)                                                | publik → JWT + refreshToken + profil + `permissions` + `outletIds`; role non-`kasir` → **403** |
| `POST /auth/refresh`                     | Perpanjang sesi                                                                                  | sesi valid                                                                                     |
| `GET /<resource>?since=<cursor>`         | Pull delta **granular per-resource** (`/products`, `/members`, …; tanpa `/sync` agregat)         | role kasir, scope outlet                                                                       |
| `POST /shifts`                           | Buka shift (`outletId`, `kasAwal`)                                                               | kasir; balas `shiftId` kanonik                                                                 |
| `POST /shifts/{id}/close`                | Tutup shift (kas akhir)                                                                          | kasir pemilik shift; selisih dihitung server                                                   |
| `GET /shifts/current`                    | Shift aktif + rekap                                                                              | kasir                                                                                          |
| `POST /transactions`                     | **Buat penjualan** (items, pembayaran, member, `code` device, `clientShiftId`, `idempotencyKey`) | kasir; server simpan `code` apa adanya + balas stok                                            |
| `POST /transactions/{id}/cancel-request` | Ajukan batal                                                                                     | kasir + `canCancel` → `cancel_requested`                                                       |
| `POST /debts`                            | Catat hutang/pembayaran member                                                                   | kasir; balas saldo baru                                                                        |

> Endpoint di atas tetap dinamai resource/action **tanpa prefix role** — siapa yang boleh mengakses
> ditentukan oleh permission + role pada principal, dan scope (outlet/owner) dari JWT.
> **Push offline (outbox)** tidak memakai `/sync/batch` agregat: tiap mutasi dikirim ke endpoint
> resource-nya sendiri (`POST /transactions`, `/debts`, `/shifts`, `PUT|DELETE /members`, …) dengan
> header `Idempotency-Key` untuk dedup.

### 14.1 Jalur migrasi mock → backend (env-switchable) & checklist hapus

Mobile **dual-mode** via `env.useMock` (true bila `EXPO_PUBLIC_API_BASE_URL` kosong). Karena mobile
cache-first, switch ada di **lapisan yang tepat** (bukan `*.mock.ts` tiap domain):

```
SEKARANG (mock):  reads  → SQLite di-seed dari @kasirmu/mock (data/mock/seed)
                  mutasi → outbox lokal (src/sync/engine `return` saat env.useMock → tak push)
                  auth   → api/index.ts switch (auth.mock baca @kasirmu/mock)
NANTI (BE, env):  src/sync/engine aktif → pull delta + push outbox → Spring Boot (Bearer JWT)
                  auth → cabang http; SQLite diisi dari pull BE (bukan seed mock)
```

**Checklist hapus saat backend ready** (lapisan mock = klaster tertutup, aman dibuang):

| Hapus                                                                                                      | Keterangan                                                                                               |
| ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `apps/mobile/src/data/mock/seed.ts` + runner `bootstrap/seed.ts`                                           | seed SQLite dari `@kasirmu/mock`; diganti pull delta BE                                                  |
| `apps/mobile/src/bootstrap/reconcile.ts` + pemanggilannya di `app/_layout.tsx`                             | wipe satu-kali data seed mock saat boot pertama mode BE — hapus **setelah** semua device demo bermigrasi |
| `apps/mobile/src/features/auth/api/auth.mock.ts` + cabang `env.useMock` di `auth/api/index.ts`             | kolaps jadi `auth.http` saja                                                                             |
| `apps/mobile/src/features/terminal/api/terminal.mock.ts` + cabang `env.useMock` di `terminal/api/index.ts` | kolaps jadi `terminal.http` saja (catatan removal sudah inline)                                          |
| Cabang `env.useMock` di `sync/engine.pushOutbox`                                                           | blok simulasi "antrian dianggap diterima"; **file `engine.ts` tetap** (mesin sync permanen)              |
| `canToggleOnline` + Switch demo di layar Sinkronisasi (`features/sync/store.ts` & `SyncScreen.tsx`)        | toggle online manual hanya untuk demo/uji offline; mode BE disetir NetInfo                               |
| Dev-dep `@kasirmu/mock`                                                                                    | paket data bersama (web+mobile) — tak lagi diimpor app saat env terisi                                   |

**Tetap (lapisan permanen):** `services/api/apiClient`, seluruh `features/*/api/*.http.ts` (satu impl,
dipakai sync engine/UI), `db/dao`, `src/sync` (outbox/pull/push), `db/schema`, `features/*/hooks`.
SQLite **tetap dipakai** sebagai cache baca + draft cart + outbox offline — hanya **sumber data**-nya yang
berubah (seed mock → pull BE). `src/sync/engine` tak lagi `return` lebih awal (env.useMock = false).

---

## 15. Build, Rilis & Operasional

| Aspek       | Pendekatan                                                                                      |
| ----------- | ----------------------------------------------------------------------------------------------- |
| Build       | **EAS Build** (dev client untuk native module; preview/production)                              |
| Rilis cepat | **EAS Update** (OTA) untuk perbaikan JS tanpa store; native butuh build ulang                   |
| Env         | `API_BASE_URL` per environment (dev/staging/prod) via app config / EAS secrets                  |
| Kualitas    | `tsc --noEmit` + ESLint + unit test logika domain (cart/tier/shift) + uji sync (offline→online) |
| Distribusi  | Android (APK/AAB internal & Play Internal Testing); iOS (TestFlight) bila diperlukan            |

---

## 16. Lampiran

### 16.1 Peta layar (ringkas)

`Login (email/HP + password)` → `Pilih Outlet` → `Buka Shift` → `POS (Jual)` → `Pembayaran` → `Struk`
· tab `Riwayat` · tab `Shift (Tutup)`.

### 16.2 Entitas dipakai ulang (dari domain web)

`Product` (**variant-centric:** pengelompok + `variants[]`; tiap varian = `sku`, `barcodes[]` (1:N+primary), hargaJual/Beli, `wholesalePrices`, `stokMinimum`; stok berjalan per varian×outlet), `Transaction`/`TransactionItem`
(item ber-`variantId` **wajib**; method `tunai|qris|transfer`, status `completed|cancel_requested|cancelled`), `Kasir`
(`outletIds`, `permissions`; kredensial login di `master.accounts`), `Shift` (kasAwal/akhir/selisih, status), `Member`/`DebtRecord`.

### 16.3 Keputusan arsitektur (final)

1. **State & Local DB** — TanStack Query (server cache) + **Drizzle + op-sqlite** (local DB) + Zustand (UI). Reaktivitas via reactive-query op-sqlite / live-query. (§4, §8)
2. **Scan produk → barcode terpisah dari `sku`** — **sudah dimodelkan** sebagai tabel **`product_barcodes`** (multi-barcode **per varian**, satu `is_primary`) di [`DB-SCHEMA.md`](./DB-SCHEMA.md) §4.2. Scan barcode → resolve ke **varian** → fallback `variants[].sku` / cari manual. (§12)
3. **Struktur API — resource-oriented + RBAC** — endpoint per resource; scope dari **JWT** (owner→miliknya, kasir→outletnya, admin→semua); field sensitif difilter per permission. **Status: migrasi kontrak + kode web SUDAH dilakukan** (`API_CONTRACT.md`, `SDD-WEB.md`). Sisa: tambahkan endpoint **operasi kasir** (§14) ke kontrak. (§9, §14)

> Semua keputusan final. Aksi lintas-tim tersisa: **implementasi backend** (endpoint operasi kasir §14)
>
> - **provisioning DB** sesuai [`DB-SCHEMA.md`](./DB-SCHEMA.md).
