# System Design Document — KasirMu Web (Frontend Next.js + BFF)

> Dokumen desain sistem untuk **frontend Next.js** KasirMu. Berpasangan dengan
> [`API_CONTRACT.md`](./API_CONTRACT.md) (kontrak endpoint). Dokumen ini fokus pada **arsitektur,
> struktur, alur render/data, manajemen state, autentikasi, dan jalur migrasi**; detail bentuk
> tiap endpoint tidak diduplikasi di sini — lihat kontrak.

|                    |                                                                                  |
| ------------------ | -------------------------------------------------------------------------------- |
| **Produk**         | KasirMu — SaaS Point-of-Sale untuk UMKM Indonesia                                |
| **Komponen**       | Frontend + BFF (Backend-for-Frontend)                                            |
| **Stack inti**     | Next.js 16 (App Router) · React 19 · TypeScript 5 · Tailwind CSS 4               |
| **Status backend** | Spring Boot (belum dibangun) — saat ini disimulasikan oleh route mock `/api/*`   |
| **Bahasa**         | Dokumen Bahasa Indonesia; istilah teknis (SSR, BFF, Server Action) tetap Inggris |

---

## 1. Pendahuluan

### 1.1 Tujuan

Menjelaskan desain sistem frontend KasirMu agar developer baru dapat memahami arsitektur, konvensi, dan keputusan teknis tanpa harus membaca seluruh kode lebih dulu — serta menjadi acuan saat backend Spring Boot mulai dibangun.

### 1.2 Ruang Lingkup

Mencakup aplikasi Next.js di repo `kasirmu`: lapisan UI, lapisan BFF (route `/api/*` + server-client), autentikasi, manajemen state, dan strategi migrasi mock→backend. **Di luar lingkup:** implementasi backend Spring Boot, infrastruktur deployment, dan detail bisnis per fitur.

### 1.3 Audiens

Frontend/fullstack engineer, backend engineer (sebagai konsumen kontrak), dan reviewer arsitektur.

### 1.4 Istilah

- **BFF** — Backend-for-Frontend: lapisan server Next.js yang mengagregasi & meneruskan ke backend.
- **Server Component (RSC)** — komponen React yang dirender di server (default App Router).
- **Server Action** — fungsi `"use server"` untuk mutasi dari client tanpa endpoint REST terpisah.
- **View model** — bentuk data per-layar hasil komposisi di BFF (`api/views.ts`).
- **Envelope** — pembungkus respons standar `ApiResponse<T>`.

### 1.5 Rujukan

- [`API_CONTRACT.md`](./API_CONTRACT.md) — kontrak seluruh endpoint (resource-oriented + RBAC).
- [`DB-SCHEMA.md`](./DB-SCHEMA.md) — skema DB backend **multi-tenant** (DB `master` + per-owner), identitas/login terpusat, RBAC, `document_sequences`.
- [`SDD-MOBILE.md`](./SDD-MOBILE.md) — desain aplikasi **mobile Kasir** (React Native, online-first + fallback offline tunai).
- `AGENTS.md` — catatan: versi Next.js ini punya breaking changes; baca `node_modules/next/dist/docs/` sebelum menulis kode.

---

## 2. Ikhtisar Sistem

KasirMu adalah **SaaS POS multi-tenant**. Satu basis kode Next.js melayani **tiga permukaan** dengan kebutuhan dan role berbeda:

| Permukaan         | Route group            | Role          | Fungsi                                                                      |
| ----------------- | ---------------------- | ------------- | --------------------------------------------------------------------------- |
| **Publik & Auth** | `(auth)` + landing `/` | tanpa sesi    | Landing/pricing, login, register                                            |
| **Owner**         | `(owner)`              | `owner`       | Aplikasi bisnis: transaksi, produk/stok, kasir, keuangan, laporan, dst.     |
| **Admin**         | `(admin)`              | `super_admin` | Konsol platform: kelola owner, langganan, pembayaran, paket, dashboard SaaS |

```mermaid
graph TD
  Pengunjung["Pengunjung publik"] --> Landing["Landing / Pricing / Auth<br/>(auth) + /"]
  OwnerUser["Owner UMKM"] --> OwnerApp["Aplikasi Owner<br/>(owner)"]
  AdminUser["Super Admin"] --> AdminApp["Konsol Admin<br/>(admin)"]
  Landing --> Next["Next.js (UI + BFF)"]
  OwnerApp --> Next
  AdminApp --> Next
  Next --> Backend["Spring Boot + DB<br/>(API_BASE_URL; kini mock /api/*)"]
```

