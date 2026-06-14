# @kasirmu/calc

**Satu-satunya** sumber kalkulasi uang KasirMu. `roundRp` (HALF_UP), `effectiveUnitPrice`,
`isWholesale`, `computeTotals` (subtotal→−diskon→+pajak), `agingBucket`/`ageDays` (now di-inject),
`uuid` (idempotency key). Deterministik; total wajib cocok server **±Rp0**.

```ts
import { computeTotals, effectiveUnitPrice, roundRp } from "@kasirmu/calc";
```

Golden fixtures: `fixtures/totals.fixtures.json` (juga acuan test backend). Ubah rumus =
update fixtures + `pnpm --filter @kasirmu/calc test`.
