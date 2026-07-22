# Database Schema — KasirMu (Multi-Tenant, mentahan)

> Skema **mentah** untuk backend Spring Boot. Mencerminkan arsitektur **database-per-tenant** di atas
> **PostgreSQL**: satu **DB `master`** (platform/admin + identitas login terpusat) + **N DB Owner**
> (satu per owner, sudah termasuk kasir), semuanya pada **satu server DB (1 port)**. Tipe/relasi
> diturunkan dari entitas domain web ([`SDD-WEB.md`](./SDD-WEB.md), `src/features/*/types.ts`).

---

## 1. Arsitektur Tenancy

```mermaid
graph TD
  subgraph Server["PostgreSQL (1 server / 1 port)"]
    Master[("DB master\n(platform, billing, identitas login)")]
    O1[("DB owner: budi_santoso_toko_berkah\n(produk, outlet, kasir, transaksi…)")]
    O2[("DB owner: siti_warung_maju")]
    On[("DB owner: …")]
  end
  Master -. "accounts.owner_id → owners.db_name" .-> O1
  Master -. "" .-> O2
  Master -. "" .-> On
```

- **DB `master` (tunggal):** domain SaaS (owner sebagai pelanggan, langganan, paket, billing, analitik
  platform) **+ tabel identitas/login terpusat** (`accounts`) untuk **semua** role.
- **DB Owner (per-tenant, N):** domain operasional POS satu owner — produk, outlet, **kasir** (anak
  owner), shift, transaksi, member, stok, keuangan, setting, promo, hutang.
- **Nama DB:** admin = **`master`**. DB Owner = **slug `nama_owner + nama_bisnis`**, mis.
  `budi_santoso_toko_berkah` (lowercase `[a-z0-9_]`, ≤63 char per batas Postgres; tambah sufiks angka
  bila bentrok). Disimpan di `master.owners.db_name`.
- **Provisioning:** owner dibuat di `master` → backend `CREATE DATABASE <db_name>` + migrasi skema DB
  Owner → catat `db_name`.
- **Isolasi:** tak ada FK lintas-DB; relasi antar-DB bersifat **logis**.

### 1.1 Identitas & Login terpusat (kunci untuk per-tenant)

Tantangan per-tenant: saat user submit email+password, backend **belum tahu** harus konek ke DB mana.
Solusinya **identitas terpusat** di `master.accounts` — satu titik lookup untuk semua role yang
sekaligus membawa **routing tenant**.

```mermaid
sequenceDiagram
  participant U as User (admin/owner/kasir)
  participant API as Spring Boot
  participant M as DB master
  participant T as DB Owner (tenant)
  U->>API: POST /auth/login {email | phone, password, platform}
  API->>M: SELECT * FROM accounts WHERE email=? (atau phone=?)
  M-->>API: {role, password_hash, owner_id, kasir_ref}
  API->>API: verifikasi password (bcrypt)
  API->>API: cek role × platform (web: SUPER_ADMIN|OWNER · mobile: kasir)
  alt role tak diizinkan utk platform (mis. kasir di web)
    API-->>U: 403 Forbidden
  else role = super_admin
    API-->>U: JWT {role: SUPER_ADMIN} (konteks master)
  else role = owner | kasir
    API->>M: owners.db_name dari owner_id
    API->>T: konek ke db_name → load profil (+ permissions/outlets bila kasir)
    API-->>U: JWT {role, ownerId, tenantDb, kasirId?, permissions?, outletIds?}
  end
```

- **Kredensial (password) hanya di `master.accounts`** — satu sumber, mudah reset & audit; routing tenant ikut di sini.
- **Gerbang platform (di BACKEND, bukan FE):** `/auth/login` menerima `platform` (`web|mobile`) dan menolak **403** bila role tak cocok — **web** hanya `SUPER_ADMIN|OWNER`, **mobile** hanya `kasir` (kasir tak punya permukaan web, lihat SDD-MOBILE). FE/BFF hanya **menampilkan** error 403 ini; bukan tempat penegakannya.
- Profil **operasional** kasir (permission, outlet) tetap di **DB Owner** (`kasirs`), ditautkan via `account_id`.
- **JWT** membawa `tenantDb`/`ownerId` → tiap request berikutnya backend me-route ke DB Owner yang benar + menerapkan RBAC/scope dari token.

| Role          | Lookup login                             | tenant di JWT                     | Konteks data        |
| ------------- | ---------------------------------------- | --------------------------------- | ------------------- |
| `super_admin` | `master.accounts`                        | —                                 | DB `master`         |
| `owner`       | `master.accounts` → `owners`             | `owners.db_name`                  | DB Owner-nya        |
| `kasir`       | `master.accounts` (email/HP unik global) | `owners.db_name` (via `owner_id`) | DB Owner pemiliknya |

---

## 2. Konvensi

- **DBMS:** **PostgreSQL PK:** **`UUID` di semua tabel** (`gen_random_uuid()` — aktifkan ekstensi `pgcrypto`), selaras `crypto.randomUUID()` di web.
- **Uang:** `BIGINT` rupiah penuh (tanpa desimal).
- **Waktu:** `TIMESTAMPTZ`; tanggal kalender (`date`) sebagai `DATE`.
- **Enum:** `VARCHAR` + `CHECK` (atau `ENUM` Postgres) — nilai dicantumkan per kolom.
- **Audit:** `created_at`, `updated_at` (default `now()`).
- **Soft-delete:** **semua tabel master/operasional yang bisa dihapus** memakai kolom `deleted_at TIMESTAMPTZ` (nullable, default `NULL`). `NULL` = baris aktif; terisi timestamp = sudah dihapus (kapan). **DELETE = UPDATE `deleted_at = now()`**, bukan hapus baris — agar laporan/struk historis & referensi snapshot tetap utuh. **Semua query list/lookup default menambahkan `WHERE deleted_at IS NULL`** sehingga baris terhapus **tak pernah** ikut di response API (FE/mobile tak perlu tahu soal kolom ini — tipe & payload tetap tanpa `deleted_at`). Tabel **append-only** (transaksi, shift, stock_movements, invoices, payments, dsb.) **tidak** memakai soft-delete (tak pernah dihapus; pakai `status` bila perlu dibatalkan). Sub-entitas mengikuti induknya: menghapus varian/baris yang masih direferensikan transaksi = soft-delete agar snapshot historis tetap valid.
- **Snapshot:** kolom `*_name`, harga pada baris transaksi disimpan sebagai **snapshot historis** (bukan hanya FK), agar struk/laporan lama tetap akurat saat master berubah.

---

## 3. DB `master` (Platform/Admin + Identitas)

### 3.1 `accounts` — identitas & login terpusat (semua role)

```sql
CREATE TABLE accounts (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         VARCHAR(160) NOT NULL UNIQUE,
  phone         VARCHAR(40) UNIQUE,               -- kasir boleh login via no. HP
  password_hash VARCHAR(255) NOT NULL,            -- bcrypt/argon2 — SATU sumber kredensial
  role_id       UUID NOT NULL REFERENCES roles(id),    -- → roles.id (SUPER_ADMIN|OWNER|KASIR)
  owner_id      UUID REFERENCES owners(id),       -- NULL utk super_admin; utk kasir = owner pemiliknya (routing tenant)
  kasir_ref     UUID,                             -- (kasir) id baris kasirs di DB Owner (referensi logis lintas-DB)
  status        VARCHAR(16) NOT NULL DEFAULT 'active', -- active|inactive
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Routing: role owner/kasir → owners(owner_id).db_name = DB Owner tujuan.
-- FK ke roles & owners bisa inline: keduanya dibuat lebih dulu (lihat urutan §3.10).
```

