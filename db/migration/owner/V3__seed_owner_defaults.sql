-- =====================================================================
-- KasirMu — DB Owner (per-tenant)
-- Flyway migration V3: seed default tenant baru (siap pakai setelah provisioning).
-- Nilai netral — profil bisnis diisi owner saat onboarding, bukan di-seed.
-- Idempoten: guard ON CONFLICT / NOT EXISTS agar aman bila migrasi di-repair.
-- =====================================================================

-- ── 1. business_settings (baris singleton) ──────────────────────────
-- Hanya kolom guard yang diisi; sisanya pakai DEFAULT / NULL (diisi saat onboarding).
INSERT INTO business_settings (singleton) VALUES (true)
ON CONFLICT (singleton) DO NOTHING;

-- ── 2. payment_methods (default; hanya bila tabel kosong) ───────────
INSERT INTO payment_methods (method, label, is_enabled, mode)
SELECT v.method, v.label, v.is_enabled, 'manual'
FROM (VALUES
  ('tunai',    'Tunai (Cash)',         true),
  ('qris',     'QRIS',                 true),
  ('kartu',    'Kartu Debit / Kredit', true),
  ('transfer', 'Transfer Bank',        false)
) AS v(method, label, is_enabled)
WHERE NOT EXISTS (SELECT 1 FROM payment_methods);

-- ── 3. member_types (default; hanya bila tabel kosong) ──────────────
INSERT INTO member_types (name, can_credit, description)
SELECT v.name, v.can_credit, v.description
FROM (VALUES
  ('Retail',       false, 'Pelanggan eceran, tanpa fasilitas hutang.'),
  ('Grosir Biasa', true,  'Pelanggan grosir, boleh hutang.'),
  ('Grosir Utama', true,  'Pelanggan grosir prioritas, boleh hutang.')
) AS v(name, can_credit, description)
WHERE NOT EXISTS (SELECT 1 FROM member_types);

-- ── 4. uoms (satuan dasar default — selaras katalog FE) ─────────────
-- lowercase, sama dengan katalog mock; produk merujuk via base_uom_id.
-- `name` unik via PARTIAL unique index (WHERE deleted_at IS NULL, V2) → inferensi
-- ON CONFLICT wajib menyertakan predikat indeks yang sama.
INSERT INTO uoms (name) VALUES
  ('pcs'), ('gelas'), ('porsi'), ('kg'), ('gram'), ('liter'), ('ml'),
  ('bungkus'), ('botol'), ('kotak'), ('lusin'), ('karton')
ON CONFLICT (name) WHERE deleted_at IS NULL DO NOTHING;
