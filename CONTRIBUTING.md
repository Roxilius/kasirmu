# Berkontribusi ke KasirMu

## Setup

```bash
pnpm install
pnpm dev        # atau pnpm web / pnpm mobile
```

Baca dulu: [docs/architecture.md](docs/architecture.md) dan
[docs/conventions.md](docs/conventions.md) (aturan wajib).

## Alur kerja

1. Buat branch dari `main`: `feat/<ringkas>`, `fix/<ringkas>`, `chore/<ringkas>`.
2. Kerjakan perubahan. Jaga agar tetap dalam scope.
3. Sebelum commit/PR, pastikan hijau:
   ```bash
   pnpm typecheck
   pnpm lint
   pnpm test
   pnpm format:check
   ```
4. Commit memakai Conventional Commits: `feat(pos): tambah hold order`, `fix(calc): pembulatan ppn`.
5. Buka PR ke `main`, isi deskripsi + checklist di bawah.

## Checklist PR

- [ ] `typecheck`, `lint`, `test` hijau.
- [ ] Tidak ada duplikasi tipe (pakai `@kasirmu/types`).
- [ ] Tidak ada kalkulasi uang di luar `@kasirmu/calc`; format tampilan via `@kasirmu/format`.
- [ ] Perubahan rumus disertai update golden fixtures + unit test.
- [ ] Mobile: tidak ada logic di `app/` (hanya route/re-export).
- [ ] Mobile: tidak ada import lintas-feature; screen lewat hooks (bukan akses `dao`/`apiFetch` langsung).
- [ ] Mobile: setiap mutasi membawa `idempotencyKey` (header `Idempotency-Key`).
- [ ] Web: tidak ada import lintas-feature (`owner`↔`admin`/antar-domain); komponen bersama di `shared/ui`.
- [ ] UI memakai token `@kasirmu/theme` (tanpa hardcode warna); tanpa hardcode data/value bisnis di komponen.
- [ ] Komponen/UI tidak mengimpor `@kasirmu/mock` (mock hanya di route/service/seed; data ke UI via props/action).

## Menambah hal baru

**Paket shared baru** (`packages/<nama>`):
- `package.json` dengan `name: @kasirmu/<nama>`, `main`/`types` → `./src/index.ts`.
- `tsconfig.json` extends `@kasirmu/tsconfig/library.json`.
- Daftarkan di `transpilePackages` web bila dikonsumsi web.
- Pure TS saja; jaga graf dependensi acyclic.

**Fitur mobile baru** (`apps/mobile/src/features/<domain>`):
- Subfolder `screens/components/hooks/store/api/types`.
- Tambahkan route tipis di `app/` yang me-re-export screen.
- `api/*.http.ts` = kontrak ke Spring Boot. **Mock/BE switchable via `env.useMock`** di lapisan yang tepat:
  domain yang lewat **sync engine** cukup di-seed dari `@kasirmu/mock` (engine `return` saat mock);
  domain yang dipanggil **langsung dari UI** (mis. auth/payment) sediakan cabang mock yang baca
  `@kasirmu/mock` (`api/index.ts` switch atau cabang `env.useMock`). Lihat `docs/conventions.md` §6.

**Endpoint/fitur web baru**:
- Route handler di `src/app/api/**` (akses mock store / proxy backend).
- Komponen & hook di `src/features/<role>/<fitur>`.
