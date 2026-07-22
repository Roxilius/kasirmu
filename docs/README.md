# PRD — KasirMu Mobile (React Native / Expo)

> **Status:** Draft v1.0 · **Tanggal:** 2026-05-30 · **Owner dokumen:** Product
> **Platform target:** Android (tablet kasir & HP) + iOS · **Stack:** React Native (Expo SDK terbaru, Expo Router, TypeScript)

Dokumen ini adalah PRD lengkap untuk **aplikasi kasir mobile KasirMu**, pendamping aplikasi web yang sudah ada (`d:/projek/fajri/kasirmu`). Tujuan utama mobile adalah **menutup satu-satunya gap besar di web saat ini: pembuatan transaksi POS oleh kasir di lapangan** (buka/tutup shift, keranjang, bayar, cetak struk) — sambil tetap memberi Owner & Admin akses monitoring di genggaman.

---

## 0. Peta dokumen

Dokumentasi dipisah per-concern (arsitektur, aturan, schema, kontrak API, desain web/mobile, UI) agar
web & mobile tetap selaras dan terintegrasi. Indeks file yang tersedia:

| File                                                                   | Isi                                                                                                   | Audiens               |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------- |
| [`README.md`](./README.md) (ini)                                       | Ringkasan, tujuan, ruang lingkup, arsitektur, matriks peran, peta navigasi                            | Semua                 |
| [`architecture.md`](./architecture.md)                                 | Desain sistem: monorepo, shared packages, pola BFF, sync, konsistensi uang                            | Engineering           |
| [`conventions.md`](./conventions.md)                                   | Aturan koding wajib: penamaan, wire camelCase, shared packages, uang/stok                             | Engineering           |
| [`DB-SCHEMA.md`](./DB-SCHEMA.md) (+ [`db/migration`](../db/migration)) | Skema master & per-tenant, identity/routing, RBAC, variant-centric produk                             | Engineering (BE)      |
| [`API_CONTRACT.md`](./API_CONTRACT.md)                                 | **Kontrak API lengkap** (granular per-resource), request/response, `ApiResponse<T>`/`PageResponse<T>` | Engineering (BE + FE) |
| [`SDD-WEB.md`](./SDD-WEB.md)                                           | Desain aplikasi **web** (Owner + Admin) Next.js                                                       | Engineering (Web)     |
| [`SDD-MOBILE.md`](./SDD-MOBILE.md)                                     | Desain aplikasi **mobile Kasir** (Expo), online-first + fallback offline tunai, sync engine           | Engineering (Mobile)  |
| [`ui-guidelines.md`](./ui-guidelines.md)                               | Design system: token `@kasirmu/theme`, shadcn/ui (web) + rnr (mobile)                                 | Eng, Design           |
| [`BUILD-MOBILE.md`](./BUILD-MOBILE.md)                                 | Build Android `.apk`/`.aab` via EAS (profil mock/SIT/production)                                      | Engineering (Mobile)  |
| [`CICD.md`](./CICD.md)                                                 | Pipeline GitHub Actions: test/scan + Docker web (GHCR) + EAS mobile; branch/tag rule                  | Engineering           |

---

## 1. Latar belakang & masalah

KasirMu adalah POS SaaS untuk UMKM Indonesia (warung, toko, F&B). Aplikasi **web** sekarang sudah punya:

- **Peran Owner** — cockpit kelola bisnis: dashboard, outlet, produk (varian/UOM/grosir), stok (in/out/opname), kasir & shift (monitoring), transaksi (monitoring + approve/reject void), member & piutang, keuangan (P/L), laporan, pengaturan (pajak, metode bayar manual, diskon), langganan.
- **Peran Admin** — superadmin platform SaaS: kelola tenant/owner, paket, langganan, pembayaran/invoice, refund, dashboard MRR.

**Yang BELUM ada di web:** UI untuk **kasir membuat transaksi**. Di kode web, modul transaksi hanya bisa _membaca_ dan _approve/reject void_ — tidak ada layar "buat transaksi". Inilah peran utama aplikasi mobile.

**Masalah yang diselesaikan mobile:**

1. Kasir butuh alat jualan cepat di tablet/HP, tahan internet putus (online-first; fallback offline untuk transaksi tunai).
2. Owner butuh memantau & approve dari mana saja.
3. Admin butuh akses darurat ke kondisi platform dari ponsel.

