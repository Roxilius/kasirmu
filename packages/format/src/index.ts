import type { ISODateString, Rupiah } from "@kasirmu/types";

/** Format Rupiah id-ID, mis. 15000 → "Rp 15.000". Tampilan saja (bukan otoritas uang). */
export const formatCurrency = (val: number | null | undefined): string =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(val || 0);

export const formatDateTime = (iso: ISODateString): string =>
  new Date(iso).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

export const formatDate = (iso: ISODateString): string =>
  new Date(iso).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export const formatTime = (iso: ISODateString): string =>
  new Date(iso).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

/** Angka id-ID dengan pemisah ribuan, mis. 1000000 → "1.000.000" (tanpa "Rp"). */
export const formatNumber = (val: number | null | undefined): string =>
  new Intl.NumberFormat("id-ID").format(val || 0);

/** Rupiah ringkas untuk angka besar: "Rp 18,4 jt", "Rp 1,2 m". < 1 juta → {@link formatCurrency}. */
export const formatCurrencyCompact = (val: number | null | undefined): string => {
  const n = val || 0;
  if (n >= 1_000_000_000) return "Rp " + (n / 1_000_000_000).toFixed(1).replace(".", ",") + " m";
  if (n >= 1_000_000) return "Rp " + (n / 1_000_000).toFixed(1).replace(".", ",") + " jt";
  return formatCurrency(n);
};

/** Kelompokkan digit dengan pemisah ribuan: "1000000" → "1.000.000". */
export const groupDigits = (text: string | number | null | undefined): string => {
  const digits = String(text ?? "").replace(/\D/g, "");
  if (!digits) return "";
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

/** Parse teks currency yang diketik/ber-grup kembali ke integer Rupiah. */
export const parseCurrency = (text: string | number | null | undefined): Rupiah =>
  parseInt(String(text ?? "").replace(/\D/g, ""), 10) || 0;