### 3.2 `owners` — tenant (owner sebagai pelanggan) + locator DB

```sql
CREATE TABLE owners (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            VARCHAR(120) NOT NULL,
  email           VARCHAR(160) NOT NULL,          -- = accounts.email (login ada di accounts)
  business        VARCHAR(160) NOT NULL,
  biz_type        VARCHAR(16)  NOT NULL
                  CHECK (biz_type IN ('fnb','retail','minimarket','warung','kafe',
                                      'restoran','laundry','jasa','toko','lainnya')),
  city            VARCHAR(80),
  phone           VARCHAR(40),
  nik             VARCHAR(32),
  status          VARCHAR(16) NOT NULL DEFAULT 'trial',  -- active|trial|suspended|past_due
  current_paket_id UUID REFERENCES pakets(id),
  trial_ends      DATE,
  db_name         VARCHAR(63) NOT NULL UNIQUE,    -- slug nama_owner+nama_bisnis; nama DB Owner
  joined_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- derivasi (boleh dihitung, dicache): mrr, tokos_count, avatar
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at      TIMESTAMPTZ                        -- soft-delete: NULL=aktif (lihat §2)
);
```

> Kredensial login owner ada di `accounts` (role `owner`, `owner_id` → baris ini). `owners` =
> rekam **bisnis/pelanggan + locator `db_name`**, bukan tempat password.

### 3.3 `pakets` & katalog fitur

```sql
CREATE TABLE pakets (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code          VARCHAR(40) NOT NULL UNIQUE,      -- "PKG-PRO"
  tier          VARCHAR(16) NOT NULL,             -- starter|pro|enterprise (tak ada 'free' — trial = Starter, lihat §3.4)
  name          VARCHAR(80) NOT NULL,
  tagline       VARCHAR(160),
  status        VARCHAR(16) NOT NULL DEFAULT 'active', -- active|draft|archived
  price_monthly BIGINT NOT NULL,
  price_yearly  BIGINT NOT NULL,
  trial_days    INT NOT NULL DEFAULT 0,
  max_kasir     INT NOT NULL,
  max_outlet    INT NOT NULL,
  max_sku       INT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at    TIMESTAMPTZ                          -- soft-delete: NULL=aktif (lihat §2)
);

CREATE TABLE feature_definitions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key         VARCHAR(60) NOT NULL UNIQUE,         -- "multi_outlet"
  label       VARCHAR(120) NOT NULL,
  description TEXT,
  category    VARCHAR(60)
);

CREATE TABLE paket_features (                      -- M:N paket ↔ fitur
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  paket_id    UUID NOT NULL REFERENCES pakets(id) ON DELETE CASCADE,
  feature_id  UUID NOT NULL REFERENCES feature_definitions(id),
  UNIQUE (paket_id, feature_id)
);
```

> `subscriber_count` per paket = **derivasi** dari `subscriptions` (jangan disimpan; hitung/cache).

### 3.4 `subscriptions` + riwayat

```sql
CREATE TABLE subscriptions (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sub_no         VARCHAR(40) NOT NULL UNIQUE,     -- "SUB-2026-0001"
  owner_id       UUID NOT NULL REFERENCES owners(id),
  paket_id       UUID NOT NULL REFERENCES pakets(id),
  status         VARCHAR(16) NOT NULL,            -- active|trial|past_due|cancelled
  cycle          VARCHAR(16) NOT NULL,            -- monthly|yearly|trial
  start_date     DATE NOT NULL,
  current_period VARCHAR(40),
  next_billing   DATE,
  mrr            BIGINT NOT NULL DEFAULT 0,
  auto_renew     BOOLEAN NOT NULL DEFAULT true,
  payment_method VARCHAR(60),
  total_paid     BIGINT NOT NULL DEFAULT 0,
  months_active  INT NOT NULL DEFAULT 0,
  trial_ends     DATE,
  cancelled_date DATE,
  cancel_reason  TEXT,
  yearly_discount BOOLEAN,
  past_due_amount BIGINT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE subscription_change_log (
  id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sub_id   UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
  event    VARCHAR(120) NOT NULL,
  detail   TEXT,
  actor    VARCHAR(120),
  date     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE billing_history (                    -- dibuat SETELAH invoices (lihat urutan §3.10)
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sub_id    UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
  invoice_id UUID REFERENCES invoices(id),         -- nullable: cycle gagal/expired bisa tanpa invoice
  period    VARCHAR(40),
  amount    BIGINT NOT NULL,
  status    VARCHAR(16) NOT NULL,                 -- paid|failed|expired
  method    VARCHAR(60),
  fail_reason VARCHAR(120),
  date      DATE NOT NULL
);
```

> **Mekanisme trial (tanpa paket "Free").** Trial bukan paket, melainkan **state** subscription yang
> menunjuk paket nyata. Pembelian pertama owner = **trial paket Starter**:
>
> 1. **Signup** → buat `subscriptions` (`paket_id`=Starter, `status='trial'`, `cycle='trial'`,
>    `trial_ends = today + pakets.trial_days`, `mrr=0`, `total_paid=0`) + `owners.status='trial'`,
>    `owners.current_paket_id`=Starter, `owners.trial_ends`. **Belum** ada `invoices`/`payment_transactions`.
> 2. **Selama trial** → fitur penuh paket yang ditrialkan (dari `paket_features`).
> 3. **Trial habis** (cron harian cari `status='trial'` dgn `trial_ends < today`): **convert** → buat
>    `invoices`+`payment_transactions`, `status='active'`, `cycle='monthly'|'yearly'`, `owners.status='active'`;
>    **tak bayar** → `owners.status='suspended'` (POS dibekukan, data tetap). `pakets.trial_days` = lama
>    trial (Starter=14); paket lain `trial_days=0` (langsung bayar).

### 3.5 `invoices`

```sql
CREATE TABLE invoices (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_no   VARCHAR(40) NOT NULL UNIQUE,       -- "INV-2026-0598"
  sub_id       UUID NOT NULL REFERENCES subscriptions(id),
  owner_id     UUID NOT NULL REFERENCES owners(id),
  paket_id     UUID REFERENCES pakets(id),
  amount       BIGINT NOT NULL,
  tax          BIGINT NOT NULL DEFAULT 0,
  total        BIGINT NOT NULL,
  period       VARCHAR(40),
  status       VARCHAR(24) NOT NULL,              -- paid|unpaid|overdue|refunded|partially_refunded
  payment_method VARCHAR(60),
  issued_at    TIMESTAMPTZ NOT NULL,
  due_at       TIMESTAMPTZ
);
```

### 3.6 `payment_transactions` + `refunds`

