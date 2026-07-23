# Build Mobile (Android `.apk` / `.aab`) — KasirMu

> **Platform:** Android · **Stack:** Expo SDK 54 (RN 0.81, New Arch) · **Build:** EAS (cloud)
> **App:** [`apps/mobile`](../apps/mobile) · package: `com.kasirmu.app` · org Expo: `kasirmu`

Panduan profil & **build manual** mobile menjadi installer Android. Tiga profil untuk tiga kebutuhan:
**testing mock**, **testing backend SIT/UAT**, dan **rilis production** (APK distribusi langsung +
AAB Play Store).

> **Build otomatis (CI/CD)** dipicu lewat GitHub Actions (push `dev`/`staging` + tag `mobile-v*`) —
> lihat [`CICD.md`](./CICD.md). Dokumen ini fokus pada profil & cara build manual/lokal.

---

## 1. Mengapa EAS Build (cloud)

`apps/mobile` adalah **managed workflow** (tidak ada folder `android/` native). Build dilakukan di
server Expo (EAS): prebuild → compile Gradle → sign → unduh artefak. Keuntungan vs build lokal:

- Tidak terpengaruh kondisi mesin lokal (di mesin dev saat ini NDK kosong & platform SDK 36 belum
  terpasang — build Gradle lokal berisiko gagal/lambat).
- Keystore production dikelola aman oleh EAS (konsisten antar rilis).
- Sama dengan pola project donor `kasirmumobile`.

Build lokal tetap mungkin sebagai **fallback** (lihat §6).

---

## 2. Konfigurasi yang relevan

| File                                                      | Peran                                                                                                                                             |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`apps/mobile/eas.json`](../apps/mobile/eas.json)         | Profil build + env per-profil (mock/SIT/prod)                                                                                                     |
| [`apps/mobile/app.json`](../apps/mobile/app.json)         | `android.package`, ikon, plugin; `owner: kasirmu` + `extra.eas.projectId` (sudah di-set). `versionCode` dikelola EAS (`appVersionSource: remote`) |
| [`apps/mobile/.env.example`](../apps/mobile/.env.example) | Daftar env runtime (`EXPO_PUBLIC_*`)                                                                                                              |
| [`pnpm-workspace.yaml`](../pnpm-workspace.yaml)           | `nodeLinker: hoisted` — wajib agar EAS/Metro me-resolve monorepo pnpm (pnpm 11 tak lagi membaca `.npmrc`)                                         |

### Pemilihan mode data (mock vs backend)

Switch lewat env **`EXPO_PUBLIC_API_BASE_URL`** (di-inline saat build):

- **kosong** → app pakai data **mock** (`@kasirmu/mock`), jalan tanpa jaringan.
- **berisi URL** → app memanggil backend (Spring Boot) via HTTP.

