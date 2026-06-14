# CI/CD — KasirMu

> Satu pipeline GitHub Actions: [`.github/workflows/ci.yml`](../.github/workflows/ci.yml).
> Web → Docker image (GHCR). Mobile → `eas build` (EAS cloud). Keduanya dipicu dari branch/tag yang sama.

Dokumen ini menjelaskan alur build/test/scan otomatis. Untuk detail profil & build manual mobile,
lihat [`BUILD-MOBILE.md`](./BUILD-MOBILE.md).

---

## 1. Matriks trigger

| Event           | test + trivy + guardian |         Web image (GHCR)          |                 Mobile (EAS)                 |
| --------------- | :---------------------: | :-------------------------------: | :------------------------------------------: |
| Pull Request    |           ✅            |                ❌                 |                      ❌                      |
| push `main`     |           ✅            |                ❌                 |                      ❌                      |
| push `dev`      |           ✅            |   jika **web** berubah → `:dev`   | jika **mobile** berubah → APK `preview-mock` |
| push `staging`  |           ✅            | jika **web** berubah → `:staging` | jika **mobile** berubah → APK `preview-sit`  |
| tag `web-v*`    |           ✅            |     ✅ `:<versi>` + `:latest`     |                      —                       |
| tag `mobile-v*` |           ✅            |                 —                 |          ✅ APK `production` + AAB           |

- **Quality gate** (`test`, `trivy-scan-config`, `trivy-scan-fs`, `guardian-scan`) jalan di **semua** PR & push.
- **Build** hanya di branch rule. `main` & PR tidak build (gate saja).

## 2. Strategi branch & tag

| Ref                 | Tujuan                          | Output                          |
| ------------------- | ------------------------------- | ------------------------------- |
| `main`              | trunk; hanya gate test/scan     | —                               |
| `dev`               | integrasi harian (mode mock)    | web `:dev`, APK mock            |
| `staging`           | uji SIT/UAT (terhubung backend) | web `:staging`, APK SIT         |
| tag `web-v1.2.3`    | rilis **web**                   | image `1.2.3` + `latest`        |
| tag `mobile-v1.2.3` | rilis **mobile**                | APK production + AAB Play Store |

Tag web & mobile **terpisah** agar rilis satu sisi tidak memicu build sisi lain. Alur kerja & model
branch (promosi `dev → staging → main`) ada di [`../CONTRIBUTING.md`](../CONTRIBUTING.md#model-branch).

Rilis dibuat dengan **tag pada `main`** setelah perubahan dipromosikan ke sana:

```bash
git switch main && git pull
# Rilis web
git tag web-v1.2.3 && git push origin web-v1.2.3
# Rilis mobile
git tag mobile-v1.2.3 && git push origin mobile-v1.2.3
```

## 3. Build hanya yang berubah (path filter)

Job `changes` ([`dorny/paths-filter`](https://github.com/dorny/paths-filter)) menentukan area terdampak
di branch `dev`/`staging`:

- `apps/web/**` → build web.
- `apps/mobile/**` → build mobile.
- Shared (`packages/**`, `pnpm-lock.yaml`, `package.json`, `pnpm-workspace.yaml`, `.npmrc`,
  `turbo.json`, `.github/workflows/ci.yml`) → memengaruhi **keduanya**.

> Di **tag** rilis, filter diabaikan — build komponen terkait **selalu** jalan (rilis harus lengkap).

## 4. Jobs

| Job                             | Fungsi                                                       |
| ------------------------------- | ------------------------------------------------------------ |
| `changes`                       | deteksi web/mobile berubah                                   |
| `test`                          | `pnpm typecheck` + `lint` + `test` (turbo, seluruh monorepo) |
| `trivy-scan-config`             | misconfig IaC/Dockerfile                                     |
| `trivy-scan-fs`                 | kerentanan dependency (lockfile)                             |
| `guardian-scan`                 | secret scanning (GitGuardian `ggshield`)                     |
| `build-image`                   | build & push Docker image web ke GHCR                        |
| `post-build-scan`               | `trivy image` scan image hasil build (by digest)             |
| `mobile-dev/staging/production` | `eas build --no-wait` profil sesuai trigger                  |

Trivy gate: `severity: HIGH,CRITICAL`, `exit-code: 1` (fs/image pakai `ignore-unfixed`).

## 5. Secrets & izin (GitHub repo)

| Secret                | Dipakai         | Cara dapat                                                |
| --------------------- | --------------- | --------------------------------------------------------- |
| `GITGUARDIAN_API_KEY` | `guardian-scan` | dashboard.gitguardian.com → API → token (scope `scan`)    |
| `EXPO_TOKEN`          | job mobile      | expo.dev org `kasirmu` → robot `github-ci` → Create token |
| `GITHUB_TOKEN`        | push GHCR       | otomatis (tidak perlu dibuat)                             |

Set di: repo **Settings → Secrets and variables → Actions**. Izin packages sudah diberikan via
`permissions: { packages: write }` di job `build-image`.

## 6. Web sebagai Docker image

- [`apps/web/Dockerfile`](../apps/web/Dockerfile) multi-stage; Next.js `output: "standalone"` +
  `outputFileTracingRoot` (monorepo) di [`next.config.ts`](../apps/web/next.config.ts).
- Build context = **root monorepo** (perlu `packages/*` + lockfile). [`.dockerignore`](../.dockerignore)
  mengecualikan `node_modules`, `.next`, native mobile, dll.
- Image: `ghcr.io/<owner>/kasirmu-web`. Jalankan: `docker run -p 3000:3000 ghcr.io/roxilius/kasirmu-web:dev`.

## 7. Mobile via EAS

- Build di-trigger dari GitHub Actions (`eas build --no-wait`) tetapi **berjalan di EAS cloud**.
  Pakai `EXPO_TOKEN` (robot org `kasirmu`).
- Profil di [`eas.json`](../apps/mobile/eas.json); detail di [`BUILD-MOBILE.md`](./BUILD-MOBILE.md).
- **Tidak** memakai EAS Workflows (`.eas/workflows/`) — semua trigger terpusat di `ci.yml`.

## 8. Memantau hasil

- **GitHub Actions**: tab **Actions** repo → run `CI`.
- **Web image**: repo → **Packages** / `ghcr.io/<owner>/kasirmu-web`.
- **Mobile APK/AAB**: [dashboard EAS](https://expo.dev) (org `kasirmu` → project `kasirmu-app` →
  Builds), atau `eas build:list`.

## 9. Setup Expo (sekali)

- Project `kasirmu-app` ada di org **kasirmu** (`owner` di app.json = `kasirmu`).
- Project GitHub settings → **Base directory = `apps/mobile`** (wajib agar config mobile ketemu).
- Keystore Android dibuat & dikelola EAS (otomatis).