---

## 2. Tujuan & sasaran (Goals)

| #   | Tujuan                                                                                     | Metrik sukses                      |
| --- | ------------------------------------------------------------------------------------------ | ---------------------------------- |
| G1  | Kasir bisa menyelesaikan 1 transaksi tunai < 15 detik dari buka keranjang → struk tercetak | p90 ≤ 15s                          |
| G2  | Transaksi tetap berjalan saat offline & ter-sync otomatis saat online                      | 0 transaksi hilang; konflik < 0,1% |
| G3  | Data web & mobile **selaras** (produk, stok, harga, shift, transaksi, member)              | Sinkron < 5 detik saat online      |
| G4  | Owner bisa approve void & lihat omzet realtime dari mobile                                 | Aksi approve ≤ 3 tap               |
| G5  | Paritas peran: Owner, Kasir, Admin semua bisa login di mobile                              | 3 peran lolos UAT                  |

**Non-goals (v1):** desain ulang web; fitur loyalty/poin lanjutan; multi-mata-uang; e-commerce/marketplace sync (tetap di web Pro); hardware selain printer thermal Bluetooth/USB & scanner.

---

## 3. Keputusan kunci (sudah dikonfirmasi)

| Topik                   | Keputusan                                                                                             | Implikasi                                                                                                                                                                                           |
| ----------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Peran per-permukaan** | **Web** = Owner + Super Admin · **Mobile** = **Kasir saja**                                           | Gerbang platform di BE: mobile **hanya** menerima role `kasir` (owner/super_admin → **403**); web hanya owner/super_admin. Routing: mobile dari klaim `role` di JWT; web dari sesi (opaque, Opsi B) |
| **Autentikasi**         | **Mobile: JWT** (access + refresh) · **Web: opaque session (Opsi B)** — email/password, **tanpa PIN** | Pergantian kasir = logout/login. Field `pin` di tipe `Kasir` tidak dipakai mobile v1 (lihat tabel Risiko & mitigasi di bawah)                                                                       |
| **Cakupan**             | **POS lengkap + online-first & sync** (fallback offline untuk transaksi tunai)                        | Perlu local DB (SQLite via Drizzle), outbox queue, idempotency key, konflik-resolusi                                                                                                                |
| **API**                 | **Backend bersama = Spring Boot terpisah** (REST, `ApiResponse<T>`/`PageResponse<T>`)                 | Web memanggil BE via BFF (proxy); **mobile memanggil BE langsung** (Bearer JWT). Saat BE belum ada → keduanya pakai `@kasirmu/mock`, switchable via env                                             |

> ⚠️ **Catatan integrasi penting:** backend nyata (**Spring Boot + PostgreSQL, db-per-tenant**) **belum ada**.
> Sementara, **web & mobile sama-sama jalan dengan `@kasirmu/mock`** (web: in-memory store di route `/api/*`;
> mobile: seed SQLite dari `@kasirmu/mock` + sync engine inert saat mock; auth/payment switch sendiri).
> Endpoint di [`API_CONTRACT.md`](./API_CONTRACT.md) akan
> **diimplementasikan nyata** oleh Spring Boot menggantikan mock; FE cukup mengisi env (`API_BASE_URL` web /
> `EXPO_PUBLIC_API_BASE_URL` mobile) untuk beralih. Next.js **bukan** backend bersama — ia hanya BFF web.

---

## 4. Arsitektur tingkat tinggi

```
┌──────────────────────────┐         ┌──────────────────────────┐
│  Web (Next.js BFF, sesi) │         │  Mobile (Expo, JWT)      │
│  Owner cockpit + Admin   │         │  Kasir (POS di lapangan)  │
└────────────┬─────────────┘         └────────────┬─────────────┘
   proxy via BFF (Bearer)                 REST langsung (Bearer JWT)
             │  ApiResponse<T> envelope                          │
             └───────────────────┬───────────────────────────────┘
                                 ▼
              ┌─────────────────────────────────────────┐
              │  Backend bersama = Spring Boot (REST)    │
              │  multi-tenant + RBAC                     │
              │  (belum ada → sementara @kasirmu/mock,   │
              │   switchable via env)                    │
              └─────────────────────┬───────────────────┘
                                    ▼
                          ┌─────────────────────┐
                          │  PostgreSQL          │
                          │  (db-per-tenant)     │
                          │  + Midtrans          │
                          └─────────────────────┘

Mobile internal:
  Expo Router (file-based) ──> Screens Kasir (app/ = route tipis, logic di src/features)
  Zustand (state UI) + TanStack Query (server cache)
  apiClient (fetch + Bearer JWT + parse ApiResponse) ──> Spring Boot LANGSUNG
  SQLite (Drizzle, expo-sqlite→op-sqlite) ──> cache baca + draft cart + outbox
  expo-secure-store ──> simpan access/refresh token
  ESC/POS BLE printer ──> cetak struk thermal
```

