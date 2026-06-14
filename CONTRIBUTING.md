# Berkontribusi ke KasirMu

## Setup

```bash
pnpm install
pnpm dev        # atau pnpm web / pnpm mobile
```

Baca dulu: [docs/architecture.md](docs/architecture.md), [docs/conventions.md](docs/conventions.md)
(aturan wajib), dan [docs/CICD.md](docs/CICD.md) (pipeline branch/tag).

## Model branch

Long-lived (jangan commit langsung — selalu lewat PR):

| Branch    | Peran                            | CI                                |
| --------- | -------------------------------- | --------------------------------- |
| `main`    | trunk produksi; sumber tag rilis | gate test/scan saja (tidak build) |
| `staging` | uji SIT/UAT (terhubung backend)  | build web `:staging` + APK SIT    |
| `dev`     | integrasi harian (mode mock)     | build web `:dev` + APK mock       |

Detail pipeline & tag rilis: [docs/CICD.md](docs/CICD.md).

### Branch kerja

- **Bercabang dari `dev`** (kecuali `hotfix/*` → dari `main`).
- Nama: `<prefix>/<ringkas-kebab-case>`. Boleh sisipkan ID tiket: `feat/KSR-12-hold-order`.
- Prefix yang diizinkan (selaras Conventional Commits):

  | Prefix      | Untuk                                        | Contoh                     |
  | ----------- | -------------------------------------------- | -------------------------- |
  | `feat/`     | fitur baru                                   | `feat/pos-hold-order`      |
  | `fix/`      | perbaikan bug                                | `fix/calc-pembulatan-ppn`  |
  | `hotfix/`   | perbaikan darurat produksi (**dari `main`**) | `hotfix/login-500`         |
  | `refactor/` | refactor tanpa ubah perilaku                 | `refactor/owner-types`     |
  | `perf/`     | optimasi performa                            | `perf/list-virtualization` |
  | `test/`     | menambah/memperbaiki test                    | `test/calc-aging`          |
  | `docs/`     | dokumentasi                                  | `docs/cicd`                |
  | `ci/`       | pipeline CI/CD                               | `ci/trivy-gate`            |
  | `build/`    | build system / dependency                    | `build/docker-standalone`  |
  | `chore/`    | maintenance/tooling lain                     | `chore/bump-deps`          |

## Alur kerja

1. Buat branch kerja dari `dev` (lihat di atas). Jaga perubahan tetap dalam scope.
2. Kerjakan dengan **TDD** (lihat bagian berikutnya). Sebelum commit/PR, pastikan hijau:
   ```bash
   pnpm typecheck
   pnpm lint
   pnpm test
   pnpm format:check
   ```
3. Commit memakai Conventional Commits: `feat(pos): tambah hold order`, `fix(calc): pembulatan ppn`.
4. Buka **PR ke `dev`**, isi deskripsi + checklist di bawah. CI menjalankan gate test/scan; bila `apps/web`
   atau `apps/mobile` berubah, build `:dev`/APK mock ikut jalan.

### Promosi & rilis

```
feat/x ──PR──> dev ──PR──> staging ──PR──> main ──tag──> rilis
              (mock)      (SIT/UAT)    (trunk)
```

- **dev → staging**: PR saat fitur siap diuji SIT/UAT. CI build web `:staging` + APK SIT.
- **staging → main**: PR saat siap rilis. `main` hanya gate (tidak build).
- **Rilis = tag di `main`** setelah merge: `web-v1.2.3` (rilis web) atau `mobile-v1.2.3` (rilis mobile).
  Tag memicu build production (image `:latest` / APK+AAB). Tag web & mobile terpisah — lihat
  [docs/CICD.md §2](docs/CICD.md).
  ```bash
  git switch main && git pull
  git tag web-v1.2.3 && git push origin web-v1.2.3
  ```
- **`hotfix/*`**: cabang dari `main`, PR balik ke `main`, tag rilis, lalu **back-merge ke `staging` & `dev`**
  agar perbaikan tidak hilang di rilis berikutnya.

## Test-Driven Development (TDD)

Test pakai **vitest** (colocated `*.test.ts` di samping sumber, mis.
[`packages/calc/src/totals.test.ts`](packages/calc/src/totals.test.ts)). **Wajib** untuk perubahan di
`@kasirmu/calc` & `@kasirmu/contracts`; disarankan untuk semua logic baru. Siklus **Red → Green → Refactor**:

- 🔴 **Red** — tulis test dulu yang mendefinisikan perilaku yang diinginkan. Jalankan; test **harus gagal**
  karena kode/rumusnya belum ada (pastikan gagal karena alasan yang benar, bukan typo/import salah).
- 🟢 **Green** — tulis kode **sesederhana mungkin** agar test lulus. Fokus membuat test lulus, bukan solusi sempurna.
- 🔵 **Refactor** — rapikan & optimalkan tanpa mengubah perilaku. Pastikan **semua test tetap lulus**.

```bash
pnpm test                          # semua paket (turbo)
pnpm --filter @kasirmu/calc test   # satu paket
cd packages/calc && pnpm vitest    # mode watch selama loop Red→Green
```

Aturan:

- **Bug fix**: tulis dulu test yang mereproduksi bug (Red) sebelum memperbaiki — jadi regression test.
- **Ubah/tambah rumus `@kasirmu/calc`**: wajib update golden fixtures
  ([`packages/calc/fixtures/*.json`](packages/calc/fixtures)) + test (lihat
  [docs/conventions.md §3 & §10](docs/conventions.md)).
- Jangan commit test yang di-`skip`/dikomentari demi "menghijaukan" CI.

## Checklist PR

- [ ] `typecheck`, `lint`, `test` hijau; `format:check` bersih.
- [ ] PR diarahkan ke branch yang benar (`dev` untuk kerja biasa; `main` hanya untuk `hotfix/*`).
- [ ] TDD: perubahan logic/rumus disertai test (Red→Green); bug fix punya regression test.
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
