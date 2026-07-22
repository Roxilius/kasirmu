// Theme runtime mobile (Mint Breeze) — SATU sumber dari @kasirmu/theme (jangan hardcode hex di sini).
// Dipakai layar yang diport dari app lama (StyleSheet) + komponen RN (prop color/style).
// Untuk className NativeWind pakai token Tailwind (bg-primary, dst.) dari tailwind.config (mirror theme).
import { palette, gradients, semanticColors, spacing, radii, fontSizes } from "@kasirmu/theme";

const light = semanticColors.light;

export const Colors = {
  primary: palette.primary.DEFAULT,
  primaryLight: palette.primary[400],
  primaryDark: palette.primary[700],
  primarySoft: palette.primary[100],

  secondary: palette.secondary.DEFAULT,
  secondaryLight: palette.secondary.light,
  secondarySoft: palette.secondary.soft,

  gradientStart: gradients.mintSoft[0],
  gradientMid: gradients.mintSoft[1],
  gradientEnd: gradients.mintSoft[2],

  white: palette.white,
  background: light.background,
  cardBg: light.surface,
  border: light.border,
  borderLight: palette.neutral[100],

  textPrimary: light.foreground,
  textSecondary: palette.neutral[500],
  textLight: palette.neutral[400],
  textOnPrimary: palette.white,
  textOnSecondary: palette.white,

  success: palette.success[600],
  successLight: palette.success.soft,
  warning: palette.warning[600],
  warningLight: palette.warning.soft,
  error: palette.danger[600],
  errorLight: palette.danger.soft,
  info: palette.info[600],
  infoLight: palette.info.soft,
} as const;

export const Fonts = {
  regular: "System",
  sizes: {
    xs: fontSizes.xs,
    sm: fontSizes.sm,
    md: fontSizes.md,
    base: fontSizes.base,
    lg: fontSizes.lg,
    xl: fontSizes.xl,
    xxl: fontSizes["2xl"],
    xxxl: fontSizes["3xl"],
  },
} as const;

export const Spacing = spacing;

export const Radius = radii;

const shadowColor = palette.primary.DEFAULT;
export const Shadow = {
  sm: {
    shadowColor,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 8,
  },
} as const;
