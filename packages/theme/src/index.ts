export * from "./tokens";

import {
  palette,
  radii,
  spacing,
  fontSizes,
  fontWeights,
  semanticColors,
} from "./tokens";

/**
 * Bentuk `theme.extend` Tailwind dari token. Dipakai kedua app:
 * - web: di tailwind/CSS-vars (Tailwind v4)
 * - mobile: di tailwind.config.js (NativeWind)
 *
 * Catatan: NativeWind butuh nilai dengan satuan (px), maka spacing/radii dipetakan ke string.
 */
export const tailwindThemeExtend = {
  colors: {
    primary: palette.primary,
    neutral: palette.neutral,
    success: palette.success,
    warning: palette.warning,
    danger: palette.danger,
  },
  borderRadius: Object.fromEntries(
    Object.entries(radii).map(([k, v]) => [k, typeof v === "number" ? `${v}px` : v]),
  ),
  spacing: Object.fromEntries(Object.entries(spacing).map(([k, v]) => [k, `${v}px`])),
  fontSize: Object.fromEntries(Object.entries(fontSizes).map(([k, v]) => [k, `${v}px`])),
  fontWeight: fontWeights,
} as const;

export type SemanticColorScheme = keyof typeof semanticColors;
export type SemanticColors = (typeof semanticColors)[SemanticColorScheme];
