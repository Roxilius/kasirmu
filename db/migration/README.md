# Migrasi Database — KasirMu (Flyway)

Migrasi untuk arsitektur **database-per-tenant** (lihat [`docs/DB-SCHEMA.md`](../../docs/DB-SCHEMA.md)):
satu DB `master` (platform/admin + login terpusat) + **N** DB Owner (satu per tenant), semuanya di
**satu server PostgreSQL**.

## Struktur

```
db/migration/
├── master/   ← dijalankan SEKALI pada DB `master`
│   ├── V1__init_master_schema.sql        -- tabel + constraint
│   ├── V2__master_indexes.sql            -- indeks
│   └── V3__seed_master_rbac_pakets.sql   -- seed: roles, permissions, mapping, paket & fitur
└── owner/    ← dijalankan pada SETIAP DB Owner (saat provisioning owner baru)
    ├── V1__init_owner_schema.sql         -- tabel + constraint
    ├── V2__owner_indexes.sql             -- indeks
    └── V3__seed_owner_defaults.sql       -- seed default tenant: metode bayar, tipe member, satuan, setting
```

Tiap lokasi punya **riwayat versi sendiri** (`flyway_schema_history` di masing-masing DB). Versi
`V1/V2` di `master` dan `owner` independen — tidak saling bertabrakan karena beda database.

## Kapan dijalankan

- **`master`** — migrasi platform. Jalankan saat deploy/boot aplikasi.
- **`owner`** — dijalankan **dinamis per tenant**: backend `CREATE DATABASE <db_name>` (slug dari
  `owners.db_name`) → arahkan Flyway ke DB baru itu dengan lokasi `owner/` → migrate. Diulang tiap
  owner baru, dan saat rilis menambah migrasi owner baru (loop ke semua `owners.db_name`).

## Menjalankan

### Flyway CLI
```bash
# master (sekali)
flyway -url=jdbc:postgresql://localhost:5432/master \
       -user=postgres -password=*** \
       -locations=filesystem:db/migration/master migrate

# satu DB Owner (ganti <db_name> sesuai owners.db_name)
flyway -url=jdbc:postgresql://localhost:5432/<db_name> \
       -user=postgres -password=*** \
       -locations=filesystem:db/migration/owner migrate
```

### Spring Boot (saat backend dibangun)
`master` bisa dijalankan otomatis via `spring.flyway.locations=classpath:db/migration/master`.
DB Owner **tidak** bisa pakai auto-migrate bawaan (multi-database) — gunakan `Flyway` programmatic
per tenant:
```java
Flyway.configure()
      .dataSource(jdbcUrlFor(ownerDbName), user, pass)
      .locations("classpath:db/migration/owner")
      .load()
      .migrate();
```

## Konvensi

- **PK = UUID** di semua tabel (`gen_random_uuid()`, butuh ekstensi `pgcrypto`).
- **Enum = `VARCHAR` + `CHECK`** (DB-SCHEMA.md §7).
- **Semua FK merujuk `id`**; natural key (`code`/`key`) hanya kolom `UNIQUE`.
- Urutan `CREATE TABLE` topologis (DB-SCHEMA.md §3.10 & §4.8) → semua FK inline.

## Seed data (V3)

- **`master/V3`** — RBAC + katalog produk SaaS:
  - `roles`: `super_admin`, `owner`, `kasir`.
  - `permissions`: katalog platform + tenant (mis. `product:read`, `transaction:cancel-request`).
  - `role_permissions`: baseline — super_admin = semua permission platform; owner = semua permission
    tenant; kasir = baseline POS (ekstra diberikan per-kasir via `kasir_permissions` di DB Owner).
  - `endpoint_permissions`: pemetaan endpoint→permission **representatif** (perluas sesuai route final).
  - `feature_definitions` + `pakets` (`PKG-FREE/STARTER/PRO/ENT`, **UUID dikunci** agar konsisten
    dengan mock BFF `src/features/admin/shared/_ids.ts`) + `paket_features`.
- **`owner/V3`** — default tenant baru: baris singleton `business_settings`, `payment_methods`
  (tunai/qris/kartu/transfer), `member_types` (Retail/Grosir), dan `uoms` (satuan umum). Profil
  bisnis sengaja **tidak** di-seed — diisi owner saat onboarding.

> Catatan: `kasir_permissions.permission_id` di DB Owner di-resolve dari `master.permissions`
> (key → id) di **application layer** saat seeding (referensi logis lintas-DB, bukan FK fisik).
