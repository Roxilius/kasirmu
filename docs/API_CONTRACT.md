# API Contract — KasirMu

> Next.js = **frontend + BFF** di depan backend **Spring Boot**. Dokumen ini **kontrak** yang
> diimplementasikan backend 1:1. Route `/api/*` Next.js = implementasi mock sementara dari kontrak ini.
> Backend **multi-tenant** (DB `master` + DB per-owner); endpoint **resource-oriented + RBAC**
> (Aturan #1). Skema DB: [`DB-SCHEMA.md`](./DB-SCHEMA.md).

```
Browser ──(same-origin, cookie httpOnly)──▶ Next.js (BFF) ──(API_BASE_URL + Bearer JWT)──▶ Spring Boot ──▶ DB
```

## Aturan

1. **Resource-oriented + RBAC.** URL = **nama resource** (noun jamak, lowercase), **bukan** prefix role.
   - **Operasional** (DB Owner): `/products`, `/outlets`, `/transactions`, `/members`, `/shifts`, … —
     dipakai bersama **owner & kasir**; akses dibatasi **permission + role**, data **di-scope dari JWT**
     (owner → datanya, kasir → outlet-nya).
   - **Platform/admin** (DB `master`): `/admin/owners`, `/admin/subscriptions`, `/admin/payments`,
     `/admin/paket`, … — tetap namespace `admin` (bounded-context SaaS, hanya `super_admin`).
   - Contoh: `/products`, `/products/{id}`, `/admin/owners`, `/admin/owners/{id}`.
2. **Verb & status:** `GET` 200 · `POST` 201 · `PUT/PATCH` 200 · `DELETE` 200 · error `400/401/403/404/409/500`.
3. **Format tiap entri di bawah:**
   - **Request** — menyebut `Query` (param GET) dan/atau `Body` (JSON untuk `POST`/`PUT`). Bila tak ada keduanya, request hanya butuh path + cookie sesi.
   - **Response** — status sukses + tipe `data`. Blok `json` menampilkan **isi `data` saja** (sudah di dalam `ApiResponse`).
4. **Semua respons dibungkus `ApiResponse<T>`:**
   ```json
   {
     "success": true,
     "message": "Operation successful",
     "data": null,
     "errors": null,
     "timestamp": "2026-05-31T09:42:58.431Z",
     "path": "/admin/owners/123",
     "status": 200
   }
   ```
   Pada error: `success=false`, `data=null`, `errors` berisi detail (mis. `{ "email": "Wajib diisi" }`).
5. **List = `ApiResponse<PageResponse<T>>`** dengan query `?page=0&size=20&sort=field,desc&<filter>=...&q=...`. Bentuk `PageResponse<T>`:
   ```json
   {
     "content": [],
     "metadata": {
       "page": 0,
       "size": 20,
       "totalElements": 137,
       "totalPages": 7,
       "first": true,
       "last": false,
       "empty": false
     }
   }
   ```
   Di bawah, list cukup ditulis `PageResponse<T>` + contoh satu item `content[]`. Statistik ringkas = sub-resource `/stats` (objek, bukan list).
6. **Format field (wajib):**
   - Tanggal = ISO-8601 `"YYYY-MM-DD"`. Tanggal+waktu = ISO-8601 `"YYYY-MM-DDTHH:mm:ssZ"`. Bulan/periode tagihan = `"YYYY-MM"`. Rentang periode = pasangan field `*Start`/`*End` ISO.
   - Uang = `number` (rupiah penuh, mis. `99000`). Boolean = `true`/`false`. `id` = UUID string. Field opsional kosong = `null`.
   - **Enum** = string kode lowercase. Nilai sah tiap enum ditulis sebagai catatan **di bawah** blok JSON (blok JSON sendiri dijaga valid — tanpa komentar inline).
7. **Backend TIDAK mengirim field turunan tampilan** (diturunkan di FE/BFF): inisial/avatar (dari `name`), label umur relatif (dari timestamp), string mata uang/tanggal terformat. Bila contoh memuatnya, ditandai di catatan.
8. **Agregasi per-layar di BFF Next.js** — backend cukup resource granular; Next yang menggabung jadi _view model_ (dicatat sebagai **View model BFF** di akhir tiap domain).
9. **Auth & RBAC:** JWT cookie httpOnly (web) / Bearer (mobile); Next/BFF meneruskan `Authorization: Bearer <jwt>`. JWT membawa `role` + (operasional) `ownerId`/`tenantDb` + `permissions`. Backend: (a) **route ke DB** sesuai `tenantDb` (per-tenant) atau `master` (admin); (b) cek **permission endpoint** sesuai role/permission → `403` bila kurang; (c) **field sensitif** difilter per permission (mis. `hargaBeli` butuh `cost_price:view`). Login/logout/register lewat Server Action (web) / `/auth/*` (mobile). Detail RBAC & skema: [`DB-SCHEMA.md`](./DB-SCHEMA.md) §3.8.
10. **Semua response = DTO bernama** (tak ada tipe anonim). Shape ringkas pun bernama: `*Stats`, `*Option`, `*Detail`, `*Bundle`. Tulisan `T = { ... }` = definisi field DTO `T`.
11. **Soft-delete (global).** Untuk resource master/operasional yang bisa dihapus (produk, kategori, satuan, member, tipe member, outlet, kasir, promo, expense, other-income; admin: owner, paket), **`DELETE` = soft-delete**: backend men-set `deleted_at = now()` (lihat [`DB-SCHEMA.md`](./DB-SCHEMA.md) §2), **bukan** menghapus baris — agar laporan/struk & snapshot historis tetap utuh. Konsekuensi kontrak:
    - **`GET` list/detail TIDAK pernah mengembalikan baris ter-soft-delete** (backend otomatis menyaring `deleted_at IS NULL`). Maka **DTO & payload tetap tanpa field `deleted_at`** — FE/mobile tak perlu tahu soal kolom ini; sinkronisasi mobile membersihkan cache via `deletedIds` (lihat domain Sync).
    - **`DELETE` mengembalikan `200` `ApiResponse<null>`** seperti biasa; idempoten (menghapus baris yang sudah terhapus tetap `200`/`404` konsisten per resource). Guard bisnis (mis. member berhutang, tipe/kategori masih dipakai) tetap berlaku → `409`.
    - Tabel **append-only** (transaksi, shift, invoice, payment, subscription) **tidak** soft-delete — pembatalan lewat `status`.

---

# Domain: Auth & Sesi

Login / logout / register dijalankan lewat **Server Action** Next.js (bukan endpoint BFF terpisah): verifikasi kredensial ke backend lalu set/clear cookie sesi httpOnly. Backend cukup menyediakan verifikasi kredensial, pembuatan akun owner, dan profil sesi.

> **Model sesi berbeda per platform.**
>
> - **Web (Opsi B — opaque session):** BE membuat sesi server-side dan membalas **session id opaque** (`WebSession`), **bukan** JWT. BFF menyimpan session id di cookie httpOnly dan meneruskannya ke BE sebagai `Authorization: Bearer <sessionId>`. BE memegang mapping **session→JWT (Redis)** dan menyegarkan token **internal** — **JWT tidak pernah sampai ke web/BFF**. Tidak ada refresh-flow di sisi web.
> - **Mobile:** BE membalas **JWT** (`AuthSession`: access + refresh token) yang disimpan di `expo-secure-store`; mobile menyegarkan via `/auth/refresh`.

### `GET /auth/me`

Profil user dari sesi aktif.

- **Request** — cookie sesi (tanpa query/body).
- **Response `200`** — `ApiResponse<PublicUser>` · `data` (= `User` tanpa `password`):

```json
{
  "id": "09d32fe7-3c36-4e35-a18a-2dc2ad4f84a5",
  "name": "Budi Santoso",
  "email": "budi.santoso@gmail.com",
  "role": "OWNER",
  "phone": "0812-3456-7890",
  "business": "Warung Makan Barokah",
  "biz_type": "fnb",
  "city": "Jakarta Selatan",
  "createdAt": "2025-08-14T03:00:00Z"
}
```

- **Response `401`** — bila belum/tidak valid login.
- Enum: `role` = `OWNER | SUPER_ADMIN`. Field bisnis (`business`/`biz_type`/`city`) `null` untuk `super_admin`.
- Enum: `biz_type` (closed, mirror CHECK `owners.biz_type`) = `fnb | retail | minimarket | warung | kafe | restoran | laundry | jasa | toko | lainnya`. Label tampilan diturunkan FE (`@kasirmu/constants` `BUSINESS_TYPE_LABELS`).

> **Gerbang platform (ditegakkan BACKEND).** Backend `/auth/login` menerima `platform` (`web | mobile`)
> dan memvalidasi role × platform: **web** hanya `SUPER_ADMIN|OWNER`, **mobile** hanya `kasir` (kasir
> tak punya permukaan web). Bila tak cocok (mis. kasir login di web) → **`403 Forbidden`**. Penegakan
> ada di BE (bukan FE) karena FE bisa dilewati; web BFF hanya meneruskan/menampilkan pesan 403.

**Server Action (bukan endpoint REST):**

- `loginAction(LoginInput)` — `LoginInput = { email, password }` (BFF set `platform="web"` saat memanggil backend) → terima `WebSession`, set cookie session id, balikan `{ role }`. Bila backend balas `403` (mis. role `kasir`), Server Action balikan `{ ok: false, error }` untuk ditampilkan di form.
- `registerAction(RegisterInput)` — `RegisterInput = { name, email, password, phone, business, biz_type, city }` → buat owner + sesi (auto-login, balas `WebSession`) + set cookie.
- `logoutAction()` — panggil `POST /auth/logout` (invalidasi sesi server-side) + clear cookie.

**`WebSession` (respons web `/auth/login` & `/auth/register`):**

```json
{ "sessionId": "<opaque>", "role": "OWNER", "expiresIn": 604800 }
```

- `sessionId` = token sesi opaque (BFF taruh di cookie httpOnly; **bukan** JWT). `expiresIn` = **detik** (umur cookie/sesi). Enum `role` = `SUPER_ADMIN | OWNER`.

### `POST /auth/login` (REST — bentuk respons tergantung `platform`)

Verifikasi kredensial + gerbang platform. **Web** memanggil server-side via `loginAction` → balas `WebSession` (session id). **Mobile** memanggil langsung & menyimpan token di secure-store → balas `AuthSession` (JWT) seperti di bawah.

- **Request** — Body:

```json
{ "email": "kasir@kasirmu.id", "password": "******", "platform": "mobile" }
```

`phone` boleh menggantikan `email`. Enum `platform` = `web | mobile`.

- **Response `200` (mobile)** — `ApiResponse<AuthSession>` · `data`:

```json
{
  "accessToken": "<jwt>",
  "refreshToken": "<token>",
  "accessTokenExpiresIn": 300,
  "refreshTokenExpiresIn": 604800,
  "role": "KASIR",
  "kasir": {
    "id": "...",
    "name": "Rina W.",
    "email": "rina@kasirmu.id",
    "phone": "0812-0000-0000",
    "status": "active",
    "avatar": "RW",
    "avatarBg": "#1D9E75"
  },
  "permissions": {
    "canCancel": false,
    "canDiscount": true,
    "canViewShiftReport": true,
    "canViewCostPrice": false,
    "canManageMembers": false
  },
  "outletIds": ["<outletId>"]
}
```

- **Response `200` (web)** — `ApiResponse<WebSession>` (lihat blok `WebSession` di atas; session id opaque, bukan JWT).
- **Response `403`** — role × platform tak cocok (mobile hanya `kasir`; web hanya `SUPER_ADMIN|OWNER`).
- `accessTokenExpiresIn`/`refreshTokenExpiresIn` (mobile) = **detik** (TTL ditetapkan BE; default `300` = 5 mnt & `604800` = 7 hari). Klien memakai ini untuk jadwal refresh — TTL **tidak** di-hardcode di klien.
- Enum: `role` = `SUPER_ADMIN | OWNER | KASIR`. `kasir`/`permissions`/`outletIds` hanya untuk role `kasir` (mobile).

### `POST /auth/register` (web — owner baru)

Buat akun owner + sesi (**auto-login**). Dipanggil server-side via `registerAction`.

- **Request** — Body `{ name, email, password, phone, business, biz_type, city }` (BFF set `platform="web"`).
- **Response `200`** — `ApiResponse<WebSession>` (session id opaque, auto-login).
- **Response `409`** — email sudah terdaftar → `errors: { "email": "..." }` (ditampilkan per-field di form).

### `POST /auth/logout`

Invalidasi sesi server-side. **Web:** dipanggil `logoutAction` dengan `Authorization: Bearer <sessionId>` lalu BFF menghapus cookie. **Mobile:** opsional (klien cukup buang token dari secure-store).

- **Response `200`** — `ApiResponse<null>`.

### `POST /auth/refresh` (mobile saja)

Perpanjang **access token** mobile. **Web tidak memakai ini** — BE menyegarkan JWT internal di balik session id (Opsi B).

- **Request** — Body `{ "refreshToken": "<token>" }`.
- **Response `200`** — `ApiResponse<{ accessToken, refreshToken, accessTokenExpiresIn, refreshTokenExpiresIn }>` (refresh token **dirotasi**; `*ExpiresIn` dalam detik).
- **Response `401`** — refresh token invalid/kadaluarsa → klien login ulang.

> **Strategi token.**
>
> - **Web (Opsi B):** cookie httpOnly berisi **session id opaque** (umur = `expiresIn`, default 7 hari). BFF meneruskannya sebagai Bearer; BE memegang JWT (access 5 mnt / refresh 7 hari) di **Redis** ber-key session id dan menyegarkannya **internal** — tak ada refresh-flow di web. Sesi habis → BE balas `401` → BFF redirect login.
> - **Mobile:** BE menerbitkan access + refresh token (JWT) langsung; mobile simpan di `expo-secure-store` & refresh via `/auth/refresh` ([SDD-MOBILE.md](./SDD-MOBILE.md) §10.2).
> - _Catatan:_ mock web kini pakai cookie sesi sederhana (nilai = `userId`); jalur BE di-aktifkan dengan mengisi `API_BASE_URL` (lihat SDD-WEB §14).

---

# Domain: Publik (tanpa auth)

### `GET /public/paket`

Daftar paket aktif untuk halaman pricing & registrasi (subset publik dari `Paket`).

- **Request** — tanpa auth, tanpa query.
- **Response `200`** — `ApiResponse<PublicPaket[]>` · item:

```json
{
  "id": "pkg1-...",
  "tier": "starter",
  "name": "Starter",
  "tagline": "Untuk usaha yang mulai berkembang",
  "priceMonthly": 99000,
  "priceYearly": 990000,
  "trialDays": 14,
  "maxKasir": 3,
  "maxOutlet": 1,
  "maxSku": 500
}
```

- Enum: `tier` = `starter | pro | enterprise` (tak ada `free` — trial = Starter, `trialDays>0`). `maxSku/maxKasir/maxOutlet` = `-1` berarti unlimited.

---

# Domain: Dashboard (admin) — base `/admin/dashboard`

Sumber daya analitik platform (read-only, `super_admin`). Angka pada **seri MRR** dalam **juta rupiah** (mis. `46.2` = Rp 46,2 jt) khusus chart; field uang lain rupiah penuh.

### `GET /admin/dashboard/summary`

KPI + semua seri dalam 1 panggilan.

- **Request** — tanpa query.
- **Response `200`** — `ApiResponse<DashboardSummary>` · `data`:

```json
{
  "mrr": 46.2,
  "ownersActive": 376,
  "trialUsers": 84,
  "churnRate": 2.3,
  "mrrSeries": [],
  "signupSeries": [],
  "paketDistribution": [],
  "recentActivity": []
}
```

- `mrrSeries`/`signupSeries`/`paketDistribution`/`recentActivity` = array dari endpoint granular di bawah.

### `GET /admin/dashboard/mrr`

- **Response `200`** — `ApiResponse<MrrPoint[]>` · `MrrPoint`:

```json
{ "month": "Mei", "mrr": 46.2 }
```

(`mrr` dalam juta rupiah.)

### `GET /admin/dashboard/signups`

- **Response `200`** — `ApiResponse<SignupPoint[]>` · `SignupPoint`:

```json
{ "month": "Mei", "count": 28 }
```

### `GET /admin/dashboard/paket-distribution`

Jumlah owner per paket.

- **Response `200`** — `ApiResponse<PaketDistribution[]>` · `PaketDistribution`:

```json
{ "name": "Starter", "value": 218 }
```

- Warna chart diturunkan FE (tidak dikirim backend).

### `GET /admin/dashboard/recent-activity`

Aktivitas terbaru lintas-owner (feed bisa tumbuh besar → paginated).

- **Request** — Query `?page=0&size=20&sort=timestamp,desc`.
- **Response `200`** — `ApiResponse<PageResponse<RecentActivity>>` · `content[]` = `RecentActivity`:

```json
{
  "id": "act1-...",
  "ownerName": "Ahmad Wijaya",
  "action": "upgrade ke paket",
  "target": "Pro",
  "type": "upgrade",
  "timestamp": "2026-05-31T10:00:00+07:00"
}
```

- Enum: `type` = `upgrade | trial | payment | …` (FE memetakan ikon/warna). Avatar, warna, umur-relatif diturunkan FE.

---

# Domain: Owner (admin) — base `/admin/owners`

### `GET /admin/owners`

- **Request** — Query: `page`, `size`, `sort`, `status`, `paket`, `q` (cari nama/email/bisnis).
- **Response `200`** — `ApiResponse<PageResponse<Owner>>` · `content[]` = `Owner`:

```json
{
  "id": "09d32fe7-3c36-4e35-a18a-2dc2ad4f84a5",
  "name": "Budi Santoso",
  "email": "budi.santoso@gmail.com",
  "business": "Warung Makan Barokah",
  "biz_type": "fnb",
  "paket": "Starter",
  "status": "active",
  "tokos": 1,
  "joined": "2025-08-14",
  "city": "Jakarta Selatan",
  "phone": "0812-3456-7890",
  "mrr": 99000,
  "nik": "3175082108920001",
  "trialEnds": null
}
```

- Enum: `paket` = `Starter | Pro | Pro Yearly`; `status` = `active | trial | suspended | past_due`. Owner masa coba = `paket="Starter"` + `status="trial"` (tak ada paket "Free Trial"). `trialEnds` = ISO date saat `status="trial"`, selain itu `null`.

### `GET /admin/owners/stats`

- **Response `200`** — `ApiResponse<OwnerStats>`:

```json
{ "total": 376, "active": 292, "trial": 84, "suspendedOrPastDue": 11 }
```

### `GET /admin/owners/{id}`

- **Response `200`** — `ApiResponse<Owner>` (bentuk = item `GET /admin/owners`).

### `GET /admin/owners/{id}/tokos`

- **Response `200`** — `ApiResponse<PageResponse<Toko>>` · `content[]` = `Toko`:

```json
{
  "id": "bf841e27-66f6-4a91-8218-9dc11cc1b205",
  "name": "Warung Makan Barokah - Pusat",
  "address": "Jl. Cipete Raya No. 24, Jakarta Selatan",
  "kasirs": 2,
  "status": "active",
  "sales_30d": 12450000,
  "txn_30d": 384
}
```

- Enum: `status` = `active | maintenance`.

### `GET /admin/owners/{id}/subscription`

- **Response `200`** — `ApiResponse<OwnerSubscriptionBundle>` · `data`:

```json
{ "subscription": null, "billingHistory": [] }
```

- `subscription` = `Subscription | null` (lihat domain Subscription); `billingHistory` = `BillingHistoryItem[]`.

### `GET /admin/owners/{id}/subscription-history`

- **Response `200`** — `ApiResponse<PageResponse<SubscriptionHistoryItem>>` · `content[]`:

```json
{ "paket": "Starter", "period": "2026-05", "amount": 99000, "status": "paid", "date": "2026-05-05" }
```

- Enum: `status` = `paid | failed | expired | pending`.

### `GET /admin/owners/{id}/activity`

Timeline aktivitas owner (paginasi — aktivitas bisa banyak & sering).

- **Request** — Query: `page`, `size`.
- **Response `200`** — `ApiResponse<PageResponse<UserActivityItem>>` · `content[]` = `UserActivityItem`:

```json
{
  "time": "2026-05-05T19:20:00+07:00",
  "type": "payment",
  "event": "Bayar Subscription",
  "detail": "Starter — 99000 · 2026-05"
}
```

- `type` = kode aktivitas (FE memetakan ke ikon & warna).

### `POST /admin/owners`

Buat owner baru.

- **Request** — Body `OwnerUpsertInput`:

```json
{
  "name": "Budi Santoso",
  "email": "budi.santoso@gmail.com",
  "business": "Warung Makan Barokah",
  "biz_type": "fnb",
  "city": "Jakarta Selatan",
  "phone": "0812-3456-7890",
  "paket": "Starter",
  "status": "trial",
  "nik": "3175082108920001",
  "trialEnds": "2026-06-14"
}
```

`nik`/`trialEnds` opsional. Avatar/joined/mrr dihitung server.

- **Response `201`** — `ApiResponse<Owner>`.

### `PUT /admin/owners/{id}`

- **Request** — Body sama seperti `POST` (full replace).
- **Response `200`** — `ApiResponse<Owner>`.

### `DELETE /admin/owners/{id}`

- **Response `200`** — `ApiResponse<null>` (soft-delete: set `deleted_at=now()` per Aturan #11; owner tak lagi muncul di list). Catatan: pembekuan POS non-bayar memakai `status="suspended"` (state berbeda, bukan delete).

### `POST /admin/owners/{id}/reset-password`

- **Request** — tanpa body.
- **Response `200`** — `ApiResponse<{ tempPassword: string }>`:

```json
{ "tempPassword": "Xy7-Kp2-Qm9" }
```

**View model BFF** `OwnerDetailView` = `{ owner, tokos, subscription, billingHistory, subscriptionHistory, activity }`.

---

# Domain: Subscription (admin) — base `/admin/subscriptions`

### `GET /admin/subscriptions`

- **Request** — Query: `page`, `size`, `sort`, `status`, `paket`, `cycle`, `q` (cari owner/bisnis/subNo).
- **Response `200`** — `ApiResponse<PageResponse<Subscription>>` · `content[]` = `Subscription`:

```json
{
  "id": "a1f0c3d2-0000-4000-8000-000000000001",
  "subNo": "SUB-2026-0001",
  "ownerId": "09d32fe7-3c36-4e35-a18a-2dc2ad4f84a5",
  "ownerName": "Budi Santoso",
  "ownerEmail": "budi.santoso@gmail.com",
  "business": "Warung Makan Barokah",
  "paket": "Starter",
  "status": "active",
  "startDate": "2025-08-14",
  "currentPeriodStart": "2026-05-05",
  "currentPeriodEnd": "2026-06-04",
  "nextBilling": "2026-06-05",
  "mrr": 99000,
  "cycle": "monthly",
  "autoRenew": true,
  "paymentMethod": "Auto-debit BCA",
  "totalPaid": 495000,
  "monthsActive": 9,
  "trialEnds": null,
  "cancelledDate": null,
  "cancelReason": null,
  "yearlyDiscount": false,
  "pastDueAmount": null
}
```

- Enum: `status` = `active | trial | past_due | cancelled`; `cycle` = `monthly | yearly | trial`.

### `GET /admin/subscriptions/stats`

- **Response `200`** — `ApiResponse<SubscriptionStats>`:

```json
{ "active": 292, "trial": 84, "pastDue": 3, "cancelled": 8, "mrrTotal": 46200000 }
```

### `GET /admin/subscriptions/{id}`

- **Response `200`** — `ApiResponse<Subscription>` (bentuk = item list).

### `GET /admin/subscriptions/{id}/billing-history`

- **Response `200`** — `ApiResponse<PageResponse<BillingHistoryItem>>` · `content[]`:

```json
{
  "invoiceId": "39a06364-831d-4e05-b2d3-4c54b7323dae",
  "invoiceNo": "INV-2026-0584",
  "period": "2026-05",
  "amount": 99000,
  "status": "paid",
  "date": "2026-05-05",
  "method": "BCA Auto-debit",
  "failReason": null
}
```

- `invoiceId` → `invoices.id` (FK; `null` bila cycle gagal/expired tanpa invoice). `invoiceNo` = denormalized utk tampilan.
- Enum: `status` = `paid | failed | expired`.

### `GET /admin/subscriptions/{id}/change-log`

- **Response `200`** — `ApiResponse<PageResponse<ChangeLogItem>>` · `content[]`:

```json
{
  "event": "Payment method diubah",
  "detail": "BCA Manual → BCA Auto-debit",
  "date": "2025-09-15T14:00:00+07:00",
  "actor": "Budi Santoso (owner)"
}
```

### `GET /admin/subscriptions/{id}/pending-actions`

- **Response `200`** — `ApiResponse<PageResponse<PendingAction>>` (item = `PendingAction`, lihat di bawah).

### `GET /admin/pending-actions`

Antrian aksi yang butuh review admin (base `/admin/pending-actions`).

- **Request** — Query: `page`, `size`, `type`, `priority`.
- **Response `200`** — `ApiResponse<PageResponse<PendingAction>>` · `content[]` = `PendingAction`:

```json
{
  "id": "pa1-...",
  "actionNo": "PA-2026-0041",
  "type": "failed_payment",
  "subId": "a1f0-...",
  "subNo": "SUB-2026-0008",
  "ownerId": "...",
  "ownerName": "Maya Putri",
  "business": "Maya Boutique",
  "paket": "Starter",
  "reason": "Auto-charge gagal 3x",
  "requestedAt": "2026-05-04T02:00:00+07:00",
  "priority": "high",
  "amount": 99000,
  "attempts": 3,
  "targetPaket": null,
  "currentPaket": null,
  "proofUrl": null,
  "paidDate": null,
  "disputeId": null
}
```

- Enum: `type` = `failed_payment | manual_upgrade | refund_request | downgrade_request | dispute`; `priority` = `high | medium | low`.

### `GET /admin/pending-actions/stats`

- **Response `200`** — `ApiResponse<PendingActionStats>`:

```json
{ "total": 6, "highPriority": 3, "avgAgeDays": 1.5, "outstandingAmount": 594000 }
```

**View model BFF** `SubscriptionDetailView` = `{ subscription, billing, changes, pendingActions }`. Layar list: `SubscriptionsListView = { page, subStats, pendingTotal }`; queue: `PendingQueueView = { actions, counts, total, pendingStats, subsTotal }` (filter `type`/`sort` via URL; jumlah per-tipe dari data penuh).

---

# Domain: Payments / Invoice (admin) — base `/admin/payments`, `/admin/invoices`

### `GET /admin/payments`

- **Request** — Query: `page`, `size`, `sort`, `status`, `method`, `q` (cari payNo/invoiceNo/owner & bisnis).
- **Response `200`** — `ApiResponse<PageResponse<PaymentTransaction>>` · `content[]` = `PaymentTransaction`:

```json
{
  "id": "pay1-...",
  "payNo": "PAY-2026-0588",
  "invoiceId": "inv1-...",
  "invoiceNo": "INV-2026-0598",
  "subId": "a1f0-...",
  "ownerId": "...",
  "ownerName": "Maya Putri",
  "business": "Maya Boutique",
  "paket": "Starter",
  "amount": 99000,
  "status": "failed",
  "method": "card",
  "methodLabel": "Visa ****8893",
  "createdAt": "2026-05-01T02:00:00+07:00",
  "settledAt": null,
  "failureReason": "insufficient_funds",
  "failureMessage": "Insufficient funds",
  "attempts": 3,
  "cycle": "monthly",
  "refundedAmount": null
}
```

- Enum: `status` = `succeeded | failed | refunded | pending | partially_refunded`; `method` = `auto_debit | card | bank_transfer | qris | ewallet`; `failureReason` = `insufficient_funds | card_declined | card_expired | bank_error | fraud_suspected | user_cancelled`.

### `GET /admin/payments/stats`

- **Response `200`** — `ApiResponse<PaymentStats>`:

```json
{
  "totalTx": 1303,
  "succeededCount": 1280,
  "failedCount": 23,
  "refundedCount": 11,
  "pendingCount": 0,
  "netRevenue": 46200000,
  "failedAmount": 2277000,
  "refundedAmount": 1089000
}
```

### `GET /admin/payments/failed`

Antrian pembayaran gagal.

- **Request** — Query: `page`, `size` (filter alasan disusun di BFF).
- **Response `200`** — `ApiResponse<PageResponse<PaymentTransaction>>` (item berstatus `failed`).

### `POST /admin/payments/{id}/retry`

Coba ulang charge pembayaran gagal.

- **Request** — tanpa body.
- **Response `200`** — `ApiResponse<PaymentTransaction>` (status terbaru).

### `GET /admin/invoices`

- **Request** — Query `?page=0&size=20&sort=issuedAt,desc&status=...&ownerId=...&q=...` (filter & pencarian opsional; `q` cocokkan `invoiceNo`).
- **Response `200`** — `ApiResponse<PageResponse<Invoice>>` · `content[]` = `Invoice`.
- Enum: `status` = `paid | unpaid | overdue | refunded | partially_refunded`.

### `GET /admin/invoices/{id}`

- **Response `200`** — `ApiResponse<Invoice>`:

```json
{
  "id": "inv1-...",
  "invoiceNo": "INV-2026-0598",
  "ownerId": "6b6f0ece-...",
  "subId": "a1f0-...",
  "subNo": "SUB-2026-0008",
  "ownerName": "Maya Putri",
  "ownerEmail": "maya.p@gmail.com",
  "business": "Maya Boutique",
  "paket": "Starter",
  "amount": 90000,
  "tax": 9000,
  "total": 99000,
  "period": "2026-05",
  "issuedAt": "2026-05-01",
  "dueAt": "2026-05-08",
  "status": "paid",
  "paymentMethod": "Visa ****8893"
}
```

- Enum: `status` = `paid | unpaid | overdue | refunded | partially_refunded`. Relasi ke pembayaran via `GET /admin/invoices/{id}/payment` (payment → invoice; `invoices` tak menyimpan `payment_id`).

### `GET /admin/invoices/{id}/payment`

- **Response `200`** — `ApiResponse<PaymentTransaction>` (bentuk = item payments).

### `GET /admin/invoices/{id}/refunds`

- **Response `200`** — `ApiResponse<PageResponse<Refund>>` · `content[]` = `Refund`:

```json
{
  "id": "rfd1-...",
  "refundNo": "RFD-2026-0011",
  "paymentId": "pay1-...",
  "invoiceId": "inv1-...",
  "amount": 99000,
  "reason": "Permintaan owner",
  "status": "approved",
  "requestedBy": "admin",
  "requestedAt": "2026-05-03T10:00:00+07:00",
  "processedAt": "2026-05-03T11:00:00+07:00"
}
```

- Enum: `status` = `approved | pending | rejected`.

### `POST /admin/invoices/{id}/refunds`

Ajukan/proses refund.

- **Request** — Body `RefundInput` (tanpa `invoiceId`, diambil dari path):

```json
{ "paymentId": "pay1-...", "amount": 99000, "reason": "Permintaan owner" }
```

- **Response `201`** — `ApiResponse<Refund>`.

**View model BFF** `PaymentsScreenView = { page, stats }`; `FailedQueueView = { failed, counts, totalFailed, totalFailedAmount, totalAttempts, stats, totalTx }`; `InvoiceDetailView = { invoice, payment, refunds }`.

---

# Domain: Paket & Pricing (admin) — base `/admin/paket`

### `GET /admin/paket`

- **Response `200`** — `ApiResponse<PageResponse<Paket>>` · `content[]` = `Paket`:

```json
{
  "id": "pkg1-...",
  "code": "PKG-PRO",
  "tier": "pro",
  "name": "Pro",
  "tagline": "Untuk bisnis berkembang",
  "status": "active",
  "priceMonthly": 249000,
  "priceYearly": 2390000,
  "trialDays": 0,
  "maxKasir": 10,
  "maxOutlet": 5,
  "maxSku": -1,
  "features": ["multi_outlet", "report_advanced"],
  "subscriberCount": 128
}
```

- Enum: `tier` = `starter | pro | enterprise` (tak ada `free`); `status` = `active | draft | archived`. `maxSku/maxKasir/maxOutlet` = `-1` berarti unlimited. `features` = array `FeatureDefinition.key`.

### `GET /admin/paket/stats`

- **Response `200`** — `ApiResponse<PaketStats>`:

```json
{ "totalPakets": 4, "totalSubscribers": 376, "mrrTotal": 46200000, "mostPopularId": "pkg1-..." }
```

### `GET /admin/paket/features`

Katalog fitur (untuk feature-matrix & form paket).

- **Response `200`** — `ApiResponse<PageResponse<FeatureDefinition>>` · `content[]`:

```json
{
  "key": "multi_outlet",
  "label": "Multi Outlet",
  "description": "Kelola banyak cabang",
  "category": "Operasional"
}
```

### `GET /admin/paket/{id}`

- **Response `200`** — `ApiResponse<Paket>` (bentuk = item list).

### `POST /admin/paket`

- **Request** — Body `PaketUpsertInput` (field `Paket` tanpa `id`, `code`, `subscriberCount`):

```json
{
  "tier": "pro",
  "name": "Pro",
  "tagline": "Untuk bisnis berkembang",
  "status": "active",
  "priceMonthly": 249000,
  "priceYearly": 2390000,
  "trialDays": 0,
  "maxKasir": 10,
  "maxOutlet": 5,
  "maxSku": -1,
  "features": ["multi_outlet", "report_advanced"]
}
```

- **Response `201`** — `ApiResponse<Paket>`.

### `PUT /admin/paket/{id}`

- **Request** — Body sama seperti `POST`.
- **Response `200`** — `ApiResponse<Paket>`.

### `DELETE /admin/paket/{id}`

- **Response `200`** — `ApiResponse<null>`.

**View model BFF** `PaketScreenView = { pakets, features, stats }`; `PaketFormView = { paket, features }`.

---

# Domain: Global Config (admin) — base `/admin/config`

Konfigurasi pembayaran **langganan SaaS** (platform-wide / DB `master`). Semua pembayaran owner diproses lewat **gateway (Midtrans)** agar terverifikasi otomatis (tanpa cek manual) & paket auto-aktif. Berbeda dari pembayaran POS in-store per-tenant (domain Pengaturan). Hanya `super_admin`.

### `GET /admin/config/payment`

- **Response `200`** — `ApiResponse<PaymentConfig>` · `data`:

```json
{
  "methods": [
    { "method": "bank_transfer", "label": "Virtual Account / Transfer Bank", "enabled": true },
    { "method": "qris", "label": "QRIS", "enabled": true },
    { "method": "ewallet", "label": "E-Wallet", "enabled": true },
    { "method": "card", "label": "Kartu Kredit/Debit", "enabled": false }
  ],
  "midtrans": {
    "enabled": false,
    "environment": "sandbox",
    "serverKey": "",
    "clientKey": "SB-Mid-client-xxxx",
    "merchantId": "G123456789",
    "serverKeySet": true
  }
}
```

- Enum: `method` = `bank_transfer | qris | ewallet | card`; `environment` = `sandbox | production`. `methods[].enabled` = channel yang ditawarkan ke owner via gateway.
- **`serverKey` write-only:** GET tak pernah balik plain — hanya flag `serverKeySet` (sudah tersimpan atau belum).

### `PUT /admin/config/payment`

- **Request** — Body `PaymentConfigInput` `{ methods, midtrans }` (tanpa `serverKeySet`). `midtrans.serverKey` **kosong = jangan ubah** (pertahankan yang tersimpan).
- **Response `200`** — `ApiResponse<PaymentConfig>` (server key tetap di-mask).

**View model BFF** `ConfigScreenView = { payment }`.

---

# Domain: Dashboard (operasional) — base `/dashboard`

Agregat operasional harian (read-only), diturunkan dari transaksi/shift/stok hari berjalan. Avatar (`avatar`/`avatarBg`) & label jam (`shiftStart`, `time` = `"HH:mm"`) = turunan tampilan (rule #7); backend boleh kirim timestamp mentah.

### `GET /dashboard/summary`

- **Response `200`** — `ApiResponse<OwnerDashboardSummary>` · `data`:

```json
{
  "omzetToday": 4200000,
  "omzetYesterday": 3800000,
  "txnToday": 48,
  "txnYesterday": 41,
  "activeKasirCount": 2,
  "totalKasirCount": 5,
  "stockAlertCount": 3,
  "topProducts": [{ "rank": 1, "name": "Kopi Susu", "qty": 120, "revenue": 2160000, "change": 12 }],
  "activeKasirs": [
    {
      "id": "...",
      "name": "Ahmad Fauzi",
      "outlet": "Menteng",
      "shiftStart": "08:00",
      "txnCount": 22,
      "omzet": 1980000,
      "status": "active",
      "avatar": "AF",
      "avatarBg": "#E5E7EB"
    }
  ],
  "stockAlerts": [
    {
      "id": "...",
      "product": "Keripik Tempe",
      "outlet": "Menteng",
      "currentStock": 0,
      "minStock": 10,
      "unit": "bungkus",
      "level": "critical"
    }
  ],
  "outlets": [
    {
      "id": "...",
      "name": "Outlet Pusat - Menteng",
      "status": "open",
      "activeKasirs": 1,
      "todayTxn": 30,
      "todayOmzet": 2600000,
      "address": "Jl. Cipete Raya No. 24"
    }
  ],
  "omzetHourly": [{ "hour": "07:00", "omzet": 150000 }]
}
```

- Enum: `stockAlerts[].level` = `critical | low`; `outlets[].status` = `open | closed | maintenance`. `omzetHourly` = 12 titik (07:00–18:00); `change` = persen vs periode sebelumnya.

### `GET /dashboard/sales-trend`

- **Response `200`** — `ApiResponse<OwnerSalesTrend>` · `data`:

```json
{
  "daily": [{ "day": "Sen", "omzet": 3200000, "txn": 38 }],
  "topProducts": [{ "rank": 1, "name": "Kopi Susu", "qty": 320, "revenue": 5760000, "change": 0 }]
}
```

- `daily` = 7 hari terakhir (label `Min`–`Sab`).

### `GET /dashboard/live-activity`

Di-poll ~30 detik di FE (tidak butuh initial SSR).

- **Response `200`** — `ApiResponse<OwnerLiveActivity>` · `data`:

```json
{
  "recentTransactions": [
    {
      "id": "...",
      "outlet": "Menteng",
      "kasir": "Ahmad",
      "itemCount": 3,
      "total": 56000,
      "method": "qris",
      "time": "10:24"
    }
  ],
  "activeKasirs": []
}
```

- `activeKasirs[]` = `ActiveKasir` (bentuk sama seperti di summary).

**View model BFF** `OwnerDashboardView = { summary, salesTrend }` (KPI + tren di-SSR; live-activity di-fetch client polling).

---

# Domain: Produk & Stok (operasional) — base `/products`, `/categories`, `/uom`, `/stock`

> List besar (products, stock, movements) = `PageResponse<T>`. List referensi kecil (categories, uom) = array penuh.

### `GET /products`

- **Request** — Query: `page`, `size`, `q`, `categoryId`, `status`.
- **Response `200`** — `ApiResponse<PageResponse<Product>>` · `content[]` = `Product`:

```json
{
  "id": "a1b2c3d4-...",
  "name": "Kopi Susu Gula Aren",
  "categoryId": "...",
  "categoryName": "Minuman",
  "baseUomId": "...",
  "unit": "gelas",
  "status": "active",
  "deskripsi": null,
  "variants": [
    {
      "id": "v1",
      "name": "Regular",
      "sku": "KSU-001-REG",
      "barcodes": [{ "id": "bc1", "code": "8991002345678", "isPrimary": true }],
      "hargaJual": 18000,
      "hargaBeli": 7500,
      "stokMinimum": 10,
      "wholesalePrices": [{ "id": "wp1", "minQty": 10, "hargaJual": 16000 }]
    }
  ],
  "uomConversions": [
    { "id": "u1", "name": "kardus", "factor": 24, "hargaJual": 400000, "hargaBeli": 170000 }
  ],
  "createdAt": "2026-05-01T08:00:00Z",
  "updatedAt": "2026-05-20T10:00:00Z"
}
```

- **VARIANT-CENTRIC:** `Product` = pengelompok; SEMUA atribut jual ada di `variants[]` (selalu ≥1). Produk simpel = satu varian `"Default"`. `Variant = { id, name, sku, barcodes, hargaJual, hargaBeli, stokMinimum, wholesalePrices }`.
- **SKU** (`variants[].sku`) = kode internal **1:1 per varian** (unik per tenant, di-generate). **Barcode** = EAN/UPC eksternal, **0..N per varian** dengan tepat satu `isPrimary`. `Barcode = { id, code, isPrimary }`.
- **Stok** TIDAK di Product/Variant DTO ini — stok berjalan per `(variant × outlet)` ada di `GET /stock`. `variants[].stokMinimum` = template alert.
- Enum: `status` = `active | inactive`.
- **Satuan:** `baseUomId` → `uoms.id` (katalog `uoms` ber-CRUD); `unit` = nama denormalized. **`uomConversions[].name` = TEKS BEBAS** per produk ("kardus","batch") — berlaku semua varian, **bukan** FK ke katalog uoms.

### `GET /products/{id}`

- **Response `200`** — `ApiResponse<Product>`.

### `GET /products/generate-sku`

- **Request** — Query: `name` (mis. `?name=Kopi Susu`).
- **Response `200`** — `ApiResponse<SkuSuggestion>` · `SkuSuggestion = { sku: string }` (mis. `"KSU-009"` = inisial kata maks 3 + nomor urut).
- ⚠️ **Hanya PRATINJAU (non-otoritatif).** Endpoint ini sekadar saran untuk UI mode "Auto"; **bukan reservasi**. Karena ada jeda (race), nilai final ditentukan server saat `POST/PUT /products` (lihat **Otoritas SKU** di bawah). FE boleh mengabaikan hasilnya.

> **Otoritas SKU (WAJIB dipahami semua tim).** `variants[].sku` **UNIQUE** per tenant — **server adalah otoritas keunikan**:
>
> - **`sku` kosong/null** (mode "Auto" di FE) → **server men-generate SKU unik secara atomik** saat create/update (anti-bentrok; tak ada race). FE TIDAK mengirim hasil pratinjau.
> - **`sku` terisi** (mode "Manual") → server **memvalidasi keunikan**; bila sudah dipakai → **`409 Conflict`** (FE menampilkan pesannya). Suffix varian opsional (mis. `KSU-001-REG`).

### `POST /products`

- **Request** — Body `ProductInput` (field `Product` tanpa `id`/`createdAt`/`updatedAt`). Stok awal **tidak** disertakan saat create produk — pengisian stok dilakukan per outlet via `POST /stock/movements` (Stok Masuk) / opname:

```json
{
  "name": "Kopi Susu Gula Aren",
  "categoryId": "...",
  "categoryName": "Minuman",
  "baseUomId": "...",
  "unit": "gelas",
  "status": "active",
  "deskripsi": null,
  "variants": [
    {
      "name": "Default",
      "sku": "KSU-001",
      "barcodes": [{ "code": "8991002345678", "isPrimary": true }],
      "hargaJual": 18000,
      "hargaBeli": 7500,
      "stokMinimum": 10,
      "wholesalePrices": [{ "minQty": 10, "hargaJual": 16000 }]
    }
  ],
  "uomConversions": []
}
```

Sub-objek baru tanpa `id` (di-generate server). Produk simpel kirim **satu** varian `"Default"`.
`variants[].sku` boleh **kosong** → server generate unik (Otoritas SKU di atas).

- **Response `201`** — `ApiResponse<Product>`.
- **Response `409`** — `variants[].sku` (manual) sudah dipakai tenant ini.

### `PUT /products/{id}`

- **Request** — Body `ProductInput` (sama; aturan Otoritas SKU berlaku — SKU varian milik produk ini sendiri boleh dipertahankan).
- **Response `200`** — `ApiResponse<Product>`.
- **Response `409`** — `variants[].sku` (manual) bentrok dengan varian produk lain.

### `DELETE /products/{id}`

- **Response `200`** — `ApiResponse<null>`.

### `GET /categories`

- **Response `200`** — `ApiResponse<Category[]>` · item `{ "id": "...", "name": "Minuman", "productCount": 12 }`.
- **Mutasi:** `POST /categories` (201, Body `{ "name": "..." }`) · `PUT /categories/{id}` (Body `{ "name": "..." }`) · `DELETE /categories/{id}`.

### `GET /uom`

- **Response `200`** — `ApiResponse<Uom[]>` · item `{ "id": "...", "name": "gelas", "productCount": 3 }`.
- **Mutasi:** `POST /uom` (201, Body `{ "name": "..." }`) · `PUT /uom/{id}` (Body `{ "name": "..." }`) · `DELETE /uom/{id}`.

### `GET /stock`

- **Request** — Query: `page`, `size`, `outletId`, `q`, `status` (`size` besar = katalog penuh untuk opname/dropdown).
- **Response `200`** — `ApiResponse<PageResponse<StockEntry>>` · `content[]` = `StockEntry`:

```json
{
  "productId": "...",
  "productName": "Kopi Susu Gula Aren",
  "variantId": "...",
  "variantName": "Regular",
  "variantSku": "KSU-001-REG",
  "categoryName": "Minuman",
  "outletId": "...",
  "outletName": "Outlet Pusat - Menteng",
  "stokSaat": 16,
  "stokMinimum": 10,
  "unit": "gelas",
  "status": "low"
}
```

- Enum: `status` = `ok | low | empty`. Stok di-key per `(variantId × outletId)`.

### `GET /stock/movements`

- **Request** — Query: `page`, `size`, `outletId`, `productId`, `variantId`, `type`.
- **Response `200`** — `ApiResponse<PageResponse<StockMovement>>` · `content[]` = `StockMovement`:

```json
{
  "id": "...",
  "type": "in",
  "outReason": null,
  "productId": "...",
  "productName": "...",
  "variantId": "...",
  "variantName": "Regular",
  "variantSku": "KSU-001-REG",
  "outletId": "...",
  "outletName": "Outlet Pusat - Menteng",
  "qty": 50,
  "qtyBefore": 30,
  "qtyAfter": 80,
  "note": "Pembelian supplier",
  "actor": "Owner",
  "createdAt": "2026-05-22T08:00:00Z"
}
```

- `outReason` = enum preset, **hanya saat `type="out"`** (selain itu `null`): `rusak | kadaluarsa | hilang | sample | lainnya`. Keterangan bebas tetap di `note`.
- Enum: `type` = `in | out | sale | adjustment | transfer`.

### `POST /stock/in`

Stok masuk (pembelian).

- **Request** — Body:

```json
{
  "outletId": "...",
  "items": [
    {
      "productId": "...",
      "productName": "Kopi Susu",
      "variantId": "...",
      "variantName": "Regular",
      "qty": 50,
      "hargaBeli": 7500
    }
  ],
  "note": "Pembelian supplier"
}
```

- **Response `201`** — `ApiResponse<StockMovement[]>`.

### `POST /stock/out`

Stok keluar (rusak/hilang/dll).

- **Request** — Body:

```json
{
  "outletId": "...",
  "items": [
    {
      "productId": "...",
      "productName": "Kopi Susu",
      "variantId": "...",
      "variantName": "Regular",
      "qty": 2,
      "reason": "rusak"
    }
  ],
  "note": null
}
```

Enum `items[].reason` = `rusak | kadaluarsa | hilang | sample | lainnya`.

- **Response `201`** — `ApiResponse<StockMovement[]>`.

### `GET /stock/opname`

Template opname (semua `physicalQty = systemQty`, `diff = 0`). Template = draft → `code` belum ada (`null`).

- **Request** — Query: `outletId`.
- **Response `200`** — `ApiResponse<StockOpname>`.

### `POST /stock/opname`

Submit opname.

- **Request** — Body = `StockOpname` (item dengan `diff != 0` jadi movement `adjustment`).
- **Response `200`** — `ApiResponse<StockOpname>` (status `submitted`, `code` ter-assign mis. `"OPN-2026-001"`).

`StockOpname = { id, code?, outletId, outletName, date, status, items: [{ productId, productName, variantId, variantName, variantSku, unit, systemQty, physicalQty, diff }] }`. `code` = nomor dokumen "OPN-YYYY-NNN" yang di-assign server saat submit (lihat DB-SCHEMA §4.7); `null`/absen saat draft.

**View model BFF** `ProdukScreenView = { filter, categories, uoms, allProducts, allStock, products, stock, movements }` (hanya tab aktif yang dipaginasi; `allProducts`/`allStock` = katalog penuh untuk dropdown modal & template opname).

---

# Domain: Transaksi (operasional) — base `/transactions`

### `GET /transactions`

- **Request** — Query: `page`, `size`, `outletId`, `kasirId`, `method`, `status`, `q`, `from`, `to` (`from`/`to` = `YYYY-MM-DD` inklusif).
- **Response `200`** — `ApiResponse<PageResponse<Transaction>>` · `content[]` = `Transaction`:

```json
{
  "id": "...",
  "code": "TRX-01-20260524-001",
  "outletId": "...",
  "outletName": "Outlet Pusat - Menteng",
  "kasirId": "...",
  "kasirName": "Rina W.",
  "shiftId": "...",
  "memberId": null,
  "memberName": null,
  "items": [
    {
      "productId": "...",
      "variantId": "...",
      "variantName": "Regular",
      "productName": "Kopi Susu",
      "qty": 2,
      "unit": "gelas",
      "hargaJual": 18000,
      "hargaBeli": 7500,
      "subtotal": 36000
    }
  ],
  "subtotal": 61000,
  "discount": 0,
  "discountId": null,
  "discountName": null,
  "tax": 0,
  "total": 61000,
  "method": "tunai",
  "status": "completed",
  "cancelReason": null,
  "createdAt": "2026-05-24T08:15:00.000Z"
}
```

- Enum: `method` = `tunai | qris | transfer`; `status` = `completed | cancel_requested | cancelled`.
- `discount` = nominal diskon (snapshot). `discountId`/`discountName` = promo yang diterapkan (opsional; `null` = diskon manual). `discountId` → `discounts.id` di DB Owner.
- `memberId`/`memberName` = member pada transaksi (opsional; `null` = non-member). `memberId` → `members.id`; `memberName` denormalized utk tampilan.

### `GET /transactions/stats`

- **Request** — Query: sama seperti list (filter diteruskan).
- **Response `200`** — `ApiResponse<TransactionStats>`:

```json
{ "count": 128, "totalOmzet": 7800000, "pendingCancels": 2 }
```

### `GET /transactions/{id}`

- **Response `200`** — `ApiResponse<Transaction>`.

### `PUT /transactions/{id}`

Setujui/tolak permintaan pembatalan (hanya saat `status="cancel_requested"`).

- **Request** — Body:

```json
{ "action": "approve_cancel" }
```

Enum `action` = `approve_cancel` (→ `cancelled`) | `reject_cancel` (→ `completed`).

- **Response `200`** — `ApiResponse<Transaction>`.

**View model BFF** `TransaksiScreenView = { page, stats, outlets, kasirs }` (filter via URL searchParams).

---

# Domain: Kasir & Shift (operasional) — base `/kasirs`, `/shifts`

### `GET /kasirs`

- **Request** — Query: `page`, `size`.
- **Response `200`** — `ApiResponse<PageResponse<Kasir>>` · `content[]` = `Kasir`:

```json
{
  "id": "...",
  "name": "Ahmad Fauzi",
  "email": "ahmad@toko.com",
  "phone": "0812-...",
  "password": "******",
  "outletIds": ["...", "..."],
  "status": "active",
  "permissions": {
    "canCancel": false,
    "canDiscount": true,
    "canViewShiftReport": true,
    "canViewCostPrice": false,
    "canManageMembers": false
  },
  "avatar": "AF",
  "avatarBg": "#D1FAE5",
  "createdAt": "2026-05-01T08:00:00Z",
  "updatedAt": "2026-05-20T10:00:00Z"
}
```

- Enum: `status` = `active | inactive`. `password` = **write-only** (backend simpan bcrypt hash, tak pernah balikin plain — GET selalu `"******"`). Aturan password: 8–64 karakter, wajib ≥1 huruf besar, ≥1 huruf kecil, ≥1 angka, ≥1 simbol; spasi hanya di pertengahan (tak boleh di awal/akhir). `avatar`/`avatarBg` = turunan FE/BFF (rule #7).

### `GET /kasirs/stats`

- **Response `200`** — `ApiResponse<KasirStats>` · `{ "total": 5, "activeCount": 2 }`.

### `GET /kasirs/{id}`

- **Response `200`** — `ApiResponse<Kasir>`.

### `POST /kasirs`

- **Request** — Body `KasirFormValues`:

```json
{
  "name": "Ahmad Fauzi",
  "email": "ahmad@toko.com",
  "phone": "0812-...",
  "password": "Ahmad@2026",
  "outletIds": ["..."],
  "status": "active",
  "permissions": {
    "canCancel": false,
    "canDiscount": true,
    "canViewShiftReport": true,
    "canViewCostPrice": false
  }
}
```

- **Response `201`** — `ApiResponse<Kasir>`.

### `PUT /kasirs/{id}`

- **Request** — Body = patch parsial. Tiga bentuk umum:
  - **Edit penuh** — seluruh field `KasirFormValues`. `password` **opsional**: kirim hanya bila diganti; bila dikosongkan/diabaikan → password lama dipertahankan.
  - **Toggle status** — `{ "status": "inactive" }`.
  - **Reset password** — `{ "password": "Passw0rd!" }`. Password baru **diisi manual oleh owner** (bukan di-generate server) dan harus memenuhi aturan password di atas.
- **Response `200`** — `ApiResponse<Kasir>`.
- **Response `422`** — `password` tidak memenuhi aturan (8–64, huruf besar/kecil, angka, simbol, tanpa spasi di awal/akhir).

### `DELETE /kasirs/{id}`

- **Response `200`** — `ApiResponse<null>`.

### `GET /shifts`

- **Request** — Query: `page`, `size`, `status` (`active | closed`).
- **Response `200`** — `ApiResponse<PageResponse<Shift>>` · `content[]` = `Shift`:

```json
{
  "id": "...",
  "kasirId": "...",
  "kasirName": "Ahmad Fauzi",
  "outletId": "...",
  "outletName": "Outlet Pusat - Menteng",
  "openedAt": "2026-05-24T08:00:00Z",
  "closedAt": null,
  "kasAwal": 200000,
  "kasAkhir": null,
  "selisih": null,
  "txnCount": 41,
  "totalOmzet": 3850000,
  "status": "active"
}
```

- Enum: `status` = `active | closed`.

### `GET /shifts/stats`

- **Response `200`** — `ApiResponse<ShiftStats>` · `{ "activeCount": 2, "closedCount": 18 }`.

### `GET /shifts/{id}`

- **Response `200`** — `ApiResponse<Shift>`.

### `PUT /shifts/{id}`

Force-close shift.

- **Request** — Body `{ }` / `{ "kasAkhir": 540000 }` (server set `status="closed"`, hitung `selisih`).
- **Response `200`** — `ApiResponse<Shift>`.

**View model BFF** `KasirScreenView = { filter, outlets, kasirs, kasirStats, shifts, shiftStats }` (tab kasir/shift via URL; hanya tab aktif dimuat).

---

# Domain: Member (operasional) — base `/members`, `/member-types`

### `GET /member-types`

List referensi penuh (bukan paginasi).

- **Response `200`** — `ApiResponse<MemberType[]>` · item = `MemberType`:

```json
{
  "id": "...",
  "name": "Grosir Utama",
  "canCredit": true,
  "tenorDays": 30,
  "description": "Pelanggan grosir",
  "createdAt": "2026-05-01T08:00:00Z",
  "updatedAt": "2026-05-01T08:00:00Z"
}
```

- `tenorDays` = tenor kredit (hari); `0` = tanpa kredit.

### `POST /member-types`

- **Request** — Body `MemberTypeFormValues` `{ "name": "Grosir Utama", "canCredit": true, "tenorDays": 30, "description": "..." }` (`description` opsional).
- **Response `201`** — `ApiResponse<MemberType>`.

### `PUT /member-types/{id}`

- **Request** — Body sama (sinkron `canCredit`/nama ke member terkait).
- **Response `200`** — `ApiResponse<MemberType>`.

### `DELETE /member-types/{id}`

- **Response `200`** — `ApiResponse<null>` · **409** bila masih dipakai member.

### `GET /members`

- **Request** — Query: `page`, `size`, `memberTypeId`, `status`.
- **Response `200`** — `ApiResponse<PageResponse<Member>>` · `content[]` = `Member`:

```json
{
  "id": "...",
  "name": "Toko Berkah",
  "phone": "0812-...",
  "email": null,
  "address": null,
  "memberTypeId": "...",
  "memberTypeName": "Grosir Utama",
  "canCredit": true,
  "totalDebt": 250000,
  "status": "active",
  "createdAt": "2026-05-01T08:00:00Z",
  "updatedAt": "2026-05-20T10:00:00Z"
}
```

- Enum: `status` = `active | inactive`. `memberTypeName`/`canCredit`/`totalDebt` = turunan server (dari tipe & piutang).
- **Member default "Umum" (WAJIB disediakan BE).** Setiap tenant memiliki satu member bernama `"Umum"` (pelanggan walk-in, `canCredit: false`) yang dibuat BE saat provisioning tenant dan ikut ter-pull ke mobile. Mobile menjadikannya pilihan pelanggan default dan **menemukannya by-name** (`name === "Umum"`); web menyembunyikannya dari daftar member. _Penyempurnaan kontrak (opsional):_ tambah penanda eksplisit (mis. `isDefault: true`) agar lookup tidak bergantung nama.

### `POST /members`

- **Request** — Body `MemberFormValues`:

```json
{
  "name": "Toko Berkah",
  "phone": "0812-...",
  "email": null,
  "address": null,
  "memberTypeId": "...",
  "status": "active"
}
```

`email`/`address` opsional.

- **Response `201`** — `ApiResponse<Member>`.

### `PUT /members/{id}`

- **Request** — Body sama.
- **Response `200`** — `ApiResponse<Member>`.

### `DELETE /members/{id}`

- **Response `200`** — `ApiResponse<null>` · gagal (**409**) bila `totalDebt > 0`.

**View model BFF** `MemberScreenView = { filter, memberTypes, members }` (tab members/types via URL).

---

# Domain: Outlet (operasional) — base `/outlets`

### `GET /outlets`

- **Request** — Query: `page`, `size` (urut: aktif dulu, terkunci terakhir).
- **Response `200`** — `ApiResponse<PageResponse<Outlet>>` · `content[]` = `Outlet`:

```json
{
  "id": "...",
  "name": "Outlet Pusat - Menteng",
  "address": "Jl. Cipete Raya No. 24",
  "phone": "021-...",
  "openTime": "08:00",
  "closeTime": "22:00",
  "imageUrl": null,
  "status": "open",
  "createdAt": "2026-05-01T08:00:00Z",
  "updatedAt": "2026-05-20T10:00:00Z"
}
```

- Enum: `status` = `open | closed | maintenance | locked`.

### `GET /outlets/stats`

- **Response `200`** — `ApiResponse<OutletStats>` · `{ "total": 2, "activeCount": 2, "lockedCount": 0 }`.

### `GET /outlets/{id}`

- **Response `200`** — `ApiResponse<Outlet>`.

### `POST /outlets`

- **Request** — Body `OutletFormValues`:

```json
{
  "name": "Outlet Cabang - Tebet",
  "address": "Jl. Tebet Raya No. 10",
  "phone": "021-...",
  "openTime": "08:00",
  "closeTime": "22:00",
  "imageUrl": null,
  "status": "open"
}
```

`imageUrl` opsional.

- **Response `201`** — `ApiResponse<Outlet>`.

### `PUT /outlets/{id}`

- **Request** — Body = form edit penuh / `{ "status": "maintenance" }` (ubah status / kunci / buka-kunci).
- **Response `200`** — `ApiResponse<Outlet>`.

### `DELETE /outlets/{id}`

- **Response `200`** — `ApiResponse<null>`.

**View model BFF** `OutletScreenView = { outlets, stats }` (paginasi via URL).

---

# Domain: Piutang / Debtor (operasional) — base `/debtor`

### `GET /debtor`

Daftar member berpiutang (turunan: `canCredit` & `totalDebt > 0`).

- **Request** — Query: `page`, `size` (urut total piutang desc).
- **Response `200`** — `ApiResponse<PageResponse<DebtorSummary>>` · `content[]` = `DebtorSummary`:

```json
{
  "memberId": "...",
  "memberName": "Toko Berkah",
  "memberTypeName": "Grosir Utama",
  "phone": "0812-...",
  "totalDebt": 250000,
  "lastActivityAt": "2026-05-24T10:00:00Z"
}
```

### `GET /debtor/stats`

- **Response `200`** — `ApiResponse<DebtorStats>` · `{ "totalPiutang": 1750000, "count": 6 }`.

### `GET /debtor/{memberId}`

- **Response `200`** — `ApiResponse<DebtorDetail>` · `DebtorDetail = { member: Member, records: PageResponse<DebtRecord> }`. `records` = **halaman pertama** riwayat (halaman berikutnya via sub-resource di bawah). `records.content[]` = `DebtRecord`:

```json
{
  "id": "...",
  "memberId": "...",
  "memberName": "Toko Berkah",
  "type": "debt",
  "amount": 50000,
  "note": null,
  "transactionId": null,
  "kasirId": null,
  "kasirName": null,
  "createdAt": "2026-05-24T10:00:00Z"
}
```

- Enum: `type` = `debt | payment`.

### `GET /debtor/{memberId}/records`

Riwayat hutang/pembayaran satu member (paginated; dipakai "load more" detail).

- **Request** — Query `?page=0&size=20&sort=createdAt,desc&type=...`.
- **Response `200`** — `ApiResponse<PageResponse<DebtRecord>>` · `content[]` = `DebtRecord` (lihat shape di atas).

### `POST /debtor/payment`

Catat pembayaran piutang.

- **Request** — Body `{ "memberId": "...", "amount": 50000, "note": null }` (`note` opsional).
- **Response `201`** — `ApiResponse<DebtRecord>` · gagal (**400**) bila `amount > totalDebt`; mengurangi `member.totalDebt`.

**View model BFF** `DebtorScreenView = { debtors, stats }` (paginasi via URL).

---

# Domain: Keuangan (operasional) — base `/finance`

### `GET /finance`

Pengeluaran + pendapatan-lain + laba-rugi untuk rentang terpilih.

- **Request** — Query: `mode`, `year`, `month`, `from`, `to`. `mode=month` pakai `year`+`month` (1–12); `mode=range` pakai `from`+`to` (`YYYY-MM-DD`).
- **Response `200`** — `ApiResponse<FinanceData>` · `data`:

```json
{
  "expenses": [
    {
      "id": "...",
      "category": "sewa",
      "description": "Sewa toko",
      "amount": 2000000,
      "date": "2026-05-01",
      "outletId": null,
      "outletName": null,
      "createdAt": "2026-05-01T08:00:00Z"
    }
  ],
  "incomes": [
    {
      "id": "...",
      "source": "Sewa etalase",
      "description": "...",
      "amount": 500000,
      "date": "2026-05-10",
      "createdAt": "2026-05-10T08:00:00Z"
    }
  ],
  "pl": {
    "period": "Mei 2026",
    "startDate": "2026-05-01",
    "endDate": "2026-05-31",
    "omzetPenjualan": 12000000,
    "totalPendapatanLain": 500000,
    "totalPendapatan": 12500000,
    "hpp": 5040000,
    "labaKotor": 6960000,
    "expensesByCategory": [{ "category": "sewa", "total": 2000000 }],
    "totalBeban": 3500000,
    "labaBersih": 3960000,
    "marginPersen": 31.7
  }
}
```

- Enum: `expenses[].category` = `sewa | listrik_air | gaji | bahan_baku | marketing | peralatan | lainnya`.

### `POST /finance/expenses`

- **Request** — Body `ExpenseFormValues` `{ "category": "sewa", "description": "...", "amount": 2000000, "date": "2026-05-01", "outletId": null }` (`outletId` opsional).
- **Response `201`** — `ApiResponse<Expense>`.

### `PUT /finance/expenses/{id}` · `DELETE /finance/expenses/{id}`

- **PUT** — Body patch parsial → `ApiResponse<Expense>`. **DELETE** → `ApiResponse<null>`.

### `POST /finance/incomes`

- **Request** — Body `OtherIncomeFormValues` `{ "source": "Sewa etalase", "description": "...", "amount": 500000, "date": "2026-05-10" }`.
- **Response `201`** — `ApiResponse<OtherIncome>`.

### `PUT /finance/incomes/{id}` · `DELETE /finance/incomes/{id}`

- **PUT** → `ApiResponse<OtherIncome>`. **DELETE** → `ApiResponse<null>`.

**View model BFF** `KeuanganScreenView = { filter, data }` (periode via URL; tab expense/income/pl = state client atas `data` yang sama).

---

# Domain: Pengaturan (operasional) — base `/settings`

> Diskon → domain **Promo**; paket/tagihan → domain **Langganan**. Settings hanya profil/pembayaran/pajak/midtrans.

### `GET /settings`

- **Response `200`** — `ApiResponse<BusinessSettings>` · `data`:

```json
{
  "profile": {
    "businessName": "Warung Kopi Budi",
    "ownerName": "Budi Santoso",
    "email": "budi@warungkopi.id",
    "phone": "0812-...",
    "address": "Jl. ...",
    "logoUrl": null,
    "npwp": "12.345.678.9-012.345"
  },
  "paymentMethods": [
    {
      "method": "qris",
      "label": "QRIS",
      "isEnabled": true,
      "qrisImageUrl": null,
      "transferAccounts": []
    },
    {
      "method": "transfer",
      "label": "Transfer Bank",
      "isEnabled": true,
      "transferAccounts": [
        { "bankName": "BCA", "accountNumber": "1234567890", "accountHolder": "Warung Kopi Budi" }
      ]
    }
  ],
  "tax": {
    "ppnEnabled": true,
    "ppnMode": "percentage",
    "ppnRate": 11,
    "ppnAmount": 0,
    "ppnIncluded": false
  }
}
```

- Enum: `paymentMethods[].method` = `tunai | qris | transfer`. Semua metode diproses **manual** (tanpa gateway online). `qrisImageUrl` = gambar QRIS statis; `transferAccounts` = daftar rekening tujuan `{ bankName, accountNumber, accountHolder }[]` (owner boleh mendaftarkan beberapa).
- `tax.ppnMode` = `percentage | fixed`. **percentage** → pakai `ppnRate` (%); **fixed** → pakai `ppnAmount` (Rp/transaksi). `ppnIncluded` = harga sudah termasuk PPN (berlaku di kedua mode).
- **Proyeksi kasir/mobile (role `kasir`):** sync mobile membaca `GET /settings` & hanya butuh `{ paymentMethods }`. Kasir menampilkan `qrisImageUrl` (gambar QRIS) & `transferAccounts` (rekening) apa adanya untuk dikonfirmasi manual.

### `PUT /settings`

- **Request** — Body patch parsial: `{ "profile": {…} }` / `{ "paymentMethods": [...] }` / `{ "tax": {…} }`.
- **Response `200`** — `ApiResponse<BusinessSettings>`.

**View model BFF** `SettingScreenView = BusinessSettings` (tab profile/payment_tax = state client).

---

# Domain: Promo / Diskon (operasional) — base `/promo`

### `GET /promo`

- **Request** — Query `?page=0&size=20&sort=name,asc&isActive=...&q=...` (filter & pencarian opsional).
- **Response `200`** — `ApiResponse<PageResponse<DiscountConfig>>` · `content[]` = `DiscountConfig`:

```json
{
  "id": "...",
  "name": "Diskon Member",
  "type": "percentage",
  "value": 10,
  "minPurchase": 0,
  "isActive": true
}
```

- Enum: `type` = `percentage | fixed`.

### `POST /promo`

- **Request** — Body `DiscountFormValues` `{ "name": "Diskon Member", "type": "percentage", "value": 10, "minPurchase": 0, "isActive": true }`.
- **Response `201`** — `ApiResponse<DiscountConfig>`.

### `PUT /promo/{id}` · `DELETE /promo/{id}`

- **PUT** — Body patch parsial (mis. `{ "isActive": false }`) → `ApiResponse<DiscountConfig>`. **DELETE** → `ApiResponse<null>`.

**View model BFF** `PromoScreenView = { discounts }`.

---

# Domain: Langganan (operasional) — base `/subscription`

### `GET /subscription`

- **Response `200`** — `ApiResponse<SubscriptionData>` · `data`:

```json
{
  "activePackage": "starter",
  "status": "active",
  "renewDate": "2026-06-24",
  "plans": [
    {
      "id": "starter",
      "name": "Starter",
      "price": 99000,
      "features": ["1 outlet", "3 kasir aktif", "500 produk", "POS Basic", "..."]
    },
    {
      "id": "pro",
      "name": "Pro",
      "price": 249000,
      "features": ["5 outlet", "10 kasir aktif", "5.000 produk", "..."]
    }
  ],
  "pendingDowngrade": null,
  "invoices": [
    {
      "id": "inv-006",
      "period": "Mei 2026",
      "paidAt": "2026-05-24",
      "amount": 99000,
      "status": "paid",
      "invoiceNo": "INV-2026-0006"
    }
  ],
  "allowedMethods": [
    { "method": "bank_transfer", "label": "Virtual Account / Transfer Bank" },
    { "method": "qris", "label": "QRIS" },
    { "method": "ewallet", "label": "E-Wallet" },
    { "method": "card", "label": "Kartu Kredit/Debit" }
  ],
  "billingPreference": {
    "renewalMode": "auto",
    "savedInstrument": { "method": "ewallet", "label": "DANA •••• 7890" }
  }
}
```

- **Semua pembayaran lewat payment gateway (Midtrans) milik admin** → terverifikasi otomatis (webhook) & paket auto-aktif; tak ada transfer manual/cek manual.
- `status` = status periode berjalan (`active` hanya bila pembayaran sukses); `renewDate` = tanggal perpanjangan (auto) / jatuh tempo (manual), maju hanya saat bayar sukses; keduanya **diturunkan BE**, FE tak hardcode.
- `plans` = **katalog paket** untuk tampilan & upgrade/downgrade. FE **tidak** hardcode nama/harga/fitur — BE menyusunnya dari **katalog Paket platform yang sama** dengan `/admin/paket` (satu sumber kebenaran); `price` = `priceMonthly` paket, `features` diturunkan dari kapasitas (outlet/kasir/produk) + label fitur paket.
- `allowedMethods` = metode yang **diaktifkan admin** (Global Config) = channel yang ditawarkan di Snap. BE menyusun ini per platform config.
- `pendingDowngrade` = `OwnerPackage | null` — paket tujuan downgrade terjadwal (berlaku akhir periode); `null` bila tak ada.
- Enum: `activePackage`/`plans[].id`/`pendingDowngrade` = `starter | pro`; `status` = `active | past_due`; `invoices[].status` = `paid | failed | pending`; `method` = `bank_transfer | qris | ewallet | card`; `renewalMode` = `auto | manual`.
- **Auto-renewal hanya untuk instrumen yang bisa di-tokenisasi** (kartu / e-wallet). Owner **tidak perlu akun gateway** — cukup menghubungkan/menyetujui akunnya sekali; `savedInstrument.label` = ringkasan ter-mask dari gateway.

> **UI pembayaran custom (Core API, TANPA redirect Snap).** Charge nyata selalu di server (serverKey).
> FE mengirim **`method`** (BE memetakan ke `payment_type` Midtrans), lalu merender berdasarkan **bentuk
> hasil** (`vaNumber`/`qrImageUrl`/`redirectUrl3ds`) & **status ternormalisasi** (`pending|paid|failed`).
> FE tak mengenal katalog channel/status mentah Midtrans.

### `POST /subscription/checkout` (mulai pembayaran — upgrade / invoice)

Mulai charge langganan (Core API). BE menentukan nominal (anti-tamper), membuat `orderId`, & charge.

- **Request** — Body `SubscriptionChargeInput`:

```json
{ "purpose": "upgrade", "method": "qris", "pkg": "pro", "invoiceId": null, "cardTokenId": null }
```

- `purpose` = `upgrade | invoice`; `method` = `bank_transfer | qris | ewallet | card`; `pkg` (saat upgrade); `invoiceId` (saat invoice; kosong = tagihan tertunda terbaru); `cardTokenId` = token tokenisasi client-side (saat `card`).
- **Response `200`** — `ApiResponse<MidtransChargeResult>`:

```json
{
  "orderId": "sub-upgrade-…",
  "transactionId": "…",
  "status": "pending",
  "grossAmount": 249000,
  "vaNumber": "39010…",
  "vaBank": "bca",
  "qrImageUrl": null,
  "deeplinkUrl": null,
  "redirectUrl3ds": null,
  "expiryTime": "…"
}
```

- `status` = `pending | paid | failed` (ternormalisasi BE). Field instruksi opsional (by-shape).
- **`400`** bila purpose/method invalid atau tak ada tagihan.

### `GET /subscription/payment-status?orderId=…` (polling)

- **Response `200`** — `ApiResponse<{ orderId, status }>`, `status` = `pending | paid | failed`.
- Saat `paid`, BE **menerapkan efek** (paket aktif / invoice lunas) **idempoten** lalu balik status. FE berhenti polling.

### `GET /subscription/client-key`

clientKey publik + host endpoint Midtrans untuk **tokenisasi kartu client-side** (serverKey tetap di server).

- **Response `200`** — `ApiResponse<{ clientKey, apiBaseUrl }>`.
- _Catatan mock:_ mock BFF menambah field `allowMockFallback: true` (izin token simulasi saat Midtrans.js gagal dimuat). **BE TIDAK mengirim field ini** — absennya field = fallback terlarang (FE melempar error, token palsu tak pernah sampai ke BE).

### `GET /subscription/invoices/{invoiceNo}/pdf`

Dokumen PDF invoice langganan — **file dibuat server** (BE); FE hanya mengunduh bytes.

- **Request** — path `invoiceNo` (mis. `INV-2026-0584`).
- **Response `200`** — body **biner `application/pdf`** (BUKAN envelope JSON) + header `Content-Disposition: attachment; filename="<invoiceNo>.pdf"`.
- **Response `404`** — `ApiResponse<null>` bila invoice tak ditemukan / bukan milik owner.

### `POST /subscription/package` (LEGACY — redirect Snap; tak dipakai UI custom)

Disisakan untuk kompatibilitas/webhook lama. Alur upgrade kini lewat `POST /subscription/checkout` (`purpose:"upgrade"`).

### `POST /subscription/downgrade` (DOWNGRADE — terjadwal, tanpa tagihan)

Jadwalkan downgrade berlaku **akhir periode berjalan**; tak ada pembayaran. Set `pendingDowngrade`.

- **Request** — Body `{ "pkg": "starter" }` (harus harga lebih rendah dari aktif).
- **Response `200`** — `ApiResponse<SubscriptionData>` · **`400`** bila bukan downgrade.

### `DELETE /subscription/downgrade`

Batalkan downgrade terjadwal (`pendingDowngrade` → `null`).

- **Response `200`** — `ApiResponse<SubscriptionData>`.

### `PUT /subscription/billing-preference`

Atur mode perpanjangan. Mode `auto` hanya valid bila `savedInstrument` sudah ada (akun terhubung).

- **Request** — Body `{ "mode": "auto" | "manual" }`.
- **Response `200`** — `ApiResponse<SubscriptionData>` · **`400`** bila mode invalid.

### `POST /subscription/payment-method` (hubungkan akun auto-renewal — UI custom, tanpa redirect)

Hubungkan instrumen auto-renewal. Kartu sudah **ditokenisasi client-side** (clientKey, lihat `/subscription/client-key`); e-wallet = account-linking. BE menyimpan instrumen ter-mask (`savedInstrument`) & set `renewalMode='auto'`. FE tak pernah mengisi nomor instrumen.

- **Request** — Body `{ "method": "ewallet" }` (enum tokenizable: `card | ewallet`).
- **Response `200`** — `ApiResponse<SubscriptionData>` · **`400`** bila metode tak bisa di-tokenisasi.
- **Ganti instrumen:** `savedInstrument` = **slot tunggal** — menghubungkan akun baru **menimpa** yang lama, jadi hanya instrumen terbaru yang ditagih tiap periode (**tanpa double-charge**).
  > **TODO (BE):** saat mengganti instrumen, BE **wajib me-REVOKE token lama** di gateway (hapus `save_token_id` Midtrans milik instrumen sebelumnya) sebelum menyimpan yang baru. Menimpa slot saja sudah mencegah penagihan ganda, tetapi token lama akan **menggantung** di sisi gateway bila tak di-revoke eksplisit (higiene keamanan). Belum ada di lapisan mock.

> **Webhook (server-to-server, BE):** `POST /subscription/webhook` menerima notifikasi gateway → BE update invoice/payment & aktifkan paket (sumber kebenaran final). Semua panggilan gateway pakai serverKey dijalankan **backend**, bukan FE. FE hanya tokenisasi kartu (clientKey) + polling status ternormalisasi.

**View model BFF** `LanggananScreenView = SubscriptionData` (mode renewal & instrumen = state server; tab = state client).

---

# Domain: Laporan (operasional) — base `/laporan` (read-only)

### `GET /laporan`

Agregat analitik (diturunkan dari transaksi/produk/stok/kasir).

- **Request** — Query: `periodDays`, `from`, `to`. `from`+`to` (inklusif) diutamakan; jika kosong dipakai `periodDays` (default 30) sebagai jendela mundur dari hari ini.
- **Response `200`** — `ApiResponse<LaporanData>` · `data`:

```json
{
  "omzetHarian": [{ "label": "Sen", "omzet": 1200000, "transaksi": 18 }],
  "omzetMingguan": [{ "label": "Mg 1", "omzet": 8400000, "transaksi": 120 }],
  "omzetBulanan": [{ "label": "Mei", "omzet": 34000000, "transaksi": 480 }],
  "topProducts": [
    {
      "productId": "...",
      "name": "Kopi Susu",
      "sku": "KSU-001",
      "category": "Minuman",
      "qtyTerjual": 320,
      "omzet": 5760000
    }
  ],
  "stockReport": [],
  "kasirPerformance": [
    {
      "kasirId": "...",
      "name": "Rina W.",
      "transaksi": 210,
      "omzet": 12500000,
      "rataPerTransaksi": 59523
    }
  ]
}
```

- Jendela menyaring `omzetHarian`, `topProducts`, `kasirPerformance`. `stockReport` = snapshot `StockEntry[]` (tidak disaring); seri mingguan/bulanan = tren jangka panjang.

**View model BFF** `LaporanScreenView = { filter, data }` (periode via URL; tab omzet/produk/stok/kasir = state client; sub-filter outlet/status di tab stok = client atas `stockReport`).

---

# Domain: Kasir Mobile / POS (operasional) — base `/auth`, resource granular (`/products`, `/members`, …), `/shifts`, `/transactions`, `/debts`

Operasi **alur kasir** dari aplikasi mobile ([SDD-MOBILE.md](./SDD-MOBILE.md)). Postur **online-first + fallback offline (tunai saja)**. Auth via **Bearer JWT** (bukan cookie); scope tenant/outlet diturunkan dari JWT (kasir → hanya outlet-nya). **Read resource** (`/products`, `/categories`, `/uom`, `/members`, `/member-types`, `/outlets`) **memakai endpoint yang sama** seperti owner — kasir menerima subset sesuai outlet + field sesuai permission (mis. `hargaBeli` butuh `cost_price:view`). **Semua endpoint mutasi WAJIB menerima `Idempotency-Key`** (UUID dari device, via header) untuk dedup transaksi offline. Login & refresh: lihat **Domain Auth & Sesi**.

### Pull delta granular — `GET /<resource>?since=<cursor>`

Sinkronisasi katalog/member memakai **endpoint resource yang sama** (BE granular per-resource — TIDAK ada endpoint `/sync` agregat). Tiap koleksi ditarik terpisah dengan **cursor sendiri** (disimpan device di `sync_meta`). Tanpa `since` = snapshot awal penuh.

- **Request** — Query: `since` (opsional, cursor dari response sebelumnya; ISO timestamp / opaque token).
- **Response `200`** — `ApiResponse<Delta<T>>` · `Delta<T> = { items: T[], cursor: string }`:

```json
{ "items": [], "cursor": "2026-06-02T08:00:00Z" }
```

- `items` = entity resource itu yang berubah sejak `cursor` (mis. `GET /products?since=` → `Delta<Product>`, `GET /members?since=` → `Delta<Member>`); `cursor` = posisi baru untuk pull berikutnya. Scope = outlet milik kasir. Skema: `deltaResponseSchema(item)` di `@kasirmu/contracts`.
- Resource yang di-cache device minimal `/products` & `/members` (tambah `/categories`, `/uom`, `/member-types`, `/outlets`, `/discounts` bila perlu) — masing-masing endpoint granular yang sama.
- **Penghapusan (soft-delete):** propagasi `deletedIds` granular **belum diimplement** — opsi masa depan (mis. perluas `Delta<T>` jadi `{ items, cursor, deletedIds }`); kini entity terhapus dipangkas saat full re-pull.

### Push mutasi offline (outbox) — per-resource, bukan batch

**Tidak ada `/sync/batch` agregat.** Outbox device mengirim tiap mutasi ke endpoint resource-nya dengan header **`Idempotency-Key`** (UUID device) untuk dedup: `POST /transactions`, `POST /transactions/{id}/cancel-request`, `POST /debts`, `POST /shifts`, `POST /shifts/{id}/close`, dan `POST|PUT|DELETE /members`. Server idempoten: kirim ulang dengan key sama → entity yang sama (bukan duplikat). Lihat `dispatch()` di mesin sync mobile.

### `POST /terminals/claim`

**Daftarkan/klaim terminal** untuk **device** di outlet aktif → balik kode terminal urut per outlet
(`"01"`,`"02"`) yang dipakai sbg segmen pembeda kode dokumen device (`SH-`/`TRX-`, lihat DB-SCHEMA §4.5/§4.7).
Tiap **device** = satu terminal (**bukan** per kasir). **Idempoten** via `deviceFingerprint`:
fingerprint sama di outlet sama → terminal yang sama (tak buat baru).

- **Request** — Body:

```json
{ "outletId": "...", "deviceFingerprint": "<id-instalasi-device>", "label": "Kasir Depan" }
```

- **Response `200`** — `ApiResponse<Terminal>`:

```json
{ "id": "...", "outletId": "...", "code": "01", "deviceFingerprint": "...", "label": "Kasir Depan" }
```

- `code` di-assign server **urut per outlet** (mis. via `document_sequences` `doc_type='terminal'`, `period_key=outlet_id`). Otorisasi: kasir (JWT). Dipanggil device saat pilih outlet / sebelum buka shift; `code` disimpan device & dipakai membentuk kode dokumen.

### `POST /shifts`

Buka shift baru untuk outlet terpilih.

- **Request** — Body:

```json
{ "outletId": "...", "kasAwal": 200000, "code": "SH-01-160626-001", "idempotencyKey": "<uuid>" }
```

- `code` = **device-authoritative** (dibuat device dari `document_sequences` lokal, segmen terminal mencegah tabrakan; lihat DB-SCHEMA §4.7). Server **menyimpannya apa adanya** (dedup via `Idempotency-Key`), **tidak renumber** — agar kode di struk tak berubah.
- **Response `201`** — `ApiResponse<Shift>` · `data` = `Shift` (lihat domain Kasir & Shift) dengan `id` kanonik, `code` (= yang dikirim device), `status: "active"`, `openedAt` server.
- **Response `409`** — kasir sudah punya shift `active` di outlet tsb.

### `POST /shifts/{id}/close`

Tutup shift (hitung selisih di server).

- **Request** — Body `{ "kasAkhir": 1850000, "idempotencyKey": "<uuid>" }`.
- **Response `200`** — `ApiResponse<Shift>` · `status: "closed"`, `closedAt`, `selisih` (= `kasAkhir − (kasAwal + omzet tunai)`), `txnCount`, `totalOmzet` dihitung server.
- Otorisasi: hanya kasir pemilik shift.

### `GET /shifts/current`

Shift aktif kasir saat ini + rekap berjalan.

- **Request** — tanpa query (kasir dari JWT).
- **Response `200`** — `ApiResponse<Shift | null>` (`null` bila belum buka shift).

### `POST /transactions`

**Buat penjualan** (POS). `code` **device-authoritative** (device yang membuat; server simpan apa adanya), server menghitung total & memotong stok.

- **Request** — Body `TransactionInput`:

```json
{
  "outletId": "...",
  "shiftId": "...",
  "code": "TRX-01-20260524-001",
  "memberId": null,
  "items": [
    { "productId": "...", "variantId": "...", "qty": 2, "unit": "gelas", "hargaJual": 18000 }
  ],
  "discountId": null,
  "discount": 0,
  "method": "tunai",
  "idempotencyKey": "<uuid>"
}
```

- `code` = **device-authoritative** (dibuat device dari `document_sequences` lokal; segmen terminal mencegah tabrakan, lihat DB-SCHEMA §4.7). Server **menyimpannya apa adanya**, **tidak renumber** — kode yang sudah dicetak di struk offline tetap valid.
- `shiftId` = id shift kanonik dari `POST /shifts`. **Offline:** bila shift dibuka offline & belum tersinkron, kirim id shift sementara hasil device (`clientShiftId`); backend memetakannya ke shift kanonik saat sync (idempoten via `idempotencyKey`).
- **Response `201`** — `ApiResponse<Transaction>` (lihat domain Transaksi) dengan `code` (= yang dikirim device), `subtotal/tax/total`, `hargaBeli` (snapshot HPP), `status: "completed"`, `createdAt` server. PPN dihitung server dari `settings` (`ppnMode`/`ppnRate`/`ppnAmount`). Kirim ulang dengan `idempotencyKey` sama → transaksi yang sama (dedup, **bukan** duplikat).
- Enum: `method` = `tunai | qris | transfer`. Otorisasi: permission `transaction:create`.
- **Response `409`** — stok tak cukup (saat online-authoritative).

### `POST /transactions/{id}/cancel-request`

Ajukan pembatalan (butuh persetujuan owner; lihat `PUT /transactions/{id}`).

- **Request** — Body `{ "reason": "salah input", "idempotencyKey": "<uuid>" }`.
- **Response `200`** — `ApiResponse<Transaction>` · `status: "cancel_requested"`, `cancelReason`.
- Otorisasi: permission `transaction:cancel-request` (default tidak dimiliki kasir; diberikan per-kasir).

### `POST /debts`

Catat hutang / pembayaran hutang member dari sisi kasir.

- **Request** — Body:

```json
{
  "memberId": "...",
  "type": "payment",
  "amount": 50000,
  "note": "cicilan",
  "transactionId": null,
  "idempotencyKey": "<uuid>"
}
```

- **Response `201`** — `ApiResponse<DebtResult>` · `DebtResult = { record: DebtRecord, totalDebt: number }` (saldo piutang member terbaru).
- Enum: `type` = `debt | payment`. `debt` hanya untuk member dengan tipe `canCredit=true`.

**Catatan:** endpoint dinamai resource/action **tanpa prefix role** — yang boleh mengakses ditentukan permission + role pada principal, scope (outlet/owner) dari JWT.

---

## Endpoint Selector (opsi dropdown)

Dropdown filter butuh **daftar penuh** (bukan 1 halaman). Endpoint `/options` mengembalikan array ringkas:

### `GET /outlets/options`

- **Response `200`** — `ApiResponse<Outlet[]>` (untuk filter outlet & assign-outlet kasir).

### `GET /kasirs/options`

- **Response `200`** — `ApiResponse<KasirOption[]>` · `KasirOption = { id, name }` (tanpa password/permission).

FE: komponen `SearchableSelect` menampilkan kotak cari otomatis bila opsi > 6.

---

## Cakupan

Kontrak ini mencakup **seluruh endpoint** yang dipakai aplikasi saat ini:

- **Auth & Publik:** `/auth/me`, `/auth/login` & `/auth/register` (web → `WebSession`; mobile → `AuthSession`), `/auth/logout`, `/auth/refresh` (mobile saja), `/public/paket`.
- **Admin:** Dashboard (`/admin/dashboard/*`), Owner (`/admin/owners/*`), Subscription (`/admin/subscriptions/*`), Pending Action (`/admin/pending-actions/*`), Payments & Invoice (`/admin/payments/*`, `/admin/invoices/*`), Paket & Pricing (`/admin/paket/*`).
- **Owner:** Dashboard (`/dashboard/*`), Produk & Stok, Transaksi, Kasir & Shift, Member, Outlet, Piutang/Debtor, Keuangan, Pengaturan, Promo, Langganan, Laporan, + selector `/options`.
- **Kasir Mobile / POS:** `POST /terminals/claim` (klaim terminal device per outlet, saat outlet aktif), pull delta granular `GET /<resource>?since=` (`/products`, `/members`, …; tanpa `/sync` agregat), `/shifts` (open/close/`current`), `/transactions` (create + `cancel-request`), `/debts` — auth Bearer JWT, mutasi ber-`Idempotency-Key`.

Endpoint baru mengikuti aturan yang sama (resource REST, `ApiResponse<T>`, `PageResponse<T>` untuk list, `/stats` untuk ringkasan, `/options` untuk dropdown, blok JSON valid + enum sebagai catatan).
