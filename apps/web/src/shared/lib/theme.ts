// Token warna web = SATU sumber dari @kasirmu/theme. JANGAN hardcode hex di komponen — pakai
// konstanta di sini / objek COLORS. Ubah warna cukup di packages/theme. Lihat docs/ui-guidelines.md.
import { palette, gray, hues, brandExtra } from "@kasirmu/theme";

// Alias semantik lama (inline-style/chart) — dipertahankan agar konsumen tak perlu berubah.
export const BRAND = palette.primary.DEFAULT; // #1daa8b
export const BRAND_DARK = palette.primary[700];
export const BRAND_LIGHT = palette.primary[100];
export const ERR_BG = palette.danger.soft;
export const ERR = palette.danger[600];
export const WARN_BG = palette.warning.soft;
export const WARN = palette.warning[600];
export const INFO_BG = palette.info.soft;
export const INFO = palette.info[600];

/**
 * Palet web lengkap (gray netral + brand + multi-hue chart/badge/kategori), value-preserving dari
 * desain lama. Semua nilai berasal dari @kasirmu/theme (`gray`, `hues`, `palette`, `brandExtra`).
 */
export const COLORS = {
  // Brand (Mint Breeze)
  brand: palette.primary.DEFAULT,
  brandDark: palette.primary[800],
  brandDark2: brandExtra.dark2,
  brandLight: palette.primary[100],
  brandBg: palette.primary[50],
  mint: brandExtra.mint,
  mintBg: brandExtra.mintBg,
  // Gray netral
  gray25: gray[25],
  gray50: gray[50],
  gray100: gray[100],
  gray200: gray[200],
  gray300: gray[300],
  gray400: gray[400],
  gray500: gray[500],
  gray600: gray[600],
  gray700: gray[700],
  gray900: gray[900],
  // Green / emerald
  green100: hues.green[100],
  green300: hues.green[300],
  green500: hues.green[500],
  green600: hues.green[600],
  green700: hues.green[700],
  green800: hues.green[800],
  // Red / rose
  red100: hues.red[100],
  red300: hues.red[300],
  red500: hues.red[500],
  red600: hues.red[600],
  red700: hues.red[700],
  red800: hues.red[800],
  roseErrFg: hues.rose.errFg,
  roseErrBg: hues.rose.errBg,
  roseAlt: hues.rose.alt,
  roseDark: hues.rose.dark,
  roseDark2: hues.rose.dark2,
  roseBright: hues.rose.bright,
  roseSoft: hues.rose.soft,
  roseBg: hues.rose.bg,
  // Amber / orange / gold
  amber50: hues.amber[50],
  amber100: hues.amber[100],
  amber500: hues.amber[500],
  amber800: hues.amber[800],
  orange50: hues.orange[50],
  orange800: hues.orange[800],
  goldFg: hues.gold.fg,
  goldFg2: hues.gold.fg2,
  goldFg3: hues.gold.fg3,
  goldMid: hues.gold.mid,
  goldSoft: hues.gold.soft,
  goldSoft2: hues.gold.soft2,
  goldBg: hues.gold.bg,
  goldBg2: hues.gold.bg2,
  goldBg3: hues.gold.bg3,
  // Blue / indigo / sky
  blue100: hues.blue[100],
  blue500: hues.blue[500],
  indigo100: hues.indigo[100],
  skyFg: hues.sky.fg,
  skyBright: hues.sky.bright,
  skyBg: hues.sky.bg,
  skyDark: hues.sky.dark,
  skySoft: hues.sky.soft,
  skyDarkest: hues.sky.darkest,
  // Violet / pink
  violet50: hues.violet[50],
  violet300: hues.violet[300],
  violet500: hues.violet[500],
  violet600: hues.violet[600],
  violet800: hues.violet[800],
  violetBg: hues.violet.bg,
  pink100: hues.pink[100],
  pink500: hues.pink[500],
} as const;
