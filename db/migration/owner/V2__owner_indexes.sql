-- =====================================================================
-- KasirMu — DB Owner (per-tenant)
-- Flyway migration V2: indeks tambahan, pencarian teks, partial & BRIN.
-- Ref: DB-SCHEMA.md §6.2 & §6.3. Model variant-centric + soft-delete.
-- =====================================================================

-- identitas & outlet -------------------------------------------------
CREATE INDEX idx_kasirs_account       ON kasirs(account_id);
CREATE INDEX idx_kasirs_status        ON kasirs(status);
CREATE INDEX idx_kasir_outlets_outlet ON kasir_outlets(outlet_id);     -- arah balik
CREATE INDEX idx_kasir_perms_kasir    ON kasir_permissions(kasir_id);
CREATE INDEX idx_outlets_status       ON outlets(status);

-- katalog (variant-centric) ------------------------------------------
CREATE INDEX idx_products_category    ON products(category_id);
CREATE INDEX idx_products_uom         ON products(base_uom_id);
CREATE INDEX idx_products_status      ON products(status);
CREATE INDEX idx_variants_product     ON product_variants(product_id);
CREATE INDEX idx_barcodes_variant     ON product_barcodes(variant_id);
CREATE UNIQUE INDEX idx_barcode_primary ON product_barcodes(variant_id) WHERE is_primary; -- tepat 1 primary/varian
CREATE INDEX idx_uomconv_product      ON uom_conversions(product_id);
CREATE INDEX idx_wholesale_variant    ON wholesale_prices(variant_id);
-- nama kategori/satuan unik hanya di antara baris aktif (reuse nama bekas-hapus)
CREATE UNIQUE INDEX idx_categories_name_active ON categories (name) WHERE deleted_at IS NULL;
CREATE UNIQUE INDEX idx_uoms_name_active       ON uoms (name)       WHERE deleted_at IS NULL;

-- stok (per varian × outlet) -----------------------------------------
CREATE INDEX idx_stock_variant        ON product_stock(variant_id);    -- arah balik dari UNIQUE
CREATE INDEX idx_stock_outlet         ON product_stock(outlet_id);
CREATE INDEX idx_stockmov_variant     ON stock_movements(variant_id, created_at DESC);
CREATE INDEX idx_stockmov_outlet      ON stock_movements(outlet_id);
CREATE INDEX idx_opname_outlet_date   ON stock_opnames(outlet_id, date);
CREATE INDEX idx_opnameitem_opname    ON stock_opname_items(opname_id);

-- member & hutang ----------------------------------------------------
CREATE INDEX idx_members_type         ON members(member_type_id);
CREATE INDEX idx_members_status       ON members(status);
CREATE INDEX idx_debt_member          ON debt_records(member_id);
CREATE INDEX idx_debt_txn             ON debt_records(transaction_id);

-- shift & transaksi --------------------------------------------------
CREATE INDEX idx_shifts_kasir         ON shifts(kasir_id);
CREATE INDEX idx_shifts_outlet_status ON shifts(outlet_id, status);
CREATE INDEX idx_txn_shift            ON transactions(shift_id);
CREATE INDEX idx_txn_outlet_created   ON transactions(outlet_id, created_at DESC);
CREATE INDEX idx_txn_kasir            ON transactions(kasir_id);
CREATE INDEX idx_txn_status           ON transactions(status);
CREATE INDEX idx_txn_member           ON transactions(member_id);
CREATE INDEX idx_txn_discount         ON transactions(discount_id);
CREATE INDEX idx_txnitem_txn          ON transaction_items(transaction_id);
CREATE INDEX idx_txnitem_product      ON transaction_items(product_id);

-- keuangan & promo ---------------------------------------------------
CREATE INDEX idx_expenses_date        ON expenses(date);
CREATE INDEX idx_expenses_outlet      ON expenses(outlet_id);
CREATE INDEX idx_incomes_date         ON other_incomes(date);
CREATE INDEX idx_discounts_active     ON discounts(is_active);

-- =====================================================================
-- Optimasi pencarian & query cepat (DB-SCHEMA.md §6.3)
-- =====================================================================

-- Pencarian teks (nama produk/member) — pg_trgm + GIN untuk ILIKE '%kata%'
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX idx_products_name_trgm ON products USING gin (name gin_trgm_ops);
CREATE INDEX idx_members_name_trgm  ON members  USING gin (name gin_trgm_ops);
CREATE INDEX idx_members_phone      ON members (phone);

-- Partial index (subset "panas"); list default menyaring deleted_at IS NULL (§2)
CREATE INDEX idx_products_active    ON products (category_id, name) WHERE status = 'active' AND deleted_at IS NULL;
CREATE INDEX idx_stock_low          ON product_stock (outlet_id)    WHERE stok_saat <= stok_minimum;
CREATE INDEX idx_shifts_active      ON shifts (outlet_id)           WHERE status = 'active';
CREATE INDEX idx_txn_pending_cancel ON transactions (created_at DESC) WHERE status = 'cancel_requested';

-- Composite untuk list + filter + sort (pagination)
CREATE INDEX idx_txn_outlet_status_created ON transactions (outlet_id, status, created_at DESC);
CREATE INDEX idx_txn_shift_created         ON transactions (shift_id, created_at DESC);
CREATE INDEX idx_stockmov_prod_outlet_time ON stock_movements (product_id, outlet_id, created_at DESC);
-- covering (INCLUDE) → index-only scan untuk daftar produk
CREATE INDEX idx_products_list ON products (status, category_id) INCLUDE (name);

-- Tabel append-only besar (riwayat) — BRIN pada created_at
CREATE INDEX idx_txn_created_brin      ON transactions    USING brin (created_at);
CREATE INDEX idx_stockmov_created_brin ON stock_movements USING brin (created_at);
