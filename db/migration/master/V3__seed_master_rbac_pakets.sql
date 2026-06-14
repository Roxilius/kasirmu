-- =====================================================================
-- KasirMu — DB `master`
-- Flyway migration V3: seed data — RBAC (roles, permissions, mapping) +
-- katalog paket & fitur. Idempoten (ON CONFLICT DO NOTHING) agar aman di-repair.
-- UUID paket sengaja dikunci agar konsisten dengan mock BFF (src/features/admin/shared/_ids.ts).
-- =====================================================================

-- ── 1. roles ────────────────────────────────────────────────────────
INSERT INTO roles (code, name, scope) VALUES
  ('SUPER_ADMIN', 'Super Admin', 'platform'),
  ('OWNER',       'Owner',       'tenant'),
  ('KASIR',       'Kasir',       'tenant')
ON CONFLICT (code) DO NOTHING;

-- ── 2. permissions ──────────────────────────────────────────────────
-- resource platform = {owner,subscription,invoice,payment,refund,paket,pending_action,platform}
-- sisanya = tenant (dipakai role owner/kasir di DB Owner).
INSERT INTO permissions (key, label, resource, action) VALUES
  -- platform (super_admin)
  ('owner:read',              'Lihat owner',              'owner',          'read'),
  ('owner:manage',            'Kelola owner',             'owner',          'manage'),
  ('subscription:read',       'Lihat langganan',          'subscription',   'read'),
  ('subscription:manage',     'Kelola langganan',         'subscription',   'manage'),
  ('invoice:read',            'Lihat invoice',            'invoice',        'read'),
  ('invoice:manage',          'Kelola invoice',           'invoice',        'manage'),
  ('payment:read',            'Lihat pembayaran',         'payment',        'read'),
  ('payment:manage',          'Kelola pembayaran',        'payment',        'manage'),
  ('refund:manage',           'Kelola refund',            'refund',         'manage'),
  ('paket:read',              'Lihat paket',              'paket',          'read'),
  ('paket:manage',            'Kelola paket & fitur',     'paket',          'manage'),
  ('pending_action:manage',   'Kelola pending action',    'pending_action', 'manage'),
  ('platform:dashboard',      'Dashboard platform',       'platform',       'view'),
  -- tenant — produk & katalog
  ('product:read',            'Lihat produk',             'product',        'read'),
  ('product:create',          'Tambah produk',            'product',        'create'),
  ('product:update',          'Ubah produk',              'product',        'update'),
  ('product:delete',          'Hapus produk',             'product',        'delete'),
  ('category:manage',         'Kelola kategori',          'category',       'manage'),
  ('cost_price:view',         'Lihat harga beli (HPP)',   'cost_price',     'view'),
  -- tenant — stok
  ('stock:read',              'Lihat stok',               'stock',          'read'),
  ('stock:adjust',            'Penyesuaian stok',         'stock',          'update'),
  ('stock:transfer',          'Transfer stok antar outlet','stock',         'manage'),
  ('opname:manage',           'Kelola stock opname',      'opname',         'manage'),
  -- tenant — transaksi & POS
  ('transaction:read',        'Lihat transaksi',          'transaction',    'read'),
  ('transaction:create',      'Buat transaksi',           'transaction',    'create'),
  ('transaction:cancel-request','Ajukan batal transaksi', 'transaction',    'cancel'),
  ('transaction:cancel-approve','Setujui batal transaksi','transaction',    'cancel'),
  ('discount:apply',          'Terapkan diskon',          'discount',       'apply'),
  ('discount:manage',         'Kelola promo/diskon',      'discount',       'manage'),
  -- tenant — member & hutang
  ('member:read',             'Lihat member',             'member',         'read'),
  ('member:manage',           'Kelola member',            'member',         'manage'),
  ('debt:manage',             'Kelola hutang member',     'debt',           'manage'),
  -- tenant — outlet & kasir
  ('outlet:read',             'Lihat outlet',             'outlet',         'read'),
  ('outlet:manage',           'Kelola outlet',            'outlet',         'manage'),
  ('kasir:read',              'Lihat kasir',              'kasir',          'read'),
  ('kasir:manage',            'Kelola kasir & permission','kasir',          'manage'),
  -- tenant — shift
  ('shift:open',              'Buka shift',               'shift',          'create'),
  ('shift:close',             'Tutup shift',              'shift',          'update'),
  ('shift:read',              'Lihat shift',              'shift',          'read'),
  ('shift-report:view',       'Lihat laporan shift',      'shift_report',   'view'),
  -- tenant — keuangan & setting
  ('expense:manage',          'Kelola pengeluaran',       'expense',        'manage'),
  ('income:manage',           'Kelola pemasukan lain',    'income',         'manage'),
  ('report:view',             'Lihat laporan bisnis',     'report',         'view'),
  ('setting:manage',          'Kelola setting bisnis',    'setting',        'manage')
