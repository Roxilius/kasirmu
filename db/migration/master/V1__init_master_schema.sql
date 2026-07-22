-- =====================================================================
-- KasirMu — DB `master` (Platform/Admin + Identitas login terpusat)
-- Flyway migration V1: skema awal (tabel + constraint)
-- Urutan tabel mengikuti DB-SCHEMA.md §3.10 (topologis: yang direferensikan dulu).
-- Enum = VARCHAR + CHECK (DB-SCHEMA.md §7). PK = UUID di semua tabel.
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;   -- gen_random_uuid()

-- 1. roles -----------------------------------------------------------
CREATE TABLE roles (
  id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code  VARCHAR(16) NOT NULL UNIQUE,            -- super_admin|owner|kasir (label semantik)
  name  VARCHAR(60) NOT NULL,
  scope VARCHAR(16) NOT NULL CHECK (scope IN ('platform','tenant'))
);

-- 2. permissions -----------------------------------------------------
CREATE TABLE permissions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key         VARCHAR(60) NOT NULL UNIQUE,      -- "product:read","transaction:create"
  label       VARCHAR(120) NOT NULL,
  resource    VARCHAR(40) NOT NULL,
  action      VARCHAR(24) NOT NULL,
  description TEXT
);

-- 3. pakets ----------------------------------------------------------
CREATE TABLE pakets (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code          VARCHAR(40) NOT NULL UNIQUE,    -- "PKG-PRO"
  tier          VARCHAR(16) NOT NULL CHECK (tier IN ('starter','pro','enterprise')), -- tak ada 'free': trial = Starter
  name          VARCHAR(80) NOT NULL,
  tagline       VARCHAR(160),
  status        VARCHAR(16) NOT NULL DEFAULT 'active' CHECK (status IN ('active','draft','archived')),
  price_monthly BIGINT NOT NULL,
  price_yearly  BIGINT NOT NULL,
  trial_days    INT NOT NULL DEFAULT 0,
  max_kasir     INT NOT NULL,
  max_outlet    INT NOT NULL,
  max_sku       INT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at    TIMESTAMPTZ                          -- soft-delete: NULL=aktif (§2)
);

-- 4. feature_definitions ---------------------------------------------
CREATE TABLE feature_definitions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key         VARCHAR(60) NOT NULL UNIQUE,      -- "multi_outlet"
  label       VARCHAR(120) NOT NULL,
  description TEXT,
  category    VARCHAR(60)
);

-- 5. owners ----------------------------------------------------------
CREATE TABLE owners (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name             VARCHAR(120) NOT NULL,
  email            VARCHAR(160) NOT NULL,
  business         VARCHAR(160) NOT NULL,
  biz_type         VARCHAR(80)  NOT NULL,
  city             VARCHAR(80),
  phone            VARCHAR(40),
  nik              VARCHAR(32),
  status           VARCHAR(16) NOT NULL DEFAULT 'trial' CHECK (status IN ('active','trial','suspended','past_due')),
  current_paket_id UUID REFERENCES pakets(id),
  trial_ends       DATE,
  db_name          VARCHAR(63) NOT NULL UNIQUE, -- slug nama_owner+nama_bisnis; nama DB Owner
  joined_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at       TIMESTAMPTZ                  -- soft-delete: NULL=aktif (§2)
);

