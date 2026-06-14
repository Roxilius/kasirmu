import type { Rupiah } from "@kasirmu/types";

/**
 * Pembulatan Rupiah — HALF_UP (mis. 33.333,5 → 33.334).
 * WAJIB dipakai di SEMUA langkah perhitungan uang agar client cocok dengan
 * server ±Rp0. Backend (Java) wajib memakai RoundingMode.HALF_UP yang setara.
 * Untuk angka non-negatif (kasus POS), Math.round() = HALF_UP.
 */
export const roundRp = (n: number): Rupiah => Math.round(n);
