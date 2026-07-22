# BE-Readiness — Daftar File yang Dihapus Saat Backend Rilis

> **Fokus dokumen ini satu:** file/cabang mock mana saja yang dihapus ketika Spring Boot sudah live.
> Tidak ada di daftar = kode permanen, jangan disentuh.
>
> Ingat urutannya: **isi env → semuanya otomatis pindah ke BE** (mock jadi kode mati yang tak pernah
> dijalankan) → penghapusan di bawah ini murni bersih-bersih, bukan syarat fungsional.
> Detail alasan per baris: [`SDD-WEB.md`](./SDD-WEB.md) §14.1 · [`SDD-MOBILE.md`](./SDD-MOBILE.md) §14.1.

## Mobile (`apps/mobile`)

| Hapus                                                                                          | Keterangan                                                                                          |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `src/data/mock/seed.ts`                                                                        | data seed SQLite dari `@kasirmu/mock`                                                               |
| `src/bootstrap/seed.ts`                                                                        | runner seeding (gated `env.useMock`)                                                                |
| `src/bootstrap/reconcile.ts` + pemanggilannya di `app/_layout.tsx`                             | wipe satu-kali data seed saat boot pertama mode BE — hapus **setelah** semua device demo bermigrasi |
| `src/features/auth/api/auth.mock.ts` + cabang `env.useMock` di `auth/api/index.ts`             | kolaps jadi `auth.http` saja                                                                        |
| `src/features/terminal/api/terminal.mock.ts` + cabang `env.useMock` di `terminal/api/index.ts` | kolaps jadi `terminal.http` saja                                                                    |
| Blok `if (env.useMock)` di `src/sync/engine.ts` (`pushOutbox`)                                 | simulasi "antrian diterima" untuk demo — **file `engine.ts` TETAP** (mesin sync permanen)           |
| `canToggleOnline` + Switch demo (`features/sync/store.ts`, `SyncScreen.tsx`)                   | toggle online manual khusus demo; mode BE disetir NetInfo                                           |
| Dep `@kasirmu/mock` di `apps/mobile/package.json`                                              | dilepas setelah semua di atas dihapus                                                               |

## Web (`apps/web`)

| Hapus                                                                                                                | Keterangan                                                                                                                                                                   |
| -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/api/**`                                                                                                     | seluruh route mock BFF ("Spring Boot palsu"), termasuk route PDF invoice `subscription/invoices/[invoiceNo]/pdf`                                                             |
| `src/features/*/api/service.ts` (+ `kasir-service.ts`, `shift-service.ts`)                                           | logika mock per domain — **termasuk `admin/dashboard/api/service.ts`** (masih dipakai route mock kini) dan `owner/dashboard/api/service.ts` (sudah mati hari ini, 0 pemakai) |
| `src/features/*/api/_mock/**`                                                                                        | data seed per domain (re-export dari `@kasirmu/mock`)                                                                                                                        |
| `src/features/admin/shared/_ids.ts` · `src/features/owner/shared/_ids.ts`                                            | UUID kanonik mock                                                                                                                                                            |
| `src/server/mock-store.ts` · `src/server/_mock/derive.ts` · `src/server/public/paket.ts`                             | store in-memory + agregasi mock                                                                                                                                              |
| `src/features/auth/api/users.ts` + cabang mock auth di `actions.ts`/`session.ts`                                     | lihat SDD-WEB §14 langkah 3                                                                                                                                                  |
| `src/app/mock-gateway/**` + route callback `subscription/*/callback`                                                 | halaman consent pembayaran palsu (jalur legacy)                                                                                                                              |
| Field `allowMockFallback` (`langganan/types.ts`) + fallback `"mock-card-token"` (`langganan/lib/midtrans-client.ts`) | BE tak mengirim field ini → fallback sudah otomatis mati; hapus = cleanup                                                                                                    |
| `src/features/owner/langganan/api/midtrans-gateway.ts`                                                               | gateway Midtrans mock BFF (BE asli yang bicara ke Midtrans)                                                                                                                  |
| `src/app/_components/testimonials.tsx`                                                                               | sudah tidak dirender; ganti dengan testimoni pelanggan nyata bila ada                                                                                                        |
| Dep `@kasirmu/mock` di `apps/web/package.json`                                                                       | dilepas setelah semua di atas dihapus                                                                                                                                        |

## Packages

| Hapus           | Keterangan                                                                                         |
| --------------- | -------------------------------------------------------------------------------------------------- |
| `packages/mock` | seluruh paket data mock bersama — dihapus **terakhir**, setelah web & mobile melepas dependensinya |