---

## 3. Arsitektur

### 3.1 Pola BFF berlapis

Browser **tidak pernah** memanggil backend langsung. Semua melalui server Next.js, yang berperan ganda: render UI (RSC) **dan** menjadi BFF (komposisi + proxy ke backend).

```mermaid
flowchart LR
  B["Browser<br/>(cookie httpOnly)"] -->|"same-origin"| N["Next.js server<br/>RSC + Route Handlers"]
  N -->|"API_BASE_URL + Bearer JWT"| S["Spring Boot"]
  S --> DB[("Database")]
  N -.->|"fallback bila API_BASE_URL kosong"| Mock["Route mock /api/*<br/>service + _mock + derive"]
```

Lapisan logis:

```
┌─────────────────────────────────────────────────────────────────┐
│ Presentasi  — Server/Client Components, shared/ui               │
├─────────────────────────────────────────────────────────────────┤
│ View model  — features/<area>/<domain>/api/views.ts (SSR)       │
│ Mutasi      — features/<area>/<domain>/actions.ts (Server Act)  │
├─────────────────────────────────────────────────────────────────┤
│ Klien BFF   — server/server-client.ts (serverApiGet/Send)       │
├─────────────────────────────────────────────────────────────────┤
│ Kontrak     — shared/api/response.ts (ApiResponse/PageResponse) │
├─────────────────────────────────────────────────────────────────┤
│ Backend     — Spring Boot  ──  atau  ──  mock /api/* (service)  │
└─────────────────────────────────────────────────────────────────┘
```

### 3.2 Prinsip arsitektur (selaras kontrak)

