-- =====================================================================
-- KasirMu — DB Owner (per-tenant) — domain operasional POS
-- Flyway migration V1: skema awal (tabel + constraint)
-- Dijalankan di SETIAP DB Owner saat provisioning (CREATE DATABASE <db_name>).
-- Tak ada kolom owner_id — isolasi sudah di tingkat DB.
-- Urutan tabel mengikuti DB-SCHEMA.md §4.8. Enum = VARCHAR + CHECK (§7).
-- Model VARIANT-CENTRIC: SKU/barcode/harga/stok ada di product_variants (§4.2).
-- Soft-delete via `deleted_at` pada tabel master/operasional yang bisa dihapus (§2).
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;   -- gen_random_uuid()

-- 1. outlets ---------------------------------------------------------
CREATE TABLE outlets (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       VARCHAR(120) NOT NULL,
  address    TEXT,
  phone      VARCHAR(40),
  open_time  VARCHAR(5),                          -- "HH:MM"
  close_time VARCHAR(5),
  image_url  TEXT,
  status     VARCHAR(16) NOT NULL DEFAULT 'open' CHECK (status IN ('open','closed','maintenance','locked')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ                          -- soft-delete: NULL=aktif (§2)
);

-- 2. kasirs (profil operasional; kredensial login di master.accounts) -
CREATE TABLE kasirs (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID NOT NULL,                        -- ref LOGIS lintas-DB → master.accounts.id (BUKAN FK fisik)
  name       VARCHAR(120) NOT NULL,
  email      VARCHAR(160),
  phone      VARCHAR(40),
  -- Kredensial login kasir (email + password) ada di master.accounts.password_hash
  -- (login terpusat, Opsi B). Tabel ini hanya menyimpan profil operasional — tanpa PIN.
  status     VARCHAR(16) NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive')),
  avatar     VARCHAR(8),
  avatar_bg  VARCHAR(9),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ                           -- soft-delete: NULL=aktif (§2)
);

-- 3. categories ------------------------------------------------------
CREATE TABLE categories (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       VARCHAR(80) NOT NULL,
  deleted_at TIMESTAMPTZ                           -- soft-delete: NULL=aktif (§2)
  -- nama unik hanya di antara baris aktif → partial unique index (V2)
);

-- 4. uoms (satuan) ---------------------------------------------------
CREATE TABLE uoms (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       VARCHAR(40) NOT NULL,
  deleted_at TIMESTAMPTZ                           -- soft-delete: NULL=aktif (§2)
  -- nama unik hanya di antara baris aktif → partial unique index (V2)
);

-- 5. member_types ----------------------------------------------------
CREATE TABLE member_types (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(80) NOT NULL,
  can_credit  BOOLEAN NOT NULL DEFAULT false,
  tenor_days  INT NOT NULL DEFAULT 0,             -- tenor kredit (hari); 0 = tanpa kredit
  description TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at  TIMESTAMPTZ                          -- soft-delete: NULL=aktif (§2)
);

-- 6. kasir_outlets (M:N) ---------------------------------------------
CREATE TABLE kasir_outlets (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kasir_id  UUID NOT NULL REFERENCES kasirs(id) ON DELETE CASCADE,
  outlet_id UUID NOT NULL REFERENCES outlets(id) ON DELETE CASCADE,
  UNIQUE (kasir_id, outlet_id)
);

-- 7. kasir_permissions (override RBAC per kasir) ---------------------
CREATE TABLE kasir_permissions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kasir_id      UUID NOT NULL REFERENCES kasirs(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL,                     -- ref LOGIS lintas-DB → master.permissions.id (BUKAN FK fisik)
  granted       BOOLEAN NOT NULL DEFAULT true,     -- true = tambah, false = cabut dari default role
  UNIQUE (kasir_id, permission_id)
);

-- 8. products (VARIANT-CENTRIC: pengelompok; atribut jual di product_variants) -
CREATE TABLE products (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name         VARCHAR(160) NOT NULL,
  image_url    TEXT,                                -- gambar produk (opsional)
  category_id  UUID REFERENCES categories(id),
  base_uom_id  UUID NOT NULL REFERENCES uoms(id),  -- satuan dasar (terkecil) → uoms.id
  status       VARCHAR(16) NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive')),
  deskripsi    TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at   TIMESTAMPTZ                          -- soft-delete: NULL=aktif (§2)
);

-- 9. product_variants (unit jual: pemegang SKU 1:1, harga, template stok min) -
CREATE TABLE product_variants (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id   UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name         VARCHAR(80) NOT NULL,                -- "Default","S","M","Regular"
  sku          VARCHAR(60) NOT NULL UNIQUE,         -- internal 1:1; SERVER-AUTHORITATIVE (lihat API_CONTRACT "Otoritas SKU")
  harga_jual   BIGINT NOT NULL,
  harga_beli   BIGINT NOT NULL,
  stok_minimum INT NOT NULL DEFAULT 0,              -- template; stok aktual per-outlet di product_stock
  deleted_at   TIMESTAMPTZ                          -- soft-delete: varian dihapus tetap disimpan (direferensikan transaction_items); NULL=aktif (§2)
);

-- 10. product_barcodes (multi-barcode per VARIAN; satu is_primary) ----
CREATE TABLE product_barcodes (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id UUID NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
  code       VARCHAR(64) NOT NULL UNIQUE,          -- nilai barcode eksternal (EAN/UPC); selaras DTO Barcode.code
  is_primary BOOLEAN NOT NULL DEFAULT false
  -- tepat satu is_primary=true per varian → partial unique index (V2)
);

-- 11. uom_conversions (1 [name] = factor × base_uom) ----------------
CREATE TABLE uom_conversions (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name       VARCHAR(40) NOT NULL,                  -- satuan konversi: TEKS BEBAS per produk (bukan katalog uoms)
  factor     NUMERIC(12,3) NOT NULL,
  harga_jual BIGINT NOT NULL,
  harga_beli BIGINT NOT NULL
);

-- 12. wholesale_prices (tier grosir per VARIAN) ----------------------
CREATE TABLE wholesale_prices (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id UUID NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
  min_qty    INT NOT NULL,
  harga_jual BIGINT NOT NULL
);

-- 13. product_stock (per VARIAN × outlet) ----------------------------
CREATE TABLE product_stock (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id   UUID NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
  outlet_id    UUID NOT NULL REFERENCES outlets(id) ON DELETE CASCADE,
  stok_saat    INT NOT NULL DEFAULT 0,
  stok_minimum INT NOT NULL DEFAULT 0,
  UNIQUE (variant_id, outlet_id)
  -- status (ok|low|empty) = DERIVASI: stok_saat vs stok_minimum
);

-- 14. stock_movements ------------------------------------------------
CREATE TABLE stock_movements (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type       VARCHAR(16) NOT NULL CHECK (type IN ('in','out','adjustment','transfer','sale')),
  out_reason VARCHAR(16) CHECK (out_reason IS NULL OR out_reason IN ('rusak','kadaluarsa','hilang','sample','lainnya')), -- enum preset (saat type='out')
  product_id UUID NOT NULL REFERENCES products(id),
  variant_id UUID NOT NULL REFERENCES product_variants(id),
  outlet_id  UUID NOT NULL REFERENCES outlets(id),
  qty        INT NOT NULL,                          -- absolut (selalu positif)
  qty_before INT NOT NULL,
  qty_after  INT NOT NULL,
  note       TEXT,                                  -- keterangan bebas (free text); detail saat out_reason='lainnya'
  actor      VARCHAR(120),                          -- snapshot nama kasir / "Owner" (sengaja BUKAN FK)
  ref_id     UUID,                                  -- polimorfik: transaction_id / opname_id → sengaja TANPA FK
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 15. stock_opnames --------------------------------------------------
CREATE TABLE stock_opnames (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code       VARCHAR(40) UNIQUE,                    -- "OPN-2026-001"; di-assign saat submit via document_sequences (§4.7), NULL saat draft
  outlet_id  UUID NOT NULL REFERENCES outlets(id),
  date       DATE NOT NULL,
  status     VARCHAR(16) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','submitted')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 16. stock_opname_items ---------------------------------------------
CREATE TABLE stock_opname_items (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  opname_id    UUID NOT NULL REFERENCES stock_opnames(id) ON DELETE CASCADE,
  product_id   UUID NOT NULL REFERENCES products(id),
  variant_id   UUID NOT NULL REFERENCES product_variants(id),
  system_qty   INT NOT NULL,
  physical_qty INT NOT NULL
  -- diff = physical_qty - system_qty (derivasi)
);

-- 17. members --------------------------------------------------------
CREATE TABLE members (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name           VARCHAR(120) NOT NULL,
  phone          VARCHAR(40),
  email          VARCHAR(160),
  address        TEXT,
  member_type_id UUID NOT NULL REFERENCES member_types(id),
  status         VARCHAR(16) NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive')),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at     TIMESTAMPTZ                        -- soft-delete: NULL=aktif (§2)
);

-- 18. discounts (promo) — dibuat sebelum transactions (di-FK dari sana) -
CREATE TABLE discounts (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name         VARCHAR(120) NOT NULL,
  type         VARCHAR(12) NOT NULL CHECK (type IN ('percentage','fixed')),
  value        BIGINT NOT NULL,
  min_purchase BIGINT NOT NULL DEFAULT 0,
  is_active    BOOLEAN NOT NULL DEFAULT true,
  deleted_at   TIMESTAMPTZ                          -- soft-delete: NULL=aktif (§2)
);

-- 18b. terminals (registrasi DEVICE per outlet untuk kode dokumen) ----
-- Tiap DEVICE fisik = satu terminal di sebuah outlet (BUKAN per kasir; 1 device bisa
-- dipakai banyak kasir, 1 kasir bisa pindah device). `code` urut per outlet ("01","02")
-- dipakai sbg segmen pembeda di kode dokumen device (SH-/TRX-) agar unik lintas-device.
-- Device meng-claim via fingerprint (idempoten): fingerprint sama → terminal sama.
CREATE TABLE terminals (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  outlet_id          UUID NOT NULL REFERENCES outlets(id),
  code               VARCHAR(8) NOT NULL,             -- "01","02",… urut per outlet (via document_sequences doc_type='terminal', period_key=outlet_id)
  device_fingerprint VARCHAR(128) NOT NULL,           -- id instalasi device (stabil per-app-install)
  label              VARCHAR(60),                     -- opsional, mis. "Kasir Depan"
  registered_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen_at       TIMESTAMPTZ,
  UNIQUE (outlet_id, code),
  UNIQUE (outlet_id, device_fingerprint)
);

-- 19. shifts ---------------------------------------------------------
CREATE TABLE shifts (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code       VARCHAR(40) NOT NULL UNIQUE,          -- "SH-01-160626-001"; device-authoritative (terminal+seq lokal), BE simpan apa adanya
  kasir_id   UUID NOT NULL REFERENCES kasirs(id),
  outlet_id  UUID NOT NULL REFERENCES outlets(id),
  opened_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  closed_at  TIMESTAMPTZ,
  kas_awal   BIGINT NOT NULL DEFAULT 0,
  kas_akhir  BIGINT,
  selisih    BIGINT,
  status     VARCHAR(16) NOT NULL DEFAULT 'active' CHECK (status IN ('active','closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 20. transactions ---------------------------------------------------
CREATE TABLE transactions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code            VARCHAR(40) NOT NULL UNIQUE,     -- "TRX-01-20260524-001"; device-authoritative (terminal+seq lokal), BE simpan apa adanya
  outlet_id       UUID NOT NULL REFERENCES outlets(id),
  kasir_id        UUID NOT NULL REFERENCES kasirs(id),
  shift_id        UUID NOT NULL REFERENCES shifts(id),
  member_id       UUID REFERENCES members(id),     -- nullable (non-member)
  discount_id     UUID REFERENCES discounts(id),   -- promo yang diterapkan (opsional; nominal-nya snapshot di kolom discount)
  subtotal        BIGINT NOT NULL,
  discount        BIGINT NOT NULL DEFAULT 0,
  tax             BIGINT NOT NULL DEFAULT 0,
  total           BIGINT NOT NULL,
  method          VARCHAR(16) NOT NULL CHECK (method IN ('tunai','qris','transfer')), -- enum tetap; konfig/ketersediaan per tenant di payment_methods (sengaja BUKAN FK)
  status          VARCHAR(20) NOT NULL DEFAULT 'completed' CHECK (status IN ('completed','cancel_requested','cancelled')),
  cancel_reason   TEXT,
  idempotency_key UUID UNIQUE,                      -- dedup transaksi offline
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 21. transaction_items (unit jual = varian) -------------------------
CREATE TABLE transaction_items (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
  product_id     UUID REFERENCES products(id),
  variant_id     UUID NOT NULL REFERENCES product_variants(id),
  product_name   VARCHAR(160) NOT NULL,            -- snapshot
  qty            INT NOT NULL,
  unit           VARCHAR(40) NOT NULL,             -- snapshot satuan
  harga_jual     BIGINT NOT NULL,                  -- snapshot harga efektif
  harga_beli     BIGINT NOT NULL,                  -- snapshot HPP
  subtotal       BIGINT NOT NULL
);

-- 22. debt_records ---------------------------------------------------
CREATE TABLE debt_records (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id      UUID NOT NULL REFERENCES members(id),
  type           VARCHAR(8) NOT NULL CHECK (type IN ('debt','payment')),
  amount         BIGINT NOT NULL,
  note           TEXT,
  transaction_id UUID REFERENCES transactions(id),
  kasir_id       UUID REFERENCES kasirs(id),
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 23. expenses -------------------------------------------------------
CREATE TABLE expenses (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category    VARCHAR(20) NOT NULL CHECK (category IN ('sewa','listrik_air','gaji','bahan_baku','marketing','peralatan','lainnya')),
  description TEXT,
  amount      BIGINT NOT NULL,
  date        DATE NOT NULL,
  outlet_id   UUID REFERENCES outlets(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at  TIMESTAMPTZ                           -- soft-delete: NULL=aktif (§2)
);

-- 24. other_incomes --------------------------------------------------
CREATE TABLE other_incomes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source      VARCHAR(120) NOT NULL,
  description TEXT,
  amount      BIGINT NOT NULL,
  date        DATE NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at  TIMESTAMPTZ                           -- soft-delete: NULL=aktif (§2)
);

-- 25. payment_methods (konfigurasi metode bayar per tenant) ----------
-- Semua metode diproses MANUAL (tanpa gateway online). `qris_image_url` = gambar QRIS statis;
-- `transfer_accounts` = JSON array rekening tujuan [{bankName,accountNumber,accountHolder}, ...].
CREATE TABLE payment_methods (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  method            VARCHAR(16) NOT NULL CHECK (method IN ('tunai','qris','transfer')),
  label             VARCHAR(60) NOT NULL,
  is_enabled        BOOLEAN NOT NULL DEFAULT true,
  qris_image_url    TEXT,
  transfer_accounts JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- 26. business_settings (singleton per tenant) -----------------------
CREATE TABLE business_settings (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  singleton            BOOLEAN NOT NULL DEFAULT true UNIQUE CHECK (singleton), -- penjaga: hanya 1 baris
  business_name        VARCHAR(160),
  owner_name           VARCHAR(120),
  email                VARCHAR(160),
  phone                VARCHAR(40),
  address              TEXT,
  logo_url             TEXT,
  npwp                 VARCHAR(40),
  ppn_enabled          BOOLEAN NOT NULL DEFAULT false,
  ppn_mode             VARCHAR(12) NOT NULL DEFAULT 'percentage' CHECK (ppn_mode IN ('percentage','fixed')),
  ppn_rate             NUMERIC(5,2) NOT NULL DEFAULT 0,   -- mode=percentage (%)
  ppn_amount           BIGINT NOT NULL DEFAULT 0,         -- mode=fixed (Rp/transaksi)
  ppn_included         BOOLEAN NOT NULL DEFAULT false,
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 27. document_sequences (nomor dokumen sisi-server) -----------------
-- Melayani dokumen yang dibuat SERVER (mis. sku, stock_opname). Kode operasional
-- device (transaction/shift) BUKAN dari sini — device-authoritative (lihat catatan
-- shifts.code & transactions.code): device generate + BE simpan apa adanya.
CREATE TABLE document_sequences (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doc_type   VARCHAR(24) NOT NULL,                 -- sku|stock_opname|...
  prefix     VARCHAR(20),                          -- prefix kode (mis. 'SKU','OPN'); pola boleh memakainya
  period_key VARCHAR(24) NOT NULL,                 -- '20260524' / '2026' / 'all'
  last_no    BIGINT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (doc_type, period_key)
);