> Penting: EAS **tidak** membaca file `.env` lokal saat build cloud. `.env` lokal hanya untuk
> `expo start` / build lokal Gradle (§6.1).
>
> **URL backend TIDAK di-hardcode di repo.** Profil `preview-sit`/`production*` memakai field
> `"environment"` di `eas.json` → `EXPO_PUBLIC_API_BASE_URL` diambil dari **EAS Environment
> Variables** (dashboard [expo.dev](https://expo.dev) → project `kasirmu` → **Environment
> variables**, set untuk environment `preview` & `production`). Ganti URL = edit di dashboard,
> tanpa commit.
>
> Untuk mode **mock**, `EXPO_PUBLIC_API_BASE_URL` memang **tidak diset**. App membaca var yang
> tidak ada sebagai `""` (lihat [`src/config/env.ts`](../apps/mobile/src/config/env.ts)) →
> otomatis mode mock.

---

## 3. Profil build (`eas.json`)

| Profil           | Output                | `EXPO_PUBLIC_API_BASE_URL` | Kegunaan                                  |
| ---------------- | --------------------- | -------------------------- | ----------------------------------------- |
| `development`    | dev client (internal) | (mock)                     | Debug dengan dev client + hot reload      |
| `preview-mock`   | **APK**               | (mock)                     | QA/demo tanpa backend                     |
| `preview-sit`    | **APK**               | URL SIT/UAT                | Uji integrasi dengan backend SIT/UAT      |
| `production`     | **APK**               | URL production             | Distribusi langsung (sideload, non-store) |
| `production-aab` | **AAB**               | URL production             | Upload ke **Google Play Store**           |

> URL SIT/production diambil dari **EAS Environment Variables** (lihat §2) — wajib diisi di
> dashboard expo.dev sebelum build SIT/prod. `production*` memakai `autoIncrement: true` →
> `versionCode` naik otomatis.

---

> **Node 22 wajib di EAS.** `pnpm@11.5.3` (lihat `packageManager` di root) butuh **Node ≥ 22.13**
> (memakai modul `node:sqlite`). Runner EAS default Node 20 → install gagal. Karena itu semua profil
> meng-`extends` profil `base` yang menetapkan `"node": "22.18.0"`. Jangan hapus field ini.

## 4. Setup awal

Project EAS **sudah dibuat** (`projectId` + `owner: kasirmu` ada di `app.json`, di org `kasirmu`).
Untuk build manual dari mesin baru cukup login:

```bash
eas --version        # jika belum: pnpm add -g eas-cli
eas login            # login akun Expo (anggota org kasirmu)
```

> `eas init` **tidak perlu diulang** — itu sudah dilakukan saat project pertama kali dibuat.

---

## 5. Membangun APK / AAB

Jalankan dari `apps/mobile`:

```bash
# Testing dengan mock (tanpa backend)
eas build -p android --profile preview-mock

# Testing terhubung backend SIT/UAT
eas build -p android --profile preview-sit

# Rilis production — APK untuk distribusi langsung
eas build -p android --profile production

# Rilis production — AAB untuk Google Play Store
eas build -p android --profile production-aab
```

- **Keystore:** pada build `production*` pertama, EAS menawarkan generate keystore otomatis —
  setujui agar signing konsisten. Untuk Play Store, gunakan output `production-aab`.
- **Unduh hasil:** EAS memberi link unduh saat selesai; atau `eas build:list`, atau dari
  [dashboard Expo](https://expo.dev). APK bisa langsung di-install; AAB diunggah ke Play Console.
- **Submit ke Play (opsional):** `eas submit -p android --profile production` (perlu kredensial
  service account Google Play).

---

## 6. Alternatif build tanpa cloud EAS

Tiga jalur selain EAS cloud — semuanya berbasis `expo prebuild` (generate `android/` native lalu
compile Gradle). Folder `android/`/`ios/` hasil prebuild **ephemeral & sudah di-`.gitignore`** —
jangan di-commit (tetap managed workflow).

### 6.1 Build lokal: prebuild + Gradle

Berisiko pada mesin dev saat ini (NDK kosong, platform SDK 36 belum ada, Java 21 — Gradle RN 0.81
disarankan **Java 17**).

```bash
# 1) Pastikan Java 17 aktif + platform/NDK Android tersedia (atau biarkan Gradle auto-download)
# 2) Atur mode data SEBELUM prebuild (EXPO_PUBLIC_* di-inline):
#    edit apps/mobile/.env  → EXPO_PUBLIC_API_BASE_URL=...

cd apps/mobile
pnpm prebuild:android                      # = expo prebuild --clean -p android
cd android
./gradlew assembleRelease                  # APK → app/build/outputs/apk/release/
# atau: ./gradlew bundleRelease            # AAB → app/build/outputs/bundle/release/
```

> Tanpa setup tambahan, APK release di-sign **debug keystore** (bisa di-install untuk testing,
> tidak untuk Play Store). Signing keystore rilis: lihat §7.

### 6.2 Build lokal: `eas build --local`

Pakai config `eas.json` yang sama (profil, env, Node), tapi build jalan di mesin sendiri — tidak
antre/memakai kuota cloud EAS. Tetap butuh login akun Expo (credential keystore diambil dari EAS).

```bash
cd apps/mobile
pnpm build:apk:local                       # = eas build -p android --profile preview-mock --local
# profil lain: eas build -p android --profile preview-sit --local
```

> ⚠️ **Tidak jalan di Windows native** — hanya macOS/Linux (di Windows: lewat WSL).

### 6.3 Build CI: GitHub Actions + Gradle (tanpa EAS/EXPO_TOKEN)

Workflow [`mobile-apk.yml`](../.github/workflows/mobile-apk.yml) — **manual** (`workflow_dispatch`):

1. Buka tab **Actions** → **Mobile APK (Gradle)** → **Run workflow**.
2. Pilih **branch** (`dev`/`staging`/`main`) dan **profil env** (`mock`/`sit`/`production`).
3. Hasil `.apk` diunduh dari **artifact** run tersebut (retensi 14 hari).

Runner Ubuntu sudah menyediakan JDK 17 + Android SDK. APK di-sign **release keystore** dari
GitHub Secrets — wajib setup §7 sekali di awal.

URL backend untuk profil `sit`/`production` dibaca dari **GitHub Repository Variables**
(**Settings → Secrets and variables → Actions → tab Variables** — bukan Secrets, URL bukan rahasia):

| Variable              | Isi                    |
| --------------------- | ---------------------- |
| `KASIRMU_API_URL_SIT` | URL backend SIT/UAT    |
| `KASIRMU_API_URL_PROD`| URL backend production |

Profil `mock` tidak butuh variable apa pun.

---

## 7. Release keystore untuk jalur Gradle (sekali setup)

Jalur §6.3 (dan §6.1 bila ingin sign rilis) memakai keystore sendiri — terpisah dari keystore EAS.

```bash
# 1) Generate keystore (sekali saja; simpan file & password di tempat aman — password manager).
#    JANGAN commit file .jks (sudah di-.gitignore).
keytool -genkeypair -v -keystore kasirmu-release.jks -alias kasirmu -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=KasirMu"


# 2) Encode base64 (untuk disimpan sebagai secret):
#    Linux/macOS : base64 -w0 kasirmu-release.jks
#    PowerShell  : [Convert]::ToBase64String([IO.File]::ReadAllBytes("kasirmu-release.jks")) | Set-Clipboard
```

Simpan 4 secret di GitHub repo (**Settings → Secrets and variables → Actions**):

| Secret                      | Isi                              |
| --------------------------- | -------------------------------- |
| `ANDROID_KEYSTORE_BASE64`   | hasil encode base64 file `.jks`  |
| `ANDROID_KEYSTORE_PASSWORD` | password keystore                |
| `ANDROID_KEY_ALIAS`         | alias key (mis. `kasirmu`)       |
| `ANDROID_KEY_PASSWORD`      | password alias (umumnya = store) |

> ⚠️ **Keystore hilang = aplikasi terpasang tidak akan pernah bisa di-update** (Android menolak
> tanda tangan berbeda). Backup file `.jks` di lokasi aman.
>
> Catatan: keystore EAS (§5) dan keystore ini **berbeda** → APK dari jalur EAS dan jalur Gradle
> tidak bisa saling update; device harus uninstall dulu saat berpindah jalur. Konsistenkan satu
> jalur per fase (mis. demo/UAT via Gradle CI, rilis Play Store via EAS).

---

## 8. Verifikasi

1. **Sanity sebelum build:** `pnpm install` lalu `pnpm --filter ./apps/mobile typecheck`.
2. **Install & jalankan APK:**
   ```bash
   adb install -r <file>.apk     # adb di %ANDROID_HOME%\platform-tools
   ```
   App harus sampai layar login/POS tanpa crash.
3. **Cek mode data:**
   - `preview-mock` → produk dummy muncul, jalan tanpa jaringan.
   - `preview-sit` → request mengarah ke URL SIT (cek via login terhadap backend).
4. **Production:** `apksigner verify <file>.apk` (APK ter-sign) & `versionCode` naik tiap build.

---

## 9. Catatan & keputusan

- **Build otomatis**: push `dev` → APK mock, push `staging` → APK SIT, tag `mobile-v*` → production+AAB
  (via GitHub Actions, lihat [`CICD.md`](./CICD.md)). Build manual di §5 tetap berlaku kapan saja;
  build APK on-demand tanpa EAS via workflow §6.3.
- **Package name** `com.kasirmu.app` — unik & **tidak boleh berubah** setelah rilis ke Play Store.
- **URL backend** SIT & production tidak di-hardcode di repo: jalur EAS baca **EAS Environment
  Variables** (expo.dev, §2), jalur Gradle CI baca **GitHub Variables** (§6.3) — keduanya wajib
  diisi sebelum build SIT/prod.
- Backend Spring Boot belum ada → gunakan `preview-mock` untuk demo sekarang; `preview-sit`/`production`
  baru berguna setelah backend tersedia (lihat [`README.md`](./README.md) §3).
