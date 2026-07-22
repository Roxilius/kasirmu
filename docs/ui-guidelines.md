# KasirMu — UI / Design System Guidelines

Tujuan: tampilan web & mobile **konsisten** dan modern, dengan satu sumber design token.

## 1. Sumber kebenaran: `@kasirmu/theme`

Semua warna, spacing, radius, dan tipografi berasal dari token di `@kasirmu/theme`
(objek TS murni). **Dilarang hardcode** nilai hex/ukuran di komponen.

- **Web**: token dipetakan ke Tailwind v4 (`@theme` / CSS variables di `globals.css`).
- **Mobile**: token dipetakan ke preset Tailwind untuk **NativeWind** + dipakai theme provider.

Mengubah brand color cukup di `@kasirmu/theme` → berubah di kedua app.

**Struktur token warna (`@kasirmu/theme`):** `palette` (brand Mint Breeze + feedback `success/warning/danger/info`
dengan `soft`), `gray` (skala netral abu-abu untuk UI non-brand web), `hues` (palet hue lebar untuk
chart/badge/tag kategori), `semanticColors` (light/dark), `gradients`, `brandExtra`. Konsumen:

- **Web:** `apps/web/src/shared/lib/theme.ts` mengekspor alias (`BRAND`, `ERR`, …) + objek **`COLORS`**
  (semua nilai value-preserving dari token). Pakai `COLORS.gray500`, `COLORS.skyBright`, dst. di
  inline-style/recharts; `bg-primary`/`text-gray-500` untuk className. **Jangan hardcode hex di komponen.**
- **Mobile:** `apps/mobile/src/shared/theme` `Colors` = alias semantik **diturunkan dari `@kasirmu/theme`**
  untuk prop RN (`color=`, `style`); className NativeWind pakai token dari `tailwind.config.js` (mirror theme).

## 2. Library komponen

|          | Web (`apps/web`)                 | Mobile (`apps/mobile`)                                    |
| -------- | -------------------------------- | --------------------------------------------------------- |
| Komponen | **shadcn/ui** (Radix + Tailwind) | **react-native-reusables (rnr)** + **NativeWind**         |
| Lokasi   | `src/components/ui`              | `src/shared/ui`                                           |
| Styling  | class Tailwind                   | class NativeWind (Tailwind untuk RN)                      |
| Ikon     | `lucide-react`                   | `@expo/vector-icons` (+ `lucide-react-native` bila perlu) |
| Grafik   | `recharts`                       | `victory-native` / `react-native-chart-kit`               |

Komponen di-**copy** ke dalam repo (bukan dependency black-box) sehingga bisa dikustomisasi
sesuai token KasirMu — filosofi sama untuk shadcn/ui dan rnr.

## 3. Aturan styling

- Gunakan utility class (Tailwind/NativeWind) sebagai default.
- `StyleSheet` (RN) hanya untuk kasus dinamis ekstrem yang sulit diekspresikan dengan class.
- Jangan campur sumber warna lain; rujuk token theme (mis. `bg-primary`, `text-muted-foreground`).
- Dukungan dark mode mengikuti token (web: class `dark`; mobile: NativeWind `dark:`).

## 4. Aksesibilitas & UX POS

- Target sentuh mobile minimal nyaman untuk kasir (tombol besar pada layar transaksi).
- Angka uang selalu lewat `@kasirmu/format` (`formatCurrency`) — format id-ID (Rp, pemisah ribuan).
- State loading/empty/error eksplisit di setiap layar data.

## 5. Catatan migrasi mobile

`kasirmumobile` lama tidak memakai UI library (StyleSheet manual). Saat memindahkan layar,
ganti style manual dengan komponen rnr + class NativeWind dan token `@kasirmu/theme`.