- **Agregasi per-layar di BFF** — backend cukup menyediakan resource granular; Next menggabungkannya jadi _view model_ (lihat kontrak aturan #8).
- **Backend tidak mengirim field turunan tampilan** — avatar/inisial, label umur relatif, string terformat diturunkan di FE/BFF (kontrak aturan #7).
- **Kontrak = sumber kebenaran** — bentuk respons mock `/api/*` identik dengan yang nanti diimplementasikan Spring Boot, sehingga pindah backend tidak mengubah kode layar.
- **State yang memengaruhi data hidup di URL** — dapat di-share, tahan refresh, dan digerakkan SSR (lihat §8).

---

## 4. Tech Stack & Rasional

| Teknologi                      | Versi        | Alasan                                                                           |
| ------------------------------ | ------------ | -------------------------------------------------------------------------------- |
| Next.js (App Router)           | ^16.2        | RSC + Server Actions → BFF tanpa server terpisah; routing berbasis file          |
| React                          | ^19.2        | Server Components, `useTransition`, form actions                                 |
| TypeScript                     | ^5           | Tipe DTO end-to-end; kontrak terketik                                            |
| Tailwind CSS                   | ^4           | Utility-first; konsisten dengan token di `shared/lib/theme.ts`                   |
| recharts                       | ^3.8         | Chart dashboard & laporan                                                        |
| react-hook-form                | ^7.76        | Form kompleks (produk, owner, paket) + `Controller` untuk `SearchableSelect`     |
| lucide-react                   | ^1.16        | Ikon                                                                             |
| @reduxjs/toolkit + react-redux | ^2.12 / ^9.3 | Store global siap-pakai untuk kebutuhan state lintas-route ke depan (lihat §8.3) |
| server-only                    | ^0.0.1       | Menjaga modul BFF tak ter-bundle ke client                                       |

> **Catatan Next.js 16 (penting).** Versi ini punya perubahan dari Next.js yang umum dikenal:
>
> - `middleware.ts` **diganti** `proxy.ts` (lihat `src/proxy.ts`; dipakai untuk security headers app-wide, lihat §13).
> - `searchParams` & `params` di page adalah **`Promise`** (harus di-`await`).
>   Selalu rujuk `node_modules/next/dist/docs/` sebelum memakai API Next yang belum pasti (lihat `AGENTS.md`).

Tooling: `eslint` 9 (`eslint-config-next`), `prettier`, `tsc`. **Belum ada framework test** (lihat §16).

---

## 5. Struktur Proyek & Konvensi

```
src/
├── app/                      # App Router
│   ├── (auth)/               #   grup: login, register (+ layout)
│   ├── (owner)/              #   grup: aplikasi owner (+ layout + sidebar/topbar)
│   ├── (admin)/              #   grup: konsol admin (+ layout + sidebar/topbar)
│   ├── api/                  #   route handler mock: operasional /api/* (flat) + platform /api/admin/* (RBAC)
│   ├── _components/          #   komponen landing publik
│   ├── layout.tsx            #   root: font, metadata SEO, StoreProvider
│   ├── page.tsx              #   landing page
│   └── error/loading/not-found.tsx
├── features/                 # kode per-area, per-domain (inti aplikasi)
│   ├── owner/<domain>/       #   dashboard, transaksi, produk, kasir, keuangan, …
│   ├── admin/<domain>/       #   dashboard, users, subscriptions, payments, paket, …
│   └── auth/                 #   guard, session, users, actions, types, hooks/use-public-pakets
├── server/                   # lapisan BFF (server-only, boleh import features)
│   ├── server-client.ts      #   client fetch Next→Spring (auth, API_BASE_URL) — PERMANEN
│   ├── public/paket.ts       #   katalog paket publik (landing) — PERMANEN
│   └── _mock/derive.ts       #   agregasi laporan/dashboard owner — HAPUS saat backend ready
├── shared/                   # primitive lintas-fitur (TIDAK import features)
│   ├── api/response.ts       #   kontrak envelope ApiResponse/PageResponse + helper
│   ├── ui/                   #   komponen presentasi bersama (searchable-select, pagination, currency-input)
│   ├── lib/                  #   util murni: theme.ts, format.ts
│   ├── hooks/                #   use-redux.ts, use-url-tab.ts (hook tab→URL)
│   ├── contexts/             #   active-tab-context.tsx (tab aktif → breadcrumb)
│   ├── store/                #   Redux Toolkit (provider, index, slices) — store global siap-pakai
│   └── types/                #   admin.ts, owner.ts (DTO bersama)
└── proxy.ts                  # pengganti middleware — security headers app-wide
```

### 5.1 Anatomi satu domain fitur

Setiap domain (mis. `features/admin/subscriptions/`) mengikuti pola:

```
<domain>/
├── api/
│   ├── views.ts      # view model SSR: getXScreen(filter) → komposisi via serverApiGet
│   ├── service.ts    # logika data mock (dipakai route /api/*)
│   └── _mock/        # data dummy
├── actions.ts        # Server Action mutasi: serverApiSend + revalidatePath
├── components/       # Server/Client Components layar ini
└── index.ts          # re-export publik domain
```

Konvensi: **tanpa custom data-fetching hook di client** — data masuk lewat props dari Server Component; mutasi lewat Server Action.

---

## 6. Routing & App Shell

Memakai **route groups** untuk memisahkan shell per-permukaan tanpa memengaruhi URL:

```mermaid
graph TD
  Root["app/layout.tsx<br/>StoreProvider + font + metadata"] --> Auth["(auth)/layout.tsx"]
  Root --> Owner["(owner)/layout.tsx<br/>Sidebar+TopBar+ActiveTabProvider"]
  Root --> Admin["(admin)/layout.tsx<br/>Sidebar+TopBar+Breadcrumb+ActiveTabProvider"]
  Auth --> Login["/login"]
  Auth --> Register["/register"]
  Owner --> ODash["/owner/dashboard"]
  Owner --> OEtc["/owner/{transaksi,produk,kasir,keuangan,laporan,…}"]
  Admin --> AIdx["/admin → redirect /admin/dashboard"]
  Admin --> ADash["/admin/dashboard"]
  Admin --> AEtc["/admin/{users,subscriptions,payments,paket,…}"]
```

- **Proteksi role/sesi** dilakukan di **layout & page** (bukan di `proxy.ts`): layout owner/admin memanggil `getSessionUser()`/`requireRolePage()` dan `redirect()` jika role tak cocok. Contoh: `(owner)/layout.tsx` redirect ke `/login` (tak ada sesi) atau `/admin` (role salah).
- **Root layout** (`app/layout.tsx`): memuat font Geist, metadata SEO (untuk landing), dan membungkus seluruh app dengan `StoreProvider` (Redux).
- **`proxy.ts`** menambahkan **security headers** ke semua response (matcher semua route kecuali aset statis/favicon); gating role tetap di server components, bukan di edge (lihat §13).

---

## 7. Model Render & Alur Data

### 7.1 Baca (read)

1. **Page (Server Component)** meng-`await searchParams`, membangun objek `filter`.
2. Memanggil **view model** `getXScreen(filter)` (`api/views.ts`) yang menyusun querystring → `serverApiGet`.
3. Hasil diteruskan sebagai **props** ke Client Component (tabel/daftar).
4. Client Component menampilkan; perubahan filter/tab **ditulis ke URL** → page re-render di server dengan filter baru.

### 7.2 Tulis (mutasi)

1. Client memanggil **Server Action** (`actions.ts`).
2. Action memanggil `serverApiSend` (POST/PUT/DELETE) ke BFF/backend.
3. Action memanggil `revalidatePath(...)` (atau client memanggil `router.refresh()`) → Server Component memuat ulang data terbaru.

```mermaid
sequenceDiagram
  participant U as User
  participant P as Page (RSC)
  participant V as views.ts (BFF)
  participant API as /api/* atau Spring Boot
  participant C as Client Component
  participant A as Server Action

  Note over U,API: Baca
  U->>P: buka /admin/users?status=active&page=0
  P->>V: getUsersListView(filter)
  V->>API: serverApiGet(/admin/owners?...)
  API-->>V: ApiResponse<PageResponse<Owner>>
  V-->>P: UsersListView
  P-->>C: props (page, filter, stats)

  Note over U,A: Tulis
  U->>C: klik "Suspend"
  C->>A: setOwnerStatusAction(owner)
  A->>API: serverApiSend(PUT /admin/owners/{id})
  API-->>A: ApiResponse<Owner>
  A->>A: revalidatePath('/admin/users')
  A-->>P: re-render dengan data terbaru
```

---

## 8. Manajemen State

Prinsip: **URL-first untuk state yang memengaruhi data**, `useState` untuk UI ephemeral, context kecil untuk lintas-komponen. Redux tersedia sebagai infra global siap-pakai (lihat §8.3).

| Jenis state                        | Mekanisme                                                                                                                  | Contoh                                                                                |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Filter / pencarian / paginasi list | `searchParams` (URL) + SSR re-fetch; client push via `router.push` (search di-debounce 350ms)                              | daftar users/subscriptions/payments                                                   |
| Tab aktif                          | `useUrlTab` (`shared/hooks/use-url-tab.ts`) → `?tab=`, instan via `history.replaceState` (tanpa refetch)                   | dashboard tabs, detail subscription                                                   |
| Tab → breadcrumb                   | `ActiveTabProvider` (`shared/contexts/active-tab-context.tsx`); topbar baca tab aktif → segmen breadcrumb yang bisa diklik | "Admin › Dashboard SaaS › Overview"                                                   |
| UI ephemeral                       | `useState` lokal                                                                                                           | modal terbuka, menu aksi baris                                                        |
| Data layar                         | props dari Server Component (bukan store)                                                                                  | semua daftar/detail                                                                   |
| Global app                         | **Redux** (infra siap-pakai)                                                                                               | belum ada state global aktif; UI global saat ini via Context (sidebar/breadcrumb/tab) |

> **Catatan khusus.** Pada view yang punya **tab + filter sekaligus** (owner laporan & keuangan), `setParams` membaca `window.location.search` (bukan `useSearchParams`) saat membangun URL agar `?tab=` yang ditulis via `replaceState` tidak hilang ketika filter berubah.

### 8.3 Redux — infra global siap-pakai

`src/store/` ter-wire penuh (`StoreProvider` di root layout, hook terketik `use-redux.ts`, `app` slice). Ini **keputusan desain**: store global disiapkan agar siap dipakai saat muncul kebutuhan state lintas-route yang nyata. Saat ini belum ada state demikian — seluruh state global UI (sidebar, breadcrumb, tab aktif) cukup ditangani Context yang lebih ringan, dan data domain via SSR. Jadi Redux sengaja dibiarkan "kosong" sampai ada kasus yang benar-benar menguntungkan darinya; jangan memindah state layar ke Redux tanpa alasan kuat.

---

## 9. Lapisan API / BFF

### 9.1 Klien server (`server/server-client.ts`)

- `serverApiFetch(path, opts)` — resolve base URL + header auth, `cache: "no-store"`.
- `serverApiGet<T>(path)` — kembalikan `data` (atau `null` bila gagal). Untuk komposisi di RSC.
- `serverApiSend<T>(path, method, body)` — kembalikan **envelope penuh** agar bisa cek `success`/`message`. Untuk Server Action.

### 9.2 Envelope (`shared/api/response.ts`)

- `ApiResponse<T>` = `{ success, message, data, errors, timestamp, path, status }`.
- `PageResponse<T>` = `{ content, metadata }` (paginasi). Helper `pageOf(...)` + helper status (`apiSuccess`, `apiCreated`, `apiBadRequest`, `apiConflict`, dll).
- Sub-resource konvensi: `/stats` (ringkasan objek), `/options` (daftar penuh untuk dropdown).

### 9.3 Mock backend

Route `/api/*` memakai `service.ts` + `_mock/` per domain. Untuk owner-reporting, `server/_mock/derive.ts` **menurunkan** agregat dari store in-memory (akan diganti fetch ke backend). Tipe kontrak yang dipakai lapisan permanen tinggal di `types.ts` tiap fitur (bukan di `service.ts`), sehingga mock bersih-hapus saat migrasi (§14.1). Detail bentuk tiap endpoint: lihat [`API_CONTRACT.md`](./API_CONTRACT.md).

### 9.4 Penamaan endpoint (resource-oriented + RBAC)

- **Operasional** (DB Owner): endpoint **flat per-resource** — `/api/products`, `/api/outlets`, `/api/transactions`, … (tanpa prefix `/owner`). Dipakai owner (web) **&** kasir (mobile); akses dibatasi **permission + role**, data **di-scope dari JWT** (owner → datanya, kasir → outlet-nya).
- **Platform** (DB `master`): tetap namespace **`/api/admin/*`** (`/admin/owners`, `/admin/subscriptions`, …) — hanya `super_admin`.
- **Route halaman tetap berbasis role** (grup `(owner)`/`(admin)` → URL `/owner/*`, `/admin/*`) — itu UX/navigasi, **bukan** API. Yang resource-oriented hanya lapisan **data/endpoint**.
- Skema multi-tenant & RBAC: [`DB-SCHEMA.md`](./DB-SCHEMA.md); aturan kontrak: [`API_CONTRACT.md`](./API_CONTRACT.md) #1 & #9.

---

## 10. Autentikasi & Otorisasi

- **Sesi:** cookie **httpOnly** berisi session id (`SESSION_COOKIE_NAME`). JWT **tidak pernah** terekspos ke JavaScript browser.
- **Login/logout/register:** lewat **Server Action** (`features/auth/actions.ts`), bukan endpoint REST terpisah — set/clear cookie. `GET /auth/me` mengembalikan `PublicUser` dari sesi.
- **Guard** (`features/auth/api/guard.ts`):
  - `requireRole(req, role)` → untuk **API route**: balikan `Response` 401/403 bila gagal.
  - `requireRolePage(role)` → untuk **Server Component/page**: `redirect('/login')` bila gagal.

```mermaid
sequenceDiagram
  participant U as User
  participant L as login/page (Server Action)
  participant Auth as features/auth
  participant Page as (owner)/layout
  U->>L: submit kredensial
  L->>Auth: loginAction(input)
  Auth->>Auth: verifyCredentials + setSession (cookie httpOnly)
  Auth-->>U: { role } → redirect sesuai role
  U->>Page: akses /owner/*
  Page->>Auth: requireRolePage('OWNER')
  Auth-->>Page: user valid → render (atau redirect /login)
```

**Matriks role × area:**

| Area                             | Role diizinkan                   | Penjaga                                            |
| -------------------------------- | -------------------------------- | -------------------------------------------------- |
| `(auth)` + `/`                   | publik                           | —                                                  |
| `(owner)/*` (halaman)            | `owner`                          | `requireRolePage('OWNER')` + layout redirect       |
| `(admin)/*` (halaman)            | `super_admin`                    | `requireRolePage('SUPER_ADMIN')` + layout redirect |
| `/api/*` (operasional, resource) | `owner` (web) · `kasir` (mobile) | RBAC: `requireRole`/permission + scope JWT         |
| `/api/admin/*` (platform)        | `super_admin`                    | `requireRole(req,'SUPER_ADMIN')`                   |

> **Halaman vs API:** route **halaman** tetap berbasis role (grup `(owner)`/`(admin)`); **endpoint API**
> resource-oriented + RBAC — operasional `/api/*` di-scope tenant dari JWT, platform `/api/admin/*`.

**Rencana backend asli:** cookie hanya menyimpan session id; server-client me-resolve JWT dari session store lalu mengirim `Authorization: Bearer` (lihat TODO di `server-client.ts`). JWT tak disimpan di cookie. Backend **multi-tenant** (DB `master` + DB per-owner) dengan **identitas/login terpusat** (`master.accounts`) & **RBAC** — JWT membawa `role` + tenant; backend me-route ke DB tenant + cek permission per endpoint. Detail: [`DB-SCHEMA.md`](./DB-SCHEMA.md) §1.1 & §3.8.

---

## 11. Sistem UI / Desain

- **Token brand** di `shared/lib/theme.ts` (mis. `BRAND`, `BRAND_DARK`, `BRAND_LIGHT`, `ERR`, `WARN`, `INFO`) — dipakai inline-style + Tailwind.
- **Komponen bersama** (`shared/ui/`):
  - `SearchableSelect` — pengganti `<select>`, kotak cari otomatis bila opsi > 6; di RHF dipakai via `Controller`.
  - `Pagination` — kontrol halaman (1-based), terhubung ke `setParams({ page })`.
  - `CurrencyInput` — input rupiah.
- **Chart:** recharts (area/bar/pie) di dashboard & laporan.
- **Ikon:** lucide-react.
- **Konvensi tampilan:** avatar/inisial, warna, dan string terformat **diturunkan di FE** (sesuai kontrak), bukan dari backend. Helper format di `shared/lib/format.ts`.

---

## 12. Konsep Lintas-Cabang

- **Bahasa:** UI & dokumen Bahasa Indonesia; istilah teknis tetap Inggris.
- **Format:** uang `number` rupiah penuh; tanggal ISO-8601; helper terpusat di `shared/lib/format.ts`.
- **Penanganan error:** semua respons memakai envelope; `serverApiGet` mengembalikan `null` bila gagal (RSC menampilkan empty state / `notFound()`), `serverApiSend` mengembalikan envelope (action cek `success`/`errors`).
- **Penamaan DTO:** setiap respons bernama (`Owner`, `Subscription`, `*Stats`, `*Option`, `*Detail`) — selaras Spring Boot (tanpa tipe anonim).

---

## 13. Atribut Non-Fungsional

- **Keamanan:**
  - Cookie httpOnly; JWT tak pernah ke browser; modul BFF ditandai `server-only`.
  - Otorisasi berlapis: guard page + guard API route.
  - Tidak ada pemanggilan backend dari client (selalu same-origin via BFF).
  - **Security headers app-wide** via `proxy.ts`: `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-DNS-Prefetch-Control: off`, `Permissions-Policy` (camera/microphone/geolocation dimatikan), dan `Strict-Transport-Security` (aktif di produksi HTTPS).
- **Performa:**
  - SSR + komposisi paralel (`Promise.all`) di view model — seluruh sub-fetch satu render di-kick-off bersamaan (dashboard, produk, member, detail owner admin).
  - **Auth sekali per request:** `getSessionUser()` dibungkus React `cache()` → dipanggil di layout + page (`requireRolePage`) + tiap route data (`requireRole`), tapi resolve sekali per render. Di mode mock ia baca cookie + lookup lokal (`findById`) **tanpa** self-fetch `/api/auth/me`, menghapus round-trip auth berulang/bersarang yang mahal di serverless (Vercel).
  - **Prefetch murah:** `loading.tsx` level group (`(owner)/`, `(admin)/`) jadi Suspense boundary → prefetch link sidebar hanya menarik shell statis (instan); data berat di-stream saat navigasi nyata.
  - `cache: "no-store"` (data selalu segar; cocok data transaksional). Tab pakai `replaceState` agar tak memicu refetch.
- **SEO:** metadata landing di root layout.
- **Aksesibilitas:** tombol/`aria-label` pada kontrol ikon (mis. menu aksi, hamburger).

---

## 14. Jalur Migrasi Mock → Backend

Kontrak dijaga 1:1, jadi migrasi minim perubahan kode layar:

```
SEKARANG (mock):
  RSC → views.ts → serverApiGet('/api/...') → route handler /api/* → service.ts + _mock
                                                       (API_BASE_URL kosong → self-host)

NANTI (backend asli):
  RSC → views.ts → serverApiGet('/api/...') → API_BASE_URL/<path tanpa /api> → Spring Boot → DB
                                              (Authorization: Bearer <SESSION ID>; BE resolve session→JWT)
```

Seluruh seam sudah **dual-mode** (bercabang pada `API_BASE_URL`) — termasuk **auth**. Mengisi env adalah saklarnya; tak ada kode auth yang perlu ditulis lagi, hanya menghapus mock saat sudah stabil.

Langkah:

1. **Isi `API_BASE_URL`** di env → `server-client` proxy ke Spring Boot, dan **otomatis**: (a) data lewat HTTP ke BE; (b) prefix `/api` di-strip (BE pakai path kontrak tanpa `/api`); (c) `loginAction`/`registerAction`/`logoutAction` beralih ke `/auth/*`; (d) `getSessionUser` beralih ke `/auth/me`; (e) session id diteruskan sebagai `Authorization: Bearer`.
2. **Implementasikan endpoint backend persis** `API_CONTRACT.md` — khususnya auth (model **Opsi B**): `POST /auth/login` & `POST /auth/register` (web) balas `WebSession { sessionId, role, expiresIn }` (**bukan** JWT); `POST /auth/logout` invalidasi sesi; `GET /auth/me` balas `PublicUser`. BE memegang mapping session→JWT (Redis) & menangani refresh internal; **JWT tak pernah ke web/BFF**. `platform:"web"` ditolak (403) untuk role non-web.
3. **Hapus lapisan mock** (checklist §14.1). Karena auth kini dual-mode, satu-satunya sentuhan kode adalah membuang **cabang mock** yang meng-import mock: di `actions.ts` (`verifyCredentials`/`findByEmail`/`createOwnerUser`) dan fast-path `getSessionUser()` di `session.ts` (`import('@/features/auth/api/users')`). Cabang BE-nya tetap.

> **Kontrak auth BE (disepakati — Opsi B):** `/auth/register` **auto-login** (balas `WebSession`); `POST /auth/logout` **tersedia** (invalidasi sesi server-side). Uji fungsional ujung-ke-ujung tetap dilakukan saat Spring Boot live.
>
> **Mengisi `API_BASE_URL`:** BFF otomatis strip prefix `/api`, lalu menempel path kontrak ke base. Bila BE memakai context-path, **sertakan di env** — mis. `API_BASE_URL=https://be.kasirmu.id/api/v1` (bukan sekadar host). Itu satu-satunya yang perlu diperhatikan saat setup.
>
> **Tak perlu sentuh kode untuk pindah ke BE.** Cabang mock auth di `actions.ts` & `session.ts` ter-_gate_ `API_BASE_URL`: begitu env diisi, cabang BE yang jalan dan cabang mock jadi dead-code tak berbahaya. Penghapusannya (§14.1) **opsional** — cleanup bundle/route, bukan syarat fungsional.

> **Kenapa nyaris zero-impact?** Seluruh code produksi (RSC `views.ts`, `actions.ts`, komponen, `guard.ts`) hanya menyentuh `serverApiGet/Send`; tak ada yang meng-import `service.ts`/`_mock`/`_ids` langsung selain **cabang mock auth** yang sengaja gated `API_BASE_URL` (di `actions.ts` & `session.ts`). Maka route + service + mock = satu klaster tertutup yang aman dihapus; hanya cabang mock auth itu yang ikut dibuang manual (langkah 3).

### 14.1 Checklist hapus saat backend ready

Tipe kontrak sudah dipisah dari `service.ts` ke `types.ts` tiap fitur, jadi lapisan mock **bersih-hapus** tanpa menyentuh lapisan permanen:

| Hapus                                                                      | Keterangan                                                                                                                                                                                                                      |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/api/**`                                                           | ~90 route handler mock (termasuk `/api/auth/me`, `/api/public/paket`)                                                                                                                                                           |
| `src/features/*/api/_mock/**`                                              | folder data seed tiap fitur                                                                                                                                                                                                     |
| `src/features/*/api/service.ts` (+ `kasir-service.ts`, `shift-service.ts`) | file logika mock                                                                                                                                                                                                                |
| `src/features/admin/shared/_ids.ts` · `src/features/owner/shared/_ids.ts`  | UUID kanonik mock (hanya dipakai `_mock`)                                                                                                                                                                                       |
| `src/server/_mock/derive.ts`                                               | agregasi laporan/dashboard owner                                                                                                                                                                                                |
| `src/server/public/paket.ts`                                               | helper public-paket mock (kini hanya dipakai route `/api/public/paket`)                                                                                                                                                         |
| `src/features/owner/laporan/api/_mock/laporan.ts`                          | seed seri omzet laporan                                                                                                                                                                                                         |
| `src/features/auth/api/users.ts`                                           | **setelah** cabang mock auth dibuang (langkah 3): di `actions.ts` (`verifyCredentials`/`findByEmail`/`createOwnerUser`) dan fast-path `getSessionUser()` di `session.ts`                                                        |
| Field `allowMockFallback` + fallback `"mock-card-token"`                   | seam tokenisasi kartu: field di `langganan/types.ts` (`MidtransClientInfo`) + cabang fallback di `langganan/lib/midtrans-client.ts` (`getCardToken`). BE tak mengirim field ini → fallback otomatis mati; penghapusan = cleanup |
| `src/app/mock-gateway/**` + route callback `subscription/*/callback`       | halaman consent pembayaran palsu (jalur legacy Snap)                                                                                                                                                                            |
| Dev-dep `@kasirmu/mock`                                                    | sumber **data** mock bersama (web+mobile); `_mock/**` web me-`re-export` darinya. Tak lagi diimpor app saat `API_BASE_URL` terisi                                                                                               |

**Tetap (lapisan permanen):** `server/server-client.ts`, seluruh `features/*/api/views.ts` & `actions.ts`, `features/*/types.ts`, `shared/api/response.ts`, dan **auth** `session.ts`/`guard.ts`/`constants.ts`. Catatan: `guard.ts` bebas-mock (validasi via `getSessionUser`); `actions.ts` & `session.ts` permanen **kecuali cabang mock** auth yang dibuang saat migrasi (langkah 3) — cabang BE-nya (Opsi B) memakai `/auth/login|register|logout|me` + Bearer session id.

> **Mobile:** checklist hapus mock setara ada di [`SDD-MOBILE.md`](./SDD-MOBILE.md) §14.1 (lapisan `api/*.mock.ts` + seed SQLite). Data mock bersama keduanya = [`@kasirmu/mock`](../packages/mock).

---

## 15. Build, Kualitas & Operasional

| Skрипт              | Perintah                    | Kegunaan           |
| ------------------- | --------------------------- | ------------------ |
| `dev`               | `next dev`                  | Pengembangan lokal |
| `build` / `start`   | `next build` / `next start` | Produksi           |
| `typecheck`         | `tsc --noEmit`              | Cek tipe           |
| `lint` / `lint:fix` | `eslint`                    | Lint               |
| `format`            | `prettier --write .`        | Format             |

- **Verifikasi perubahan kode:** gunakan `tsc --noEmit` + `eslint` (**bukan** `next build`, agar dev server developer tak terganggu). Catatan: error sisa di `.next/types/*` setelah hapus route hilang saat dev/build recompile.
- **Env:** lihat `.env.example` — `NEXT_PUBLIC_APP_URL` (publik) & `API_BASE_URL` (server-only).

---

## 16. Lampiran

### 16.1 Indeks domain → kontrak

Detail request/response tiap domain ada di [`API_CONTRACT.md`](./API_CONTRACT.md):

- **Auth & Publik** — `/auth/me`, `/public/paket`
- **Admin** — Dashboard, Owner, Subscription, Pending Action, Payments/Invoice, Paket & Pricing
- **Owner** — Dashboard, Produk & Stok, Transaksi, Kasir & Shift, Member, Outlet, Piutang/Debtor, Keuangan, Pengaturan, Promo, Langganan, Laporan

### 16.2 Glosarium singkat

- **RSC** — React Server Component.
- **View model** — bentuk data per-layar (`api/views.ts`).
- **Envelope** — `ApiResponse<T>`.
- **`/stats`** — sub-resource ringkasan; **`/options`** — daftar penuh untuk dropdown.
- **`useUrlTab`** — hook tab tersinkron URL (`?tab=`).

---

_Dokumen ini deskripsi desain tingkat sistem; untuk kontrak data lihat `API_CONTRACT.md`, untuk konvensi mendetail lihat kode di path yang dirujuk._