**Prinsip keselarasan web ↔ mobile:**

- **Satu sumber tipe data.** Tipe domain kanonik di [`@kasirmu/types`](../packages/types) (= BASE, ikut DB);
  web & mobile mem-`Pick`/proyeksikan sesuai kebutuhan (lihat [`domain-layering.md`](./domain-layering.md)).
- **Satu envelope respons.** Semua endpoint balas `ApiResponse<T>` (tipe di `@kasirmu/types`); list pakai `PageResponse<T>`.
- **Satu sumber data mock.** Data awal web & mobile berasal dari [`@kasirmu/mock`](../packages/mock) (identik), switchable ke BE via env.
- **Stok & harga otoritatif di server.** Mobile menghitung total lokal untuk UX, tapi server **wajib** re-validasi & re-hitung saat transaksi masuk (anti manipulasi & anti race stok).

---

## 5. Matriks peran × kapabilitas (mobile)

> ⚠️ **Koreksi (final, ikuti `SDD-MOBILE.md`):** mobile v1 = **Kasir saja**. Gerbang platform di BE
> menolak `owner`/`super_admin` di mobile (**403**). Kolom **Owner/Admin** di tabel ini = aspirasi PRD
> lama (paritas peran) yang **di luar lingkup v1** — biarkan sebagai catatan arah, bukan kontrak.
> Fokus implementasi: kolom **Kasir**.

Legenda: ✅ penuh · 🔶 terbatas/baca-saja · ➖ tidak ada di mobile v1

| Kapabilitas                            |             Owner              |                       Kasir                        |     Admin     |
| -------------------------------------- | :----------------------------: | :------------------------------------------------: | :-----------: |
| Login JWT                              |               ✅               |                         ✅                         |      ✅       |
| Pilih outlet aktif                     |           ✅ (semua)           |             🔶 (hanya outlet assigned)             |      ➖       |
| **Buka/Tutup shift**                   |               ✅               |                         ✅                         |      ➖       |
| **POS — buat transaksi**               |               ✅               |                         ✅                         |      ➖       |
| Pindai barcode                         |               ✅               |                         ✅                         |      ➖       |
| Diskon transaksi                       |               ✅               |              🔶 (jika `canDiscount`)               |      ➖       |
| Void transaksi                         |         ✅ (langsung)          | 🔶 (ajukan; butuh approval jika tanpa `canCancel`) |      ➖       |
| **Approve/Reject void**                |               ✅               |                         ➖                         |      ➖       |
| Lihat harga modal (HPP)                |               ✅               |            🔶 (jika `canViewCostPrice`)            |      🔶       |
| Cetak / kirim struk                    |               ✅               |                         ✅                         |      ➖       |
| Member & piutang (kredit)              |               ✅               |      🔶 (utang otomatis saat checkout kredit)      |      ➖       |
| **Kelola member (tambah/edit/hapus)**  |               ✅               |            🔶 (jika `canManageMembers`)            |      ➖       |
| **Debt aging** (laporan umur piutang)  |               ✅               |                🔶 (lihat di konter)                |      ➖       |
| Bayar utang member (**partial**, FIFO) |               ✅               |                🔶 (jika diizinkan)                 |      ➖       |
| Laporan shift (X/Z report)             |               ✅               |           🔶 (jika `canViewShiftReport`)           |      ➖       |
| Dashboard omzet realtime               |               ✅               |                 🔶 (shift sendiri)                 | ✅ (platform) |
| Kelola produk/stok                     | 🔶 (stok cepat: opname/in-out) |                         ➖                         |      ➖       |
| Kelola kasir                           |               ✅               |                         ➖                         |      ➖       |
| Pengaturan toko (pajak/bayar)          |               ✅               |                         ➖                         |      ➖       |
| Kelola tenant/paket/langganan          |               ➖               |                         ➖                         |      ✅       |
| Pembayaran/invoice/refund (SaaS)       |               ➖               |                         ➖                         |      ✅       |

