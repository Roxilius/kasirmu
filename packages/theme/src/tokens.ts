/**
 * Design tokens KasirMu — tema "Mint Breeze" (teal/mint), menyesuaikan UI mobile asli.
 * SATU sumber kebenaran untuk web (Tailwind v4 / shadcn) & mobile (NativeWind / rnr).
 * Objek TS murni; tiap app memetakannya ke Tailwind/CSS-vars. Jangan hardcode warna di komponen.
 */

/** Palet warna mentah (hex). */
export const palette = {
  white: "#ffffff",
  black: "#000000",
  // Brand — Mint Breeze (teal–mint).
  primary: {
    DEFAULT: "#1daa8b",
    50: "#eafbf4",
    100: "#d9f5ec",
    200: "#b8e8d9",
    300: "#7fe7c8",
    400: "#4fd1b5",
    500: "#1daa8b",
    600: "#169581",
    700: "#0f7a65",
    800: "#0c6353",
    900: "#0f3d33",
  },
  // Secondary — coral peach (kontras hangat).
  secondary: {
    DEFAULT: "#ff8a65",
    light: "#ffab91",
    soft: "#ffe6dc",
  },
  // Netral ber-tint teal (teks & garis).
  neutral: {
    50: "#f3faf7",
    100: "#ddf3eb",
    200: "#b8e8d9",
    300: "#9bc7bb",
    400: "#7a958c",
    500: "#3d5b53",
    600: "#2c463f",
    700: "#1e4a3e",
    800: "#163029",
    900: "#0f3d33",
    950: "#0a1f1a",
  },
  // Tiap warna feedback punya `soft` (latar chip/banner) + `600` (teks/ikon di atas soft).
  success: { 500: "#43a047", 600: "#2e7d32", soft: "#e7f5e9" },
  warning: { 500: "#f9a825", 600: "#f57f17", soft: "#fdf2e0" },
  danger: { 500: "#e53935", 600: "#c62828", soft: "#fdeceb" },
  info: { 500: "#039be5", 600: "#0277bd", soft: "#e7f1fb" },
} as const;

/**
 * Skala abu-abu netral (setara Tailwind `gray`) untuk UI non-brand di WEB
 * (teks sekunder, border, latar). Terpisah dari `palette.neutral` yang ber-tint teal.
 */
export const gray = {
  25: "#fafafa",
  50: "#f9fafb",
  100: "#f3f4f6",
  200: "#e5e7eb",
  300: "#d1d5db",
  400: "#9ca3af",
  500: "#6b7280",
  600: "#4b5563",
  700: "#374151",
  900: "#111827",
} as const;

/**
 * Palet hue lebar untuk **chart, badge, & tag kategori** (web admin/owner). Tiap hue punya
 * tingkat yang dipakai UI (bg lembut → teks/garis kuat). Value-preserving dari desain lama.
 */
export const hues = {
  red: {
    100: "#fee2e2",
    300: "#fca5a5",
    500: "#ef4444",
    600: "#dc2626",
    700: "#b91c1c",
    800: "#991b1b",
  },
  rose: {
    errFg: "#a32d2d",
    errBg: "#fcebeb",
    alt: "#c0392b",
    dark: "#7b2020",
    dark2: "#7a1f1f",
    bright: "#e24b4a",
    soft: "#f09595",
    bg: "#fff5f5",
  },
  amber: { 50: "#fffbeb", 100: "#fef3c7", 500: "#f59e0b", 800: "#92400e" },
  orange: { 50: "#fff7ed", 800: "#9a3412" },
  gold: {
    fg: "#854f0b",
    fg2: "#633806",
    fg3: "#7b4100",
    mid: "#ef9f27",
    soft: "#fac775",
    soft2: "#ffcc80",
    bg: "#fff8e5",
    bg2: "#fff3e0",
    bg3: "#faeeda",
  },
  green: {
    100: "#d1fae5",
    300: "#6ee7b7",
    500: "#10b981",
    600: "#059669",
    700: "#047857",
    800: "#065f46",
  },
  blue: { 100: "#dbeafe", 500: "#3b82f6" },
  indigo: { 100: "#e0e7ff" },
  sky: {
    fg: "#185fa5",
    bright: "#378add",
    bg: "#e6f1fb",
    dark: "#0c447c",
    soft: "#9ec3e8",
    darkest: "#0e1a2b",
  },
  violet: {
    50: "#f5f3ff",
    300: "#c4b5fd",
    500: "#8b5cf6",
    600: "#7c3aed",
    800: "#5b21b6",
    bg: "#eee8fb",
  },
  pink: { 100: "#fce7f3", 500: "#ec4899" },
} as const;

/** Varian brand bespoke (di luar skala `palette.primary`) yang dipakai web. */
export const brandExtra = { dark2: "#0f6e56", mint: "#9fe1cb", mintBg: "#f0fbf6" } as const;

/** Stop gradien "Mint Breeze" (header, tombol utama). */
export const gradients = {
  mint: ["#1daa8b", "#4fd1b5"] as const,
  mintSoft: ["#7fe7c8", "#4fd1b5", "#1daa8b"] as const,
};

/** Token semantik (penamaan ala shadcn) — light & dark. */
export const semanticColors = {
  light: {
    background: "#eafbf4", // kanvas pale mint
    foreground: "#0f3d33",
    muted: "#ddf3eb",
    mutedForeground: "#7a958c",
    border: "#b8e8d9",
    input: "#b8e8d9",
    primary: "#1daa8b",
    primaryForeground: "#ffffff",
    secondary: "#ff8a65",
    secondaryForeground: "#ffffff",
    success: "#2e7d32",
    warning: "#f57f17",
    danger: "#c62828",
    surface: "#ffffff",
  },
  dark: {
    background: "#0a1f1a",
    foreground: "#eafbf4",
    muted: "#163029",
    mutedForeground: "#9bc7bb",
    border: "#1e4a3e",
    input: "#1e4a3e",
    primary: "#4fd1b5",
    primaryForeground: "#06241d",
    secondary: "#ff8a65",
    secondaryForeground: "#06241d",
    success: "#43a047",
    warning: "#f9a825",
    danger: "#e53935",
    surface: "#0f3d33",
  },
} as const;

export const spacing = {
  0: 0,
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
} as const;

export const radii = {
  none: 0,
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const fontSizes = {
  xs: 10,
  sm: 12,
  md: 14,
  base: 16,
  lg: 18,
  xl: 20,
  "2xl": 24,
  "3xl": 30,
} as const;

export const fontWeights = {
  regular: "400",
  medium: "500",
  semibold: "600",
  bold: "700",
  extrabold: "800",
} as const;

export const shadows = {
  sm: "0 1px 4px rgba(29,170,139,0.08)",
  md: "0 3px 8px rgba(29,170,139,0.12)",
  lg: "0 6px 16px rgba(29,170,139,0.16)",
} as const;
