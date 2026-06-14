# @kasirmu/theme

Design tokens lintas-platform (SATU sumber warna): `palette`, `semanticColors` (light/dark),
`spacing`, `radii`, `fontSizes`, `fontWeights`, `shadows`, dan `tailwindThemeExtend` untuk
memetakan ke Tailwind/NativeWind.

```ts
import { tailwindThemeExtend, semanticColors } from "@kasirmu/theme";
```

- Web (Tailwind v4 / shadcn): map ke `@theme` / CSS vars.
- Mobile (NativeWind / rnr): pakai di `tailwind.config.js`.