> Permission Kasir (`canCancel`, `canDiscount`, `canViewShiftReport`, `canViewCostPrice`, `canManageMembers`) ada di tipe object [`KasirPermissions`](../packages/types/src/domain.ts) (`Kasir.permissions`) dan **harus dihormati** oleh mobile + ditegakkan ulang di server.

---

## 6. Persona

- **Sari, Kasir** — 24 th, pakai tablet Android di konter warung. Butuh cepat, tahan sinyal jelek, tombol besar, struk langsung cetak.
- **Pak Ahmad, Owner** — 3 outlet, sering keliling. Buka mobile untuk cek omzet harian & approve void dari motor/rumah.
- **Dimas, Admin platform** — tim KasirMu. Sesekali butuh cek dari HP: ada pembayaran gagal? ada owner mau aktivasi?

---

## 7. Ringkasan ruang lingkup rilis

| Fase         | Isi                                                                                                                                                                                                                                                                          | Peran utama  |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| **MVP (R1)** | Auth JWT + refresh, pilih outlet, **shift buka/tutup**, **POS keranjang + varian + grosir + diskon + pajak**, bayar **manual (tunai/QRIS statis/transfer)**, cetak struk, **online-first + fallback offline (semua metode) + sync**, void (ajukan/approve), laporan shift Z. | Kasir, Owner |
| **R2**       | Member & piutang penuh (**debt aging + pembayaran partial FIFO**), kirim struk WA/email, dashboard Owner realtime, stok cepat (opname/in-out) di mobile.                                                                                                                     | Kasir, Owner |
| **R3**       | Admin platform di mobile (tenant, langganan, pembayaran, refund), notifikasi push, multi-device sync lanjutan.                                                                                                                                                               | Admin        |

Detail tiket per fase ada di masing-masing file peran.

---

## 8. Risiko & mitigasi (ringkas)

| Risiko                                          | Dampak                          | Mitigasi                                                                                                                      |
| ----------------------------------------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Backend nyata belum ada (web masih mock)        | Mobile tak bisa integrasi nyata | Tiket `BE-*` membangun endpoint + DB persisten dulu; mock dipakai untuk dev paralel                                           |
| Tanpa PIN → pergantian kasir lambat di 1 tablet | UX kasir                        | Sesi JWT panjang + "switch user" cepat (cache kredensial device, re-auth password); pertimbangkan PIN di R2 (field sudah ada) |
| Konflik stok saat offline (oversell)            | Stok minus                      | Server otoritatif; saat sync, transaksi yang bikin stok minus ditandai `needs_review`, bukan ditolak diam-diam                |
| Idempotency saat retry sync                     | Transaksi dobel                 | `clientTxnId` (UUID) unik + endpoint idempoten via header `Idempotency-Key` (lihat `API_CONTRACT.md` §Kasir Mobile / POS)     |
| Keamanan harga/diskon dimanipulasi di client    | Kebocoran margin                | Server re-hitung total & validasi permission, abaikan total dari client                                                       |

---

## 9. Cara membaca tiket

Setiap tiket memakai format konsisten:

```
### [PREFIX-NN] Judul ringkas
**Peran:** Owner | Kasir | Admin · **Area:** Mobile | Backend · **Fase:** R1|R2|R3 · **Estimasi:** S/M/L
**Deskripsi:** ...
**Acceptance Criteria:**
- [ ] kriteria 1 (Given/When/Then bila perlu)
**Dependensi:** [TIKET-LAIN]
**Endpoint terkait:** lihat API_CONTRACT.md §...
```

Prefix tiket: `FND-` (foundation), `BE-` (backend/API), `OWN-` (Owner), `KSR-` (Kasir), `ADM-` (Admin), `QA-` (testing lintas).

➡️ Lanjut ke [`architecture.md`](./architecture.md) & [`API_CONTRACT.md`](./API_CONTRACT.md).