ON CONFLICT (key) DO NOTHING;

-- ── 3. role_permissions (baseline) ──────────────────────────────────
-- super_admin = semua permission platform
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p
  ON p.resource IN ('owner','subscription','invoice','payment','refund','paket','pending_action','platform')
WHERE r.code = 'SUPER_ADMIN'
ON CONFLICT DO NOTHING;

-- owner = semua permission tenant (akses penuh di DB-nya sendiri)
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p
  ON p.resource NOT IN ('owner','subscription','invoice','payment','refund','paket','pending_action','platform')
WHERE r.code = 'OWNER'
ON CONFLICT DO NOTHING;

-- kasir = baseline operasional POS. Permission ekstra (cancel-request, discount:apply,
-- cost_price:view, shift-report:view) diberikan per-kasir via kasir_permissions di DB Owner.
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.key IN (
  'product:read', 'stock:read',
  'transaction:read', 'transaction:create',
  'member:read', 'member:manage',
  'shift:open', 'shift:close', 'shift:read'
)
WHERE r.code = 'KASIR'
ON CONFLICT DO NOTHING;

-- ── 4. endpoint_permissions (representatif — perluas sesuai route final) ─
INSERT INTO endpoint_permissions (method, path_pattern, permission_id)
SELECT v.method, v.path_pattern, p.id
FROM (VALUES
  -- tenant
  ('GET',    '/products',                          'product:read'),
  ('POST',   '/products',                          'product:create'),
  ('PUT',    '/products/{id}',                     'product:update'),
  ('DELETE', '/products/{id}',                     'product:delete'),
  ('GET',    '/transactions',                      'transaction:read'),
  ('POST',   '/transactions',                      'transaction:create'),
  ('POST',   '/transactions/{id}/cancel-request',  'transaction:cancel-request'),
  ('POST',   '/transactions/{id}/cancel-approve',  'transaction:cancel-approve'),
  ('GET',    '/members',                           'member:read'),
  ('POST',   '/members',                           'member:manage'),
  ('POST',   '/shifts',                            'shift:open'),
  ('POST',   '/shifts/{id}/close',                 'shift:close'),
  ('GET',    '/reports/shift',                     'shift-report:view'),
  ('GET',    '/kasirs',                            'kasir:read'),
  ('POST',   '/kasirs',                            'kasir:manage'),
  -- platform
  ('GET',    '/admin/owners',                      'owner:read'),
  ('POST',   '/admin/owners',                      'owner:manage'),
  ('GET',    '/admin/subscriptions',               'subscription:read'),
  ('POST',   '/admin/refunds',                     'refund:manage'),
  ('GET',    '/admin/pakets',                      'paket:read'),
  ('POST',   '/admin/pakets',                      'paket:manage')
) AS v(method, path_pattern, perm_key)
JOIN permissions p ON p.key = v.perm_key
ON CONFLICT DO NOTHING;

