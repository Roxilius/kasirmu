// Adapter tipis ke @kasirmu/format — SATU sumber format (jangan re-implement; conventions §2).
// Nama lama (fmtRp/fmtNumber/fmtRpCompact) dipertahankan agar konsumen tak perlu berubah.
export {
  formatCurrency as fmtRp,
  formatNumber as fmtNumber,
  formatCurrencyCompact as fmtRpCompact,
} from "@kasirmu/format";