```sql
CREATE TABLE payment_transactions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pay_no          VARCHAR(40) NOT NULL UNIQUE,    -- "PAY-2026-0588"
  invoice_id      UUID NOT NULL REFERENCES invoices(id),
  sub_id          UUID REFERENCES subscriptions(id),
  owner_id        UUID NOT NULL REFERENCES owners(id),
  amount          BIGINT NOT NULL,
  status          VARCHAR(24) NOT NULL,           -- succeeded|failed|refunded|pending|partially_refunded
  method          VARCHAR(24) NOT NULL,           -- auto_debit|card|bank_transfer|qris|ewallet
  method_label    VARCHAR(60),
  cycle           VARCHAR(16),                    -- monthly|yearly|trial
  attempts        INT NOT NULL DEFAULT 1,
  failure_reason  VARCHAR(40),                    -- insufficient_funds|card_declined|...
  failure_message TEXT,
  refunded_amount BIGINT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  settled_at      TIMESTAMPTZ
);

CREATE TABLE refunds (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  refund_no    VARCHAR(40) NOT NULL UNIQUE,       -- "RFD-2026-0011"
  payment_id   UUID NOT NULL REFERENCES payment_transactions(id),
  invoice_id   UUID NOT NULL REFERENCES invoices(id),
  amount       BIGINT NOT NULL,
  reason       TEXT,
  status       VARCHAR(16) NOT NULL,              -- approved|pending|rejected
  requested_by VARCHAR(120),
  requested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  processed_at TIMESTAMPTZ
);
```

### 3.7 `pending_actions`

```sql
CREATE TABLE pending_actions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action_no     VARCHAR(40) NOT NULL UNIQUE,      -- "PA-2026-0041"
  type          VARCHAR(24) NOT NULL,             -- failed_payment|manual_upgrade|refund_request|downgrade_request|dispute
  sub_id        UUID REFERENCES subscriptions(id),
  owner_id      UUID REFERENCES owners(id),
  reason        TEXT,
  priority      VARCHAR(8) NOT NULL,              -- high|medium|low
  amount        BIGINT,
  attempts      INT,
  target_paket_id  UUID REFERENCES pakets(id),
  current_paket_id UUID REFERENCES pakets(id),
  proof_url     TEXT,
  dispute_id    VARCHAR(60),
  requested_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

> **Analitik platform** (MRR series, signups, paket distribution, churn, recent activity) =
> **query/derivasi** dari tabel di atas — bukan tabel tersendiri (boleh materialized view bila perlu).

### 3.8 RBAC — peran, permission, & pemetaan endpoint

Otorisasi **disimpan di DB**, bukan hardcoded. Definisi **global** ada di `master`; **override
per-kasir** ada di DB Owner (`kasir_permissions`, §4.1).

```sql
CREATE TABLE roles (
  id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code  VARCHAR(16) NOT NULL UNIQUE,        -- label semantik unik: SUPER_ADMIN|OWNER|KASIR
  name  VARCHAR(60) NOT NULL,
  scope VARCHAR(16) NOT NULL                -- platform|tenant
);
-- accounts.role_id → roles.id (FK). `code` hanya label semantik unik untuk seeding/identifikasi.

CREATE TABLE permissions (                   -- katalog permission atomik & granular
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key         VARCHAR(60) NOT NULL UNIQUE,    -- "product:read","transaction:create","cost_price:view"
  label       VARCHAR(120) NOT NULL,
  resource    VARCHAR(40) NOT NULL,          -- product|transaction|outlet|member|shift|...
  action      VARCHAR(24) NOT NULL,          -- read|create|update|delete|cancel|view|apply|manage
  description TEXT
);

CREATE TABLE role_permissions (              -- default permission per peran (baseline)
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id        UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id  UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  UNIQUE (role_id, permission_id)
);

CREATE TABLE endpoint_permissions (          -- ENDPOINT → permission yang dibutuhkan
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  method         VARCHAR(8)  NOT NULL,        -- GET|POST|PUT|PATCH|DELETE
  path_pattern   VARCHAR(160) NOT NULL,       -- "/products","/products/{id}","/transactions/{id}/cancel-request"
  permission_id  UUID NOT NULL REFERENCES permissions(id),
  UNIQUE (method, path_pattern, permission_id)
);
```

**Cara kerja otorisasi (runtime):**

1. Request masuk → cari `endpoint_permissions(method, path_pattern)` → **permission yang dibutuhkan**.
2. Hitung **effective permissions** principal: `role_permissions(account.role_id)` **±** override per-kasir
   (`kasir_permissions`, §4.1) bila role = kasir.
3. Permission dibutuhkan ∈ effective → lanjut; jika tidak → **403**.
4. **Scope tenant** dari JWT (`ownerId`/`tenantDb`) → konek DB Owner + filter data; **field-level**
   (mis. `cost_price:view`) → proyeksi DTO (sembunyikan `harga_beli`).

> Contoh permission: `product:read/write`, `transaction:create`, `transaction:cancel-request`,
> `discount:apply`, `cost_price:view`, `shift-report:view`, `member:manage`; (admin) `owner:manage`,
> `subscription:manage`, `payment:manage`, `paket:manage`.

### 3.9 `document_sequences` — nomor dokumen platform (master)

Penghasil nomor berformat untuk **dokumen platform**: `SUB-2026-0001`, `INV-2026-0598`, `PAY-…`,
`RFD-…`, `PA-…`. Native `SEQUENCE` tak cocok (perlu reset per periode + format) → pakai tabel counter

- upsert atomik. _(DB Owner punya tabel `document_sequences` **tersendiri** untuk dokumen operasional — §4.7.)_

```sql
CREATE TABLE document_sequences (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doc_type   VARCHAR(24) NOT NULL,           -- subscription|invoice|payment|refund|pending_action
  prefix     VARCHAR(20),                    -- prefix kode (mis. 'INV','SUB'); pola boleh memakainya
  period_key VARCHAR(24) NOT NULL,           -- '2026' (tahunan)
  last_no    BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (doc_type, period_key)
);

-- Ambil nomor berikutnya (atomik, aman konkuren):
INSERT INTO document_sequences (doc_type, period_key, last_no)
VALUES ('invoice', '2026', 1)
ON CONFLICT (doc_type, period_key)
DO UPDATE SET last_no = document_sequences.last_no + 1, updated_at = now()
RETURNING last_no;
-- kode = 'INV-' || period_key || '-' || lpad(last_no::text, 4, '0')   → "INV-2026-0001"
```

### 3.10 `payment_gateway_config` & `subscription_payment_methods` — Global Config pembayaran langganan

Konfigurasi pembayaran **langganan SaaS** (platform-wide), diatur super_admin di menu Global Config.
**Semua pembayaran owner→admin lewat gateway (Midtrans)** → terverifikasi otomatis (tanpa cek manual) &
paket auto-aktif. Berbeda dari pembayaran POS in-store per-tenant (DB Owner §4.6). `payment_gateway_config`
= singleton kredensial Midtrans (server key **write-only**, tak pernah dibalikkan API).
`subscription_payment_methods` = channel yang ditawarkan ke owner (VA/QRIS/e-wallet/kartu). Auto-renewal
hanya untuk instrumen tokenizable (kartu/e-wallet); owner menghubungkan akunnya sekali (tanpa akun gateway).

```sql
CREATE TABLE payment_gateway_config (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  singleton   BOOLEAN NOT NULL DEFAULT TRUE,
  provider    VARCHAR(24) NOT NULL DEFAULT 'midtrans',
  enabled     BOOLEAN NOT NULL DEFAULT FALSE,
  environment VARCHAR(12) NOT NULL DEFAULT 'sandbox' CHECK (environment IN ('sandbox','production')),
  server_key  VARCHAR(255),                       -- secret-store; write-only
  client_key  VARCHAR(255),
  merchant_id VARCHAR(60),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (singleton)
);

