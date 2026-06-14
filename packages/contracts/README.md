# @kasirmu/contracts

Skema **zod** untuk validasi boundary: envelope (`apiResponseSchema`, `pageResponseSchema`,
`parseApiResponse`), `loginRequestSchema`, `createTransactionRequestSchema`, dll. Tipe manual di
`@kasirmu/types` adalah spesifikasi; skema ini memvalidasi data di runtime.

```ts
import { parseApiResponse, createTransactionRequestSchema } from "@kasirmu/contracts";
```