-- ── 5. feature_definitions (katalog fitur paket) ────────────────────
INSERT INTO feature_definitions (key, label, description, category) VALUES
  ('pos_basic',               'POS Basic',            'Transaksi penjualan dasar, cetak struk, kasir tunggal.',          'Core POS'),
  ('pos_split_bill',          'Split Bill',           'Pisah tagihan per pelanggan / per item.',                         'Core POS'),
  ('pos_cancel_refund',       'Batal & Refund',       'Batal transaksi & refund dengan approval supervisor.',           'Core POS'),
  ('multi_outlet',            'Multi-Outlet',         'Kelola lebih dari satu cabang/toko.',                             'Outlet & Pengguna'),
  ('multi_kasir',             'Multi-Kasir',          'Beberapa akun kasir per outlet dengan role berbeda.',            'Outlet & Pengguna'),
  ('role_management',         'Custom Roles',         'Atur role dan permission custom selain owner/kasir.',            'Outlet & Pengguna'),
  ('inventory_basic',         'Stok Dasar',           'Tracking stok per outlet, stock in/out manual.',                  'Inventory'),
  ('inventory_transfer',      'Transfer Antar Outlet','Pindahkan stok antar cabang dengan audit trail.',                'Inventory'),
  ('inventory_opname',        'Stock Opname',         'Sesi opname terjadwal dengan reconciliation report.',            'Inventory'),
  ('reports_basic',           'Laporan Harian',       'Sales summary harian per outlet.',                                'Reports'),
  ('reports_advanced',        'Laporan Lanjutan',     'Analytics multi-dimensi, export Excel/PDF, scheduled report.',   'Reports'),
  ('reports_api',             'API Export',           'Akses data melalui REST API untuk integrasi BI.',                'Reports'),
  ('integration_payment',     'Payment Gateway',      'QRIS, e-wallet, kartu kredit/debit.',                             'Integrasi'),
  ('integration_marketplace', 'Marketplace Sync',     'Sync produk & stok ke Tokopedia/Shopee.',                        'Integrasi'),
  ('integration_accounting',  'Akuntansi',            'Push journal entry ke Accurate/Jurnal.',                          'Integrasi'),
  ('support_email',           'Support Email',        'Respon dalam 24 jam kerja.',                                      'Support'),
  ('support_priority',        'Priority Support',     'Respon dalam 2 jam kerja + WhatsApp.',                            'Support'),
  ('support_dedicated',       'Dedicated Manager',    'Account manager personal & onboarding training.',                'Support')
ON CONFLICT (key) DO NOTHING;

-- ── 6. pakets (UUID dikunci agar konsisten dengan BFF) ──────────────
-- Tak ada paket "Free": pembelian pertama owner = TRIAL paket Starter (trial_days=14).
-- Trial = STATE pada subscriptions (status='trial', cycle='trial'), bukan paket terpisah. Lihat DB-SCHEMA.md §3.4.
INSERT INTO pakets (id, code, tier, name, tagline, status, price_monthly, price_yearly, trial_days, max_kasir, max_outlet, max_sku) VALUES
  ('d72f8987-8d1c-4e7f-b0b3-c0e0a7642398', 'PKG-STARTER', 'starter',    'Starter',    'Untuk warung & bisnis 1 outlet.',     'active',  99000,  990000, 14,  3,  1,  500), -- trial_days=14: dasar trial pembelian pertama
  ('f7021cec-5723-4132-bfe9-1754fcd58ee2', 'PKG-PRO',     'pro',        'Pro',        'Multi-outlet & laporan lanjutan.',    'active', 249000, 2390000,  0, 10,  5, 5000),
  ('02827dba-2528-4698-9342-864b3a002394', 'PKG-ENT',     'enterprise', 'Enterprise', 'Custom & dedicated account manager.', 'active', 990000, 9890000,  0, -1, -1,   -1) -- -1 = unlimited
ON CONFLICT (code) DO NOTHING;

-- ── 7. paket_features (mapping paket ↔ fitur) ───────────────────────
INSERT INTO paket_features (paket_id, feature_id)
SELECT p.id, f.id FROM pakets p JOIN feature_definitions f
  ON f.key = ANY (ARRAY['pos_basic','pos_split_bill','pos_cancel_refund','multi_kasir','inventory_basic','reports_basic','integration_payment','support_email'])
WHERE p.code = 'PKG-STARTER'
ON CONFLICT DO NOTHING;

INSERT INTO paket_features (paket_id, feature_id)
SELECT p.id, f.id FROM pakets p JOIN feature_definitions f
  ON f.key = ANY (ARRAY['pos_basic','pos_split_bill','pos_cancel_refund','multi_outlet','multi_kasir','role_management','inventory_basic','inventory_transfer','inventory_opname','reports_basic','reports_advanced','integration_payment','integration_marketplace','support_priority'])
WHERE p.code = 'PKG-PRO'
ON CONFLICT DO NOTHING;

INSERT INTO paket_features (paket_id, feature_id)
SELECT p.id, f.id FROM pakets p JOIN feature_definitions f
  ON f.key = ANY (ARRAY['pos_basic','pos_split_bill','pos_cancel_refund','multi_outlet','multi_kasir','role_management','inventory_basic','inventory_transfer','inventory_opname','reports_basic','reports_advanced','reports_api','integration_payment','integration_marketplace','integration_accounting','support_dedicated'])
WHERE p.code = 'PKG-ENT'
ON CONFLICT DO NOTHING;