CREATE TABLE subscription_payment_methods (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  method       VARCHAR(16) NOT NULL CHECK (method IN ('bank_transfer','qris','ewallet','card')),
  label        VARCHAR(60) NOT NULL,
  enabled      BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order   INT NOT NULL DEFAULT 0,
  UNIQUE (method)
);
```

### 3.11 Urutan pembuatan tabel (DB `master`)

Urutan topologis — tabel yang **direferensikan** dibuat lebih dulu. Dengan urutan ini semua FK
dapat dideklarasikan **inline** (tak perlu `ALTER TABLE ADD CONSTRAINT` susulan).

```text
 1. roles                    -- tanpa dependensi
 2. permissions              -- tanpa dependensi
 3. pakets                   -- tanpa dependensi
 4. feature_definitions      -- tanpa dependensi
 5. owners                   → pakets
 6. accounts                 → roles, owners
 7. paket_features           → pakets, feature_definitions
 8. role_permissions         → roles, permissions
 9. endpoint_permissions     → permissions
10. subscriptions            → owners, pakets
11. subscription_change_log  → subscriptions
12. invoices                 → subscriptions, owners, pakets
13. billing_history          → subscriptions, invoices
14. payment_transactions     → invoices, subscriptions, owners
15. refunds                  → payment_transactions, invoices
16. pending_actions          → subscriptions, owners, pakets
17. document_sequences       -- tanpa dependensi
18. payment_gateway_config       -- tanpa dependensi (singleton)
19. subscription_payment_methods -- tanpa dependensi
```

---

## 4. DB Owner (per-tenant) — domain operasional

> Setiap owner punya instance tabel-tabel ini di DB-nya sendiri. **Tak ada kolom `owner_id`** —
> isolasi sudah di tingkat DB (per-tenant).

### 4.1 Identitas & akses

```sql
-- Kasir (anak dari owner). Profil operasional; KREDENSIAL login ada di master.accounts (Opsi B).
CREATE TABLE kasirs (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id          UUID NOT NULL,              -- → master.accounts.id (login terpusat; referensi logis)
  name                VARCHAR(120) NOT NULL,
  email               VARCHAR(160),               -- mirror tampilan (sumber login = accounts)
  phone               VARCHAR(40),
  -- Kredensial login (email + password) ada di master.accounts.password_hash — tanpa PIN.
  status              VARCHAR(16) NOT NULL DEFAULT 'active', -- active|inactive
  -- permission TIDAK lagi kolom boolean — dinormalisasi ke kasir_permissions (RBAC, di bawah)
  avatar              VARCHAR(8),                 -- inisial
  avatar_bg           VARCHAR(9),                 -- hex
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at          TIMESTAMPTZ                 -- soft-delete: NULL=aktif (lihat §2)
);

CREATE TABLE kasir_outlets (                       -- M:N kasir ↔ outlet (outletIds)
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kasir_id  UUID NOT NULL REFERENCES kasirs(id) ON DELETE CASCADE,
  outlet_id UUID NOT NULL REFERENCES outlets(id) ON DELETE CASCADE,
  UNIQUE (kasir_id, outlet_id)
);

-- Override permission per kasir, DI ATAS default role 'kasir' (master.role_permissions).
-- Menggantikan kolom boolean lama (can_cancel, can_discount, can_view_shift_report, can_view_cost_price).
CREATE TABLE kasir_permissions (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kasir_id       UUID NOT NULL REFERENCES kasirs(id) ON DELETE CASCADE,
  permission_id  UUID NOT NULL,                    -- referensi logis lintas-DB → master.permissions.id
  granted        BOOLEAN NOT NULL DEFAULT true,    -- true = tambah, false = cabut dari default role
  UNIQUE (kasir_id, permission_id)
);
-- Pemetaan flag lama → permission. Saat seeding, key di-resolve LANGSUNG ke permission_id
-- (lookup master.permissions: SELECT id FROM permissions WHERE key = ?) — yang disimpan = id:
--   can_cancel            → transaction:cancel-request
--   can_discount          → discount:apply
--   can_view_cost_price   → cost_price:view
--   can_view_shift_report → shift-report:view

CREATE TABLE outlets (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       VARCHAR(120) NOT NULL,
  address    TEXT,
  phone      VARCHAR(40),
  open_time  VARCHAR(5) NOT NULL DEFAULT '08:00',  -- "HH:MM"
  close_time VARCHAR(5) NOT NULL DEFAULT '22:00',
  image_url  TEXT,
  status     VARCHAR(16) NOT NULL DEFAULT 'open', -- open|closed|maintenance|locked
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ                          -- soft-delete: NULL=aktif (lihat §2)
);
```

### 4.2 Katalog produk

```sql
CREATE TABLE categories (
  id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(80) NOT NULL UNIQUE,
  deleted_at TIMESTAMPTZ                            -- soft-delete: NULL=aktif (lihat §2)
);

CREATE TABLE uoms (                                -- satuan
  id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(40) NOT NULL UNIQUE,
  deleted_at TIMESTAMPTZ                            -- soft-delete: NULL=aktif (lihat §2)
);

-- VARIANT-CENTRIC: products = pengelompok saja. SKU/barcode/harga/stok ada di product_variants.
-- Produk simpel = satu varian "Default".
CREATE TABLE products (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name         VARCHAR(160) NOT NULL,
  category_id  UUID REFERENCES categories(id),
  base_uom_id  UUID NOT NULL REFERENCES uoms(id), -- satuan dasar (terkecil) → uoms.id
  status       VARCHAR(16) NOT NULL DEFAULT 'active', -- active|inactive
  deskripsi    TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at   TIMESTAMPTZ                           -- soft-delete: NULL=aktif (lihat §2)
);

-- Varian = unit jual. Pemegang SKU (1:1), harga, dan template stok minimum.
CREATE TABLE product_variants (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id   UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name         VARCHAR(80) NOT NULL,                -- "Default","S","M","Regular"
  sku          VARCHAR(60) NOT NULL UNIQUE,         -- internal 1:1; SERVER-AUTHORITATIVE: di-generate atomik bila input kosong, validasi unik bila diisi (API_CONTRACT "Otoritas SKU")
  harga_jual   BIGINT NOT NULL,
  harga_beli   BIGINT NOT NULL,
  stok_minimum INT NOT NULL DEFAULT 0,              -- template; stok aktual per-outlet (4.3)
  deleted_at   TIMESTAMPTZ                          -- soft-delete: varian dihapus saat edit produk tetap disimpan (direferensikan transaction_items); NULL=aktif (lihat §2)
);

-- Barcode (SDD-MOBILE §12): 1 VARIAN bisa punya BANYAK barcode (EAN/UPC pabrik, per kemasan/supplier).
-- Pindai di mobile → lookup di sini → fallback ke variant.sku / cari manual.
CREATE TABLE product_barcodes (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id UUID NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
  code       VARCHAR(64) NOT NULL UNIQUE,          -- nilai barcode eksternal (EAN/UPC); selaras field DTO `Barcode.code`
  is_primary BOOLEAN NOT NULL DEFAULT false
  -- tepat satu is_primary=true per varian (enforce via partial unique index, lihat §6.2)
);

CREATE TABLE uom_conversions (                     -- 1 [name] = factor × base_uom
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name       VARCHAR(40) NOT NULL,                 -- satuan konversi: TEKS BEBAS per produk (bukan katalog uoms)
  factor     NUMERIC(12,3) NOT NULL,
  harga_jual BIGINT NOT NULL,
  harga_beli BIGINT NOT NULL
);

