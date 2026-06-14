# @kasirmu/types

Tipe TypeScript bersama: primitif (`Rupiah`, `ISODateString`, `Result`), union status
(`TransactionStatus`, dll), envelope API (`ApiResponse<T>`, `PageResponse<T>`), entity domain
(`Product`, `Transaction`, `Shift`, `Member`, …), dan tipe outbox/sync. Pure TS, tanpa runtime.

```ts
import type { Transaction, ApiResponse, Rupiah } from "@kasirmu/types";
```

Sumber kebenaran tipe domain — jangan deklarasikan ulang entity di app.