-- 6. accounts (identitas & login terpusat semua role) ----------------
CREATE TABLE accounts (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         VARCHAR(160) NOT NULL UNIQUE,
  phone         VARCHAR(40) UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role_id       UUID NOT NULL REFERENCES roles(id),
  owner_id      UUID REFERENCES owners(id),     -- NULL utk super_admin
  kasir_ref     UUID,                            -- ref LOGIS lintas-DB → <owner_db>.kasirs.id (BUKAN FK fisik)
  status        VARCHAR(16) NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. paket_features (M:N) --------------------------------------------
CREATE TABLE paket_features (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  paket_id    UUID NOT NULL REFERENCES pakets(id) ON DELETE CASCADE,
  feature_id  UUID NOT NULL REFERENCES feature_definitions(id),
  UNIQUE (paket_id, feature_id)
);

-- 8. role_permissions (baseline RBAC) --------------------------------
CREATE TABLE role_permissions (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role_id        UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id  UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  UNIQUE (role_id, permission_id)
);

-- 9. endpoint_permissions --------------------------------------------
CREATE TABLE endpoint_permissions (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  method         VARCHAR(8)  NOT NULL CHECK (method IN ('GET','POST','PUT','PATCH','DELETE')),
  path_pattern   VARCHAR(160) NOT NULL,
  permission_id  UUID NOT NULL REFERENCES permissions(id),
  UNIQUE (method, path_pattern, permission_id)
);

-- 10. subscriptions --------------------------------------------------
CREATE TABLE subscriptions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sub_no          VARCHAR(40) NOT NULL UNIQUE,  -- "SUB-2026-0001"
  owner_id        UUID NOT NULL REFERENCES owners(id),
  paket_id        UUID NOT NULL REFERENCES pakets(id),
  status          VARCHAR(16) NOT NULL CHECK (status IN ('active','trial','past_due','cancelled')),
  cycle           VARCHAR(16) NOT NULL CHECK (cycle IN ('monthly','yearly','trial')),
  start_date      DATE NOT NULL,
  current_period  VARCHAR(40),
  next_billing    DATE,
  mrr             BIGINT NOT NULL DEFAULT 0,
  auto_renew      BOOLEAN NOT NULL DEFAULT true,
  payment_method  VARCHAR(60),
  total_paid      BIGINT NOT NULL DEFAULT 0,
  months_active   INT NOT NULL DEFAULT 0,
  trial_ends      DATE,
  cancelled_date  DATE,
  cancel_reason   TEXT,
  yearly_discount BOOLEAN,
  past_due_amount BIGINT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 11. subscription_change_log ----------------------------------------
CREATE TABLE subscription_change_log (
  id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sub_id UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
  event  VARCHAR(120) NOT NULL,
  detail TEXT,
  actor  VARCHAR(120),
  date   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 12. invoices -------------------------------------------------------
CREATE TABLE invoices (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_no     VARCHAR(40) NOT NULL UNIQUE,   -- "INV-2026-0598"
  sub_id         UUID NOT NULL REFERENCES subscriptions(id),
  owner_id       UUID NOT NULL REFERENCES owners(id),
  paket_id       UUID REFERENCES pakets(id),
  amount         BIGINT NOT NULL,
  tax            BIGINT NOT NULL DEFAULT 0,
  total          BIGINT NOT NULL,
  period         VARCHAR(40),
  status         VARCHAR(24) NOT NULL CHECK (status IN ('paid','unpaid','overdue','refunded','partially_refunded')),
  payment_method VARCHAR(60),
  issued_at      TIMESTAMPTZ NOT NULL,
  due_at         TIMESTAMPTZ
);

-- 13. billing_history (riwayat tagihan per cycle; dibuat setelah invoices) -
CREATE TABLE billing_history (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sub_id      UUID NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
  invoice_id  UUID REFERENCES invoices(id),       -- nullable: cycle gagal/expired bisa tanpa invoice
  period      VARCHAR(40),
  amount      BIGINT NOT NULL,
  status      VARCHAR(16) NOT NULL CHECK (status IN ('paid','failed','expired')),
  method      VARCHAR(60),
  fail_reason VARCHAR(120),
  date        DATE NOT NULL
);

-- 14. payment_transactions -------------------------------------------
CREATE TABLE payment_transactions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pay_no          VARCHAR(40) NOT NULL UNIQUE,  -- "PAY-2026-0588"
  invoice_id      UUID NOT NULL REFERENCES invoices(id),
  sub_id          UUID REFERENCES subscriptions(id),
  owner_id        UUID NOT NULL REFERENCES owners(id),
  amount          BIGINT NOT NULL,
  status          VARCHAR(24) NOT NULL CHECK (status IN ('succeeded','failed','refunded','pending','partially_refunded')),
  method          VARCHAR(24) NOT NULL CHECK (method IN ('auto_debit','card','bank_transfer','qris','ewallet')),
  method_label    VARCHAR(60),
  cycle           VARCHAR(16) CHECK (cycle IS NULL OR cycle IN ('monthly','yearly','trial')),
  attempts        INT NOT NULL DEFAULT 1,
  failure_reason  VARCHAR(40),
  failure_message TEXT,
  refunded_amount BIGINT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  settled_at      TIMESTAMPTZ
);

-- 15. refunds --------------------------------------------------------
CREATE TABLE refunds (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  refund_no    VARCHAR(40) NOT NULL UNIQUE,     -- "RFD-2026-0011"
  payment_id   UUID NOT NULL REFERENCES payment_transactions(id),
  invoice_id   UUID NOT NULL REFERENCES invoices(id),
  amount       BIGINT NOT NULL,
  reason       TEXT,
  status       VARCHAR(16) NOT NULL CHECK (status IN ('approved','pending','rejected')),
  requested_by VARCHAR(120),
  requested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  processed_at TIMESTAMPTZ
);

-- 16. pending_actions ------------------------------------------------
CREATE TABLE pending_actions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action_no        VARCHAR(40) NOT NULL UNIQUE, -- "PA-2026-0041"
  type             VARCHAR(24) NOT NULL CHECK (type IN ('failed_payment','manual_upgrade','refund_request','downgrade_request','dispute')),
  sub_id           UUID REFERENCES subscriptions(id),
  owner_id         UUID REFERENCES owners(id),
  reason           TEXT,
  priority         VARCHAR(8) NOT NULL CHECK (priority IN ('high','medium','low')),
  amount           BIGINT,
  attempts         INT,
  target_paket_id  UUID REFERENCES pakets(id),
  current_paket_id UUID REFERENCES pakets(id),
  proof_url        TEXT,
  dispute_id       VARCHAR(60),
  requested_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 17. document_sequences (nomor dokumen platform) --------------------
CREATE TABLE document_sequences (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doc_type   VARCHAR(24) NOT NULL,              -- subscription|invoice|payment|refund|pending_action
  prefix     VARCHAR(20),                       -- prefix kode (mis. 'SUB','INV'); pola boleh memakainya
  period_key VARCHAR(24) NOT NULL,              -- '2026'
  last_no    BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (doc_type, period_key)
);

-- 18. payment_gateway_config (singleton platform; kredensial billing langganan) -
-- Dipakai metode pembayaran langganan ber-mode 'midtrans'. Server key terenkripsi,
-- write-only (API tak pernah balik plain). Bukan konfigurasi POS per-tenant.
CREATE TABLE payment_gateway_config (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  singleton     BOOLEAN NOT NULL DEFAULT TRUE,    -- selalu satu baris
  provider      VARCHAR(24) NOT NULL DEFAULT 'midtrans',
  enabled       BOOLEAN NOT NULL DEFAULT FALSE,
  environment   VARCHAR(12) NOT NULL DEFAULT 'sandbox' CHECK (environment IN ('sandbox','production')),
  server_key    VARCHAR(255),                     -- bcrypt/secret-store; write-only
  client_key    VARCHAR(255),
  merchant_id   VARCHAR(60),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (singleton)
);

-- 19. subscription_payment_methods (metode bayar langganan yang diizinkan) -------
-- Channel yang ditawarkan ke owner via gateway (Midtrans). Semua pembayaran lewat
-- gateway → terverifikasi otomatis; tak ada tujuan manual/rekening admin.
CREATE TABLE subscription_payment_methods (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  method       VARCHAR(16) NOT NULL CHECK (method IN ('bank_transfer','qris','ewallet','card')),
  label        VARCHAR(60) NOT NULL,
  enabled      BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order   INT NOT NULL DEFAULT 0,
  UNIQUE (method)
);