CREATE TABLE wholesale_prices (                    -- tier grosir per VARIAN
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id UUID NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
  min_qty    INT NOT NULL,
  harga_jual BIGINT NOT NULL
);
```

### 4.3 Stok (per VARIAN × outlet)

```sql
CREATE TABLE product_stock (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id   UUID NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
  outlet_id    UUID NOT NULL REFERENCES outlets(id) ON DELETE CASCADE,
  stok_saat    INT NOT NULL DEFAULT 0,
  stok_minimum INT NOT NULL DEFAULT 0,
  UNIQUE (variant_id, outlet_id)
  -- status (ok|low|empty) = DERIVASI: stok_saat vs stok_minimum
);

CREATE TABLE stock_movements (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type        VARCHAR(16) NOT NULL,               -- in|out|adjustment|transfer|sale
  out_reason  VARCHAR(16),                         -- enum preset (saat type=out): rusak|kadaluarsa|hilang|sample|lainnya
  product_id  UUID NOT NULL REFERENCES products(id),
  variant_id  UUID NOT NULL REFERENCES product_variants(id),
  outlet_id   UUID NOT NULL REFERENCES outlets(id),
  qty         INT NOT NULL,                        -- absolut (selalu positif)
  qty_before  INT NOT NULL,
  qty_after   INT NOT NULL,
  note        TEXT,                                -- keterangan bebas (free text); detail saat out_reason='lainnya'
  actor       VARCHAR(120),                        -- snapshot nama kasir / "Owner" (sengaja BUKAN FK)
  ref_id      UUID,                                -- polimorfik: transaction_id / opname_id → sengaja TANPA FK
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE stock_opnames (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code        VARCHAR(40) UNIQUE,                   -- "OPN-2026-001"; di-assign saat submit via document_sequences (§4.7), NULL saat draft
  outlet_id   UUID NOT NULL REFERENCES outlets(id),
  date        DATE NOT NULL,
  status      VARCHAR(16) NOT NULL DEFAULT 'draft', -- draft|submitted
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE stock_opname_items (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opname_id    UUID NOT NULL REFERENCES stock_opnames(id) ON DELETE CASCADE,
  product_id   UUID NOT NULL REFERENCES products(id),
  variant_id   UUID NOT NULL REFERENCES product_variants(id),
  system_qty   INT NOT NULL,
  physical_qty INT NOT NULL
  -- diff = physical_qty - system_qty (derivasi)
);
```

### 4.4 Member & hutang

```sql
CREATE TABLE member_types (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(80) NOT NULL,
  can_credit  BOOLEAN NOT NULL DEFAULT false,      -- boleh hutang?
  tenor_days  INT NOT NULL DEFAULT 0,              -- tenor kredit (hari); 0 = tanpa kredit
  description TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at  TIMESTAMPTZ                           -- soft-delete: NULL=aktif (lihat §2)
);

CREATE TABLE members (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name           VARCHAR(120) NOT NULL,
  phone          VARCHAR(40),
  email          VARCHAR(160),
  address        TEXT,
  member_type_id UUID NOT NULL REFERENCES member_types(id),
  status         VARCHAR(16) NOT NULL DEFAULT 'active', -- active|inactive
  -- total_debt = DERIVASI dari debt_records (boleh dicache)
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at     TIMESTAMPTZ                        -- soft-delete: NULL=aktif (lihat §2)
);

CREATE TABLE debt_records (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id      UUID NOT NULL REFERENCES members(id),
  type           VARCHAR(8) NOT NULL,             -- debt|payment
  amount         BIGINT NOT NULL,
  note           TEXT,
  transaction_id UUID REFERENCES transactions(id),
  kasir_id       UUID REFERENCES kasirs(id),
  outstanding    BIGINT,                          -- sisa hutang (hanya type 'debt'); berkurang saat dibayar
  status         VARCHAR(8),                      -- open|partial|paid (hanya type 'debt')
  due_date       DATE,                            -- jatuh tempo (dari member_types.tenor_days)
  method         VARCHAR(16),                     -- metode bayar (hanya type 'payment')
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### 4.5 Shift & transaksi (POS)

**`terminals`** — registrasi **device** per outlet untuk segmen pembeda kode dokumen. Tiap **device
fisik** = satu terminal di sebuah outlet (**bukan** per kasir: 1 device bisa dipakai banyak kasir,
1 kasir bisa pindah device). `code` urut per outlet (`"01"`,`"02"`) jadi segmen di `SH-`/`TRX-` agar
unik lintas-device (§4.7). Device meng-_claim_ via **fingerprint** (idempoten): fingerprint sama →
terminal sama. Lihat `POST /terminals/claim` (API_CONTRACT §kasir).

```sql
CREATE TABLE terminals (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  outlet_id          UUID NOT NULL REFERENCES outlets(id),
  code               VARCHAR(8) NOT NULL,             -- "01","02" urut per outlet (document_sequences doc_type='terminal', period_key=outlet_id)
  device_fingerprint VARCHAR(128) NOT NULL,           -- id instalasi device (stabil per-app-install)
  label              VARCHAR(60),                     -- opsional ("Kasir Depan")
  registered_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen_at       TIMESTAMPTZ,
  UNIQUE (outlet_id, code),
  UNIQUE (outlet_id, device_fingerprint)
);

CREATE TABLE shifts (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code         VARCHAR(40) NOT NULL UNIQUE,          -- "SH-01-160626-001"; device-authoritative (§4.7), BE simpan apa adanya
  kasir_id     UUID NOT NULL REFERENCES kasirs(id),
  outlet_id    UUID NOT NULL REFERENCES outlets(id),
  opened_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  closed_at    TIMESTAMPTZ,
  kas_awal     BIGINT NOT NULL DEFAULT 0,
  kas_akhir    BIGINT,
  selisih      BIGINT,
  status       VARCHAR(16) NOT NULL DEFAULT 'active', -- active|closed
  -- txn_count, total_omzet = DERIVASI dari transactions
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE transactions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code          VARCHAR(40) NOT NULL UNIQUE,      -- "TRX-01-20260524-001"; device-authoritative (§4.7), BE simpan apa adanya
  outlet_id     UUID NOT NULL REFERENCES outlets(id),
  kasir_id      UUID NOT NULL REFERENCES kasirs(id),
  shift_id      UUID NOT NULL REFERENCES shifts(id),
  member_id     UUID REFERENCES members(id),      -- nullable (non-member)
  discount_id   UUID REFERENCES discounts(id),    -- promo diterapkan (opsional); nominal = snapshot di kolom discount
  subtotal      BIGINT NOT NULL,
  discount      BIGINT NOT NULL DEFAULT 0,
  tax           BIGINT NOT NULL DEFAULT 0,
  total         BIGINT NOT NULL,
  method        VARCHAR(16) NOT NULL,             -- tunai|qris|transfer (konfig per tenant di payment_methods; bukan FK)
  status        VARCHAR(20) NOT NULL DEFAULT 'completed', -- completed|cancel_requested|cancelled
  cancel_reason TEXT,
  cancelled_at  TIMESTAMPTZ,                       -- waktu final pembatalan (status cancelled)
  idempotency_key UUID UNIQUE,                     -- dedup transaksi offline (SDD-MOBILE §7)
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE transaction_items (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
  product_id    UUID REFERENCES products(id),
  variant_id    UUID NOT NULL REFERENCES product_variants(id), -- unit jual = varian
  product_name  VARCHAR(160) NOT NULL,            -- snapshot
  variant_name  VARCHAR(160),                     -- snapshot nama varian (opsional)
  qty           INT NOT NULL,
  unit          VARCHAR(40) NOT NULL,             -- snapshot satuan terjual
  harga_jual    BIGINT NOT NULL,                  -- snapshot harga efektif (tier/member terhitung)
  harga_beli    BIGINT NOT NULL,                  -- snapshot HPP
  subtotal      BIGINT NOT NULL,
  uom_conversion_id UUID REFERENCES uom_conversions(id), -- satuan konversi terjual (opsional)
  note          TEXT                              -- catatan per-baris (snapshot)
);
```

### 4.6 Keuangan, promo, setting

```sql
CREATE TABLE expenses (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category    VARCHAR(20) NOT NULL,               -- sewa|listrik_air|gaji|bahan_baku|marketing|peralatan|lainnya
  description TEXT,
  amount      BIGINT NOT NULL,
  date        DATE NOT NULL,
  outlet_id   UUID REFERENCES outlets(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at  TIMESTAMPTZ                           -- soft-delete: NULL=aktif (lihat §2)
);

CREATE TABLE other_incomes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source      VARCHAR(120) NOT NULL,
  description TEXT,
  amount      BIGINT NOT NULL,
  date        DATE NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at  TIMESTAMPTZ                           -- soft-delete: NULL=aktif (lihat §2)
);

CREATE TABLE discounts (                           -- promo
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name         VARCHAR(120) NOT NULL,
  type         VARCHAR(12) NOT NULL,              -- percentage|fixed
  value        BIGINT NOT NULL,                   -- % atau rupiah (sesuai type)
  min_purchase BIGINT NOT NULL DEFAULT 0,
  is_active    BOOLEAN NOT NULL DEFAULT true,
  deleted_at   TIMESTAMPTZ                          -- soft-delete: NULL=aktif (lihat §2)
);

-- Setting bisnis: 1 baris per tenant (singleton)
CREATE TABLE business_settings (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  singleton     BOOLEAN NOT NULL DEFAULT true UNIQUE CHECK (singleton), -- penjaga: hanya 1 baris
  business_name VARCHAR(160),
  owner_name    VARCHAR(120),
  email         VARCHAR(160),
  phone         VARCHAR(40),
  address       TEXT,
  logo_url      TEXT,
  npwp          VARCHAR(40),
  -- pajak (PPN) — dinamis: persentase atau nominal tetap
  ppn_enabled   BOOLEAN NOT NULL DEFAULT false,
  ppn_mode      VARCHAR(12) NOT NULL DEFAULT 'percentage', -- percentage|fixed
  ppn_rate      NUMERIC(5,2) NOT NULL DEFAULT 0,           -- dipakai saat mode=percentage (%)
  ppn_amount    BIGINT NOT NULL DEFAULT 0,                 -- dipakai saat mode=fixed (Rp/transaksi)
  ppn_included  BOOLEAN NOT NULL DEFAULT false,            -- harga sudah termasuk PPN?
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE payment_methods (                     -- konfigurasi metode bayar per tenant (semua MANUAL)
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  method       VARCHAR(16) NOT NULL,              -- tunai|qris|transfer
  label        VARCHAR(60) NOT NULL,
  is_enabled   BOOLEAN NOT NULL DEFAULT true,
  qris_image_url    TEXT,                          -- gambar QRIS statis
  transfer_accounts JSONB NOT NULL DEFAULT '[]'    -- [{bankName,accountNumber,accountHolder}, ...]
);
```

### 4.7 `document_sequences` — nomor dokumen sisi-server (per DB Owner)

**Tiap DB Owner punya tabel ini sendiri** → nomor **terisolasi per-owner** (mis. `SKU` owner A
tak tercampur owner B). Melayani dokumen yang **dibuat di server** (online), mis. `sku`, `stock_opname`.

> **Penting — kode operasional device (`transactions.code`, `shifts.code`) BUKAN dari tabel ini.**
> Karena kasir **online-first + fallback offline** dan struk dicetak saat offline, kode operasional
> bersifat **device-authoritative**: device membuat kode FINAL dari `document_sequences` **lokal
> (SQLite)** lalu BE **menyimpannya apa adanya** (dedup via `Idempotency-Key`), **tidak renumber** —
> agar kode di struk tak pernah berubah. Keunikan lintas-device dijamin **segmen terminal/kasir**.
> Format: `{PREFIX}-{terminal}-{periode}-{NNN}` → `TRX-01-20260524-001`, `SH-01-240526-001`.

```sql
CREATE TABLE document_sequences (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doc_type   VARCHAR(24) NOT NULL,           -- sku|stock_opname|... (dibuat server; milik owner ini)
  prefix     VARCHAR(20),                    -- prefix kode (mis. 'SKU','OPN'); pola boleh memakainya
  period_key VARCHAR(24) NOT NULL,           -- '20260524' (harian) / '2026' (tahunan) / 'all' (running, mis. SKU)
  last_no    BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (doc_type, period_key)
);
```

| `doc_type`       | Kode                          | `period_key`                 | Reset           | Sumber             |
| ---------------- | ----------------------------- | ---------------------------- | --------------- | ------------------ |
| `sku`            | `SKU-00001`                   | `'all'` (atau kode kategori) | tidak (running) | server             |
| `stock_opname`   | `OPN-2026-001`                | `'2026'`                     | tahunan         | server             |
| _(dokumen lain)_ | …                             | sesuai kebutuhan             | …               | server             |
| `transaction`    | `TRX-{terminal}-YYYYMMDD-NNN` | —                            | harian          | **device** (lokal) |
| `shift`          | `SH-{terminal}-DDMMYY-NNN`    | —                            | harian          | **device** (lokal) |

```sql
-- Pola ambil nomor (atomik, aman konkuren) — ganti doc_type & period_key sesuai dokumen:
INSERT INTO document_sequences (doc_type, period_key, last_no)
VALUES ('sku', 'all', 1)
ON CONFLICT (doc_type, period_key)
DO UPDATE SET last_no = document_sequences.last_no + 1, updated_at = now()
RETURNING last_no;
-- SKU → ('sku','all') → 'SKU-'||lpad(last_no::text,5,'0')   → "SKU-00001"  (endpoint generate-sku)
```

> `products.sku` (§4.2) & dokumen server lain diisi dari tabel ini. `transactions.code` (§4.5) &
> `shifts.code` = **device-authoritative** (lihat catatan di atas; BE simpan apa adanya). Bila perlu
> sequence **per-outlet** di sisi server, sertakan outlet di `period_key` (mis. `'<outlet_id>-20260524'`).

### 4.8 Urutan pembuatan tabel (DB Owner)

Urutan topologis untuk **tiap** DB Owner saat provisioning. Semua FK bisa inline. (`kasir_permissions.permission_id`
adalah referensi **logis** lintas-DB ke `master.permissions.id`, jadi tak ikut menentukan urutan.)

```text
 1. outlets               -- tanpa dependensi
 2. kasirs                -- tanpa dependensi (account_id = ref logis ke master.accounts)
 3. categories            -- tanpa dependensi
 4. uoms                  -- tanpa dependensi
 5. member_types          -- tanpa dependensi
 6. kasir_outlets         → kasirs, outlets
 7. kasir_permissions     → kasirs
 8. products              → categories, uoms
 9. product_variants      → products
10. product_barcodes      → products, product_variants
11. uom_conversions       → products
12. wholesale_prices      → products, product_variants
13. product_stock         → products, outlets
14. stock_movements       → products, outlets
15. stock_opnames         → outlets
16. stock_opname_items    → stock_opnames, products
17. members               → member_types
18. discounts             -- tanpa dependensi (dibuat sebelum transactions; di-FK dari sana)
18b. terminals            → outlets
19. shifts                → kasirs, outlets
20. transactions          → outlets, kasirs, shifts, members, discounts
21. transaction_items     → transactions, products, product_variants
22. debt_records          → members, transactions, kasirs
23. expenses              → outlets
24. other_incomes         -- tanpa dependensi
25. payment_methods       -- tanpa dependensi
26. business_settings     -- tanpa dependensi
27. document_sequences    -- tanpa dependensi
```

---

## 5. Relasi lintas-DB (logis)

**master → Owner DB:**

| Dari (master)                                        | Ke (Owner DB)                        | Sifat                                                      |
| ---------------------------------------------------- | ------------------------------------ | ---------------------------------------------------------- |
| `accounts.owner_id` → `owners.db_name`               | seluruh DB Owner                     | routing koneksi dari JWT; **bukan FK**                     |
| `accounts.kasir_ref`                                 | `<owner_db>.kasirs.id`               | tautan akun↔profil kasir; referensi **logis** lintas-DB    |
| `subscriptions.owner_id` + `owners.current_paket_id` | batas paket (`max_kasir/outlet/sku`) | divalidasi **application layer** saat provisioning/operasi |

**Owner DB → master** (kolom UUID **tanpa FK fisik**, di-resolve di application layer):

| Dari (Owner DB)                   | Ke (master)             | Sifat                                   |
| --------------------------------- | ----------------------- | --------------------------------------- |
| `kasirs.account_id`               | `master.accounts.id`    | identitas/login kasir; **bukan FK**     |
| `kasir_permissions.permission_id` | `master.permissions.id` | katalog permission global; **bukan FK** |

> Penegakan batas paket (mis. jumlah kasir/outlet/SKU) terjadi di **application layer** Spring Boot
> (baca paket dari DB `master`, validasi terhadap DB Owner), bukan FK lintas-DB.

---

## 6. Indeks eksplisit

> `PRIMARY KEY` & `UNIQUE` sudah otomatis membuat indeks (mis. `email`, `db_name`, `code`, `sku`,
> `barcode`, `*_no`, `idempotency_key`). Daftar di bawah = **indeks tambahan** untuk FK & kolom filter.

### 6.1 DB `master`

```sql
-- accounts
CREATE INDEX idx_accounts_owner_id   ON accounts(owner_id);
CREATE INDEX idx_accounts_role       ON accounts(role_id);
-- owners
CREATE INDEX idx_owners_status       ON owners(status);
CREATE INDEX idx_owners_paket        ON owners(current_paket_id);
-- pakets
CREATE INDEX idx_pakets_status_tier  ON pakets(status, tier);
-- subscriptions
CREATE INDEX idx_subs_owner          ON subscriptions(owner_id);
CREATE INDEX idx_subs_paket          ON subscriptions(paket_id);
CREATE INDEX idx_subs_status         ON subscriptions(status);
CREATE INDEX idx_subs_next_billing   ON subscriptions(next_billing);
CREATE INDEX idx_changelog_sub       ON subscription_change_log(sub_id);
CREATE INDEX idx_billing_sub         ON billing_history(sub_id);
CREATE INDEX idx_billing_invoice     ON billing_history(invoice_id);
-- invoices / payments / refunds
CREATE INDEX idx_invoices_owner      ON invoices(owner_id);
CREATE INDEX idx_invoices_status_due ON invoices(status, due_at);
CREATE INDEX idx_pay_invoice         ON payment_transactions(invoice_id);
CREATE INDEX idx_pay_owner_created   ON payment_transactions(owner_id, created_at DESC);
CREATE INDEX idx_pay_status          ON payment_transactions(status);
CREATE INDEX idx_refunds_payment     ON refunds(payment_id);
-- pending actions
CREATE INDEX idx_pa_owner            ON pending_actions(owner_id);
CREATE INDEX idx_pa_type_priority    ON pending_actions(type, priority);
```

### 6.2 DB Owner (per-tenant)

```sql
-- identitas & outlet
CREATE INDEX idx_kasirs_account      ON kasirs(account_id);
CREATE INDEX idx_kasirs_status       ON kasirs(status);
CREATE INDEX idx_kasir_outlets_outlet ON kasir_outlets(outlet_id);   -- arah balik
CREATE INDEX idx_outlets_status      ON outlets(status);
-- katalog
CREATE INDEX idx_products_category   ON products(category_id);
CREATE INDEX idx_products_uom        ON products(base_uom_id);
CREATE INDEX idx_products_status     ON products(status);
CREATE INDEX idx_variants_product    ON product_variants(product_id);
CREATE INDEX idx_barcodes_variant    ON product_barcodes(variant_id);
CREATE UNIQUE INDEX idx_barcode_primary ON product_barcodes(variant_id) WHERE is_primary; -- tepat 1 primary/varian
CREATE INDEX idx_uomconv_product     ON uom_conversions(product_id);
CREATE INDEX idx_wholesale_variant   ON wholesale_prices(variant_id);
-- stok
CREATE INDEX idx_stock_variant       ON product_stock(variant_id);    -- arah balik dari PK
CREATE INDEX idx_stock_outlet        ON product_stock(outlet_id);
CREATE INDEX idx_stockmov_variant    ON stock_movements(variant_id, created_at DESC);
CREATE INDEX idx_stockmov_outlet     ON stock_movements(outlet_id);
CREATE INDEX idx_opname_outlet_date  ON stock_opnames(outlet_id, date);
CREATE INDEX idx_opnameitem_opname   ON stock_opname_items(opname_id);
-- member & hutang
CREATE INDEX idx_members_type        ON members(member_type_id);
CREATE INDEX idx_members_status      ON members(status);
CREATE INDEX idx_debt_member         ON debt_records(member_id);
CREATE INDEX idx_debt_txn            ON debt_records(transaction_id);
-- shift & transaksi (paling sering difilter)
CREATE INDEX idx_shifts_kasir        ON shifts(kasir_id);
CREATE INDEX idx_shifts_outlet_status ON shifts(outlet_id, status);
CREATE INDEX idx_txn_shift           ON transactions(shift_id);
CREATE INDEX idx_txn_outlet_created  ON transactions(outlet_id, created_at DESC);
CREATE INDEX idx_txn_kasir           ON transactions(kasir_id);
CREATE INDEX idx_txn_discount        ON transactions(discount_id);
CREATE INDEX idx_txn_status          ON transactions(status);
CREATE INDEX idx_txnitem_txn         ON transaction_items(transaction_id);
CREATE INDEX idx_txnitem_product     ON transaction_items(product_id);
-- keuangan & promo
CREATE INDEX idx_expenses_date       ON expenses(date);
CREATE INDEX idx_incomes_date        ON other_incomes(date);
CREATE INDEX idx_discounts_active    ON discounts(is_active);
```

### 6.3 Optimasi pencarian & query cepat

**Pencarian teks (nama produk/member, autocomplete)** — ekstensi `pg_trgm` + GIN (cepat untuk `ILIKE '%kata%'`):

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX idx_products_name_trgm ON products USING gin (name gin_trgm_ops);
CREATE INDEX idx_members_name_trgm  ON members  USING gin (name gin_trgm_ops);
CREATE INDEX idx_members_phone      ON members (phone);
-- Lookup kasir: code (barcode) & sku sudah UNIQUE (B-tree) → O(log n). Scan barcode = idx product_barcodes(code).
```

**Partial index (subset "panas" yang sering difilter)** — index lebih kecil & cepat:

```sql
CREATE INDEX idx_products_active    ON products (category_id, name) WHERE status = 'active' AND deleted_at IS NULL;
CREATE INDEX idx_stock_low          ON product_stock (outlet_id)    WHERE stok_saat <= stok_minimum;
CREATE INDEX idx_shifts_active      ON shifts (outlet_id)           WHERE status = 'active';
CREATE INDEX idx_txn_pending_cancel ON transactions (created_at DESC) WHERE status = 'cancel_requested';
```

**Soft-delete (`deleted_at`)** — karena semua query list menyaring `deleted_at IS NULL` (§2), tambahkan
predikat itu pada partial index daftar tabel ber-soft-delete. Untuk `UNIQUE` yang harus tetap berlaku
hanya pada baris aktif (mis. agar nama/SKU bekas terhapus bisa dipakai ulang), gunakan **partial unique index**:

```sql
-- contoh: nama kategori unik hanya di antara baris aktif
CREATE UNIQUE INDEX idx_categories_name_active ON categories (name) WHERE deleted_at IS NULL;
-- (terapkan pola sama untuk uoms.name, product_variants.sku, dst. bila reuse nilai bekas-hapus diinginkan)
```

**Composite untuk list + filter + sort (pagination)** — urutan kolom cocokkan dengan query:

```sql
CREATE INDEX idx_txn_outlet_status_created ON transactions (outlet_id, status, created_at DESC);
CREATE INDEX idx_txn_shift_created         ON transactions (shift_id, created_at DESC);
CREATE INDEX idx_stockmov_prod_outlet_time ON stock_movements (product_id, outlet_id, created_at DESC);
-- covering (INCLUDE) → index-only scan untuk daftar produk tanpa sentuh heap:
CREATE INDEX idx_products_list ON products (status, category_id) INCLUDE (name);
```

**Tabel append-only besar (riwayat)** — **BRIN** pada `created_at` (index sangat kecil, ideal rentang waktu):

```sql
CREATE INDEX idx_txn_created_brin      ON transactions    USING brin (created_at);
CREATE INDEX idx_stockmov_created_brin ON stock_movements USING brin (created_at);
```

**Catatan performa:**

- **Per-tenant DB = dataset kecil per owner** → pencarian inheren cepat. Pakai **connection pool per tenant** (mis. HikariCP per `db_name` / pool router) agar koneksi efisien.
- Agregat berat (omzet/laporan, MRR platform) → **materialized view** + refresh terjadwal, bukan query mentah tiap request.
- `autovacuum` aktif + `ANALYZE` rutin; verifikasi rencana dengan `EXPLAIN (ANALYZE, BUFFERS)`.
- Hindari `SELECT *` pada list — ambil kolom seperlunya agar index-only scan efektif.

---

## 7. Tipe enum: ENUM Postgres vs `VARCHAR` + `CHECK`

| Aspek               | Native `ENUM`                                                                         | `VARCHAR` + `CHECK` (rekomendasi)      |
| ------------------- | ------------------------------------------------------------------------------------- | -------------------------------------- |
| Type-safety         | kuat (di DB)                                                                          | via constraint                         |
| Ubah nilai          | sulit — `ADD VALUE` hanya menambah di akhir; **hapus/urut-ulang** butuh migrasi berat | mudah — drop/replace `CHECK`           |
| Per-tenant DB       | tipe harus dibuat **di tiap DB Owner** → lebih banyak migrasi                         | tak ada tipe global; cukup constraint  |
| ORM (JPA/Hibernate) | perlu mapping khusus                                                                  | map langsung ke `String`/`@Enumerated` |
| Penyimpanan         | sangat ringkas                                                                        | sedikit lebih besar                    |

**Keputusan: `VARCHAR` + `CHECK`** untuk semua enum (status, type, method, dll.) — karena nilai
**berkembang** seiring produk dan kita pakai **database-per-tenant** (native ENUM = beban migrasi di
setiap DB). Native `ENUM` hanya dipertimbangkan untuk himpunan yang benar-benar stabil.

```sql
-- A) VARCHAR + CHECK (dipakai di skema ini)
status VARCHAR(20) NOT NULL DEFAULT 'completed'
  CHECK (status IN ('completed','cancel_requested','cancelled'));

-- B) Native ENUM (alternatif, TIDAK dipakai default)
CREATE TYPE transaction_status AS ENUM ('completed','cancel_requested','cancelled');
-- ... status transaction_status NOT NULL DEFAULT 'completed'
```

> Komentar `-- a|b|c` di tiap kolom enum pada §3–§4 dimaksudkan menjadi `CHECK (... IN (...))` saat DDL final.

---

## 8. Slugify `db_name` (nama DB Owner)

Aturan: `db_name = slug(nama_owner) + "_" + slug(nama_bisnis)`. Karena dipakai langsung pada
`CREATE DATABASE`, **wajib divalidasi ketat** (whitelist) untuk cegah SQL injection & nama tak valid.

**Aturan slug:**

1. lowercase + transliterasi ke ASCII (buang aksen: `é→e`, `&→_`).
2. ganti semua non-`[a-z0-9]` jadi `_`; rapatkan `_` beruntun; trim `_` di ujung.
3. pastikan **diawali huruf** (prefix `t_` bila perlu — identifier Postgres tak boleh diawali angka).
4. batasi **≤63 byte** (batas identifier Postgres); bila lebih → potong lalu tambah `_` + 6 hex hash.
5. jamin unik (`owners.db_name UNIQUE`): bila bentrok, tambah `_2`, `_3`, … atau hash pendek.

**Contoh:**
| Owner | Bisnis | `db_name` |
|---|---|---|
| Budi Santoso | Toko Berkah | `budi_santoso_toko_berkah` |
| Siti Aminah | Warung Maju Jaya | `siti_aminah_warung_maju_jaya` |
| José Ramírez | Tokó & Café | `jose_ramirez_toko_cafe` |
| (nama sangat panjang >63) | … | `…dipotong…_a1b2c3` |
| Budi Santoso | Toko Berkah _(duplikat)_ | `budi_santoso_toko_berkah_2` |

**Contoh implementasi (Java/Spring):**

```java
static String slugify(String s) {
  String ascii = Normalizer.normalize(s, Normalizer.Form.NFD)
      .replaceAll("\\p{M}+", "");                 // buang diakritik
  String slug = ascii.toLowerCase()
      .replaceAll("[^a-z0-9]+", "_")              // non-alnum → _
      .replaceAll("^_+|_+$", "");                 // trim _
  return slug.isEmpty() ? "x" : slug;
}

static String ownerDbName(String owner, String business) {
  String base = slugify(owner) + "_" + slugify(business);
  if (!Character.isLetter(base.charAt(0))) base = "t_" + base;
  if (base.length() > 63) {                        // batas Postgres
    String h = Integer.toHexString(base.hashCode()).replace("-", "");
    base = base.substring(0, 56) + "_" + h.substring(0, Math.min(6, h.length()));
  }
  return base;                                      // cek unik vs owners.db_name → tambah sufiks bila perlu
}
```

> **Keamanan:** sebelum `CREATE DATABASE`, validasi ulang `db_name` dengan regex `^[a-z][a-z0-9_]{0,62}$`.
> Identifier tak bisa di-_parameterize_ di SQL — hanya boleh dari whitelist ini.

---
