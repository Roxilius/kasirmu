import type { Transaction } from "@kasirmu/types";
import {
  ID_TRX_001, ID_TRX_002, ID_TRX_003, ID_TRX_004,
  ID_TRX_005, ID_TRX_006, ID_TRX_007, ID_TRX_008,
  ID_TRX_009, ID_TRX_010, ID_TRX_011, ID_TRX_012,
  ID_TRX_013, ID_TRX_014, ID_TRX_015, ID_TRX_016,
  ID_KASIR_AHMAD, ID_KASIR_SITI, ID_KASIR_RIZKY,
  ID_OUTLET_MENTENG, ID_OUTLET_TEBET,
  ID_SHIFT_AHMAD_TODAY, ID_SHIFT_SITI_TODAY, ID_SHIFT_RIZKY_TODAY,
  ID_SHIFT_AHMAD_YEST,  ID_SHIFT_SITI_YEST,  ID_SHIFT_RIZKY_YEST,
  ID_PROD_KOPI_SUSU, ID_PROD_ES_TEH, ID_PROD_NASI_GORENG,
  ID_PROD_KERIPIK_TEMPE,
  ID_VAR_KOPI_REGULAR, ID_VAR_NASI_BIASA,
  ID_VAR_ES_TEH_DEFAULT, ID_VAR_KERIPIK_DEFAULT,
  ID_DISC_MEMBER,
} from "./ids";

function getDt(now: Date, daysAgo: number, hour: number, min = 0): string {
  const d = new Date(now.getTime());
  d.setUTCDate(d.getUTCDate() - daysAgo);
  d.setUTCHours(hour, min, 0, 0);
  return d.toISOString();
}

export function createMockTransactions(now: Date): Transaction[] {
  return [
    // ── Today (2026-05-24) — Outlet Menteng, Ahmad ──────────────────
    {
      id: ID_TRX_001,
      code: "TRX-20260524-001",
      outletId: ID_OUTLET_MENTENG,
      outletName: "Outlet Pusat - Menteng",
      kasirId: ID_KASIR_AHMAD,
      kasirName: "Ahmad Fauzi",
      shiftId: ID_SHIFT_AHMAD_TODAY,
      items: [
        { productId: ID_PROD_KOPI_SUSU, variantId: ID_VAR_KOPI_REGULAR, variantName: "Regular",   productName: "Kopi Susu Gula Aren", qty: 2, unit: "gelas", hargaJual: 18_000, hargaBeli: 7_500,  subtotal: 36_000 },
        { productId: ID_PROD_NASI_GORENG, variantId: ID_VAR_NASI_BIASA, variantName: "Biasa", productName: "Nasi Goreng Spesial", qty: 1, unit: "porsi", hargaJual: 25_000, hargaBeli: 12_000, subtotal: 25_000 },
      ],
      subtotal: 61_000, discount: 0, tax: 0, total: 61_000,
      method: "tunai", status: "completed", createdAt: getDt(now, 0, 8, 15),
    },
    {
      id: ID_TRX_002,
      code: "TRX-20260524-002",
      outletId: ID_OUTLET_MENTENG,
      outletName: "Outlet Pusat - Menteng",
      kasirId: ID_KASIR_AHMAD,
      kasirName: "Ahmad Fauzi",
      shiftId: ID_SHIFT_AHMAD_TODAY,
      items: [
        { productId: ID_PROD_ES_TEH, variantId: ID_VAR_ES_TEH_DEFAULT, productName: "Es Teh Manis", qty: 3, unit: "gelas", hargaJual: 8_000, hargaBeli: 2_000, subtotal: 24_000 },
      ],
      // discount Rp5.000, tax 0 → total = 24.000 − 5.000 = 19.000
      subtotal: 24_000, discount: 5_000, tax: 0, total: 19_000,
      method: "qris", status: "completed", createdAt: getDt(now, 0, 9, 30),
    },
    {
      id: ID_TRX_003,
      code: "TRX-20260524-003",
      outletId: ID_OUTLET_MENTENG,
      outletName: "Outlet Pusat - Menteng",
      kasirId: ID_KASIR_SITI,
      kasirName: "Siti Rahayu",
      shiftId: ID_SHIFT_SITI_TODAY,
      items: [
        { productId: ID_PROD_KOPI_SUSU, variantId: ID_VAR_KOPI_REGULAR, variantName: "Regular",     productName: "Kopi Susu Gula Aren", qty: 1, unit: "gelas",   hargaJual: 18_000, hargaBeli: 7_500, subtotal: 18_000 },
        { productId: ID_PROD_KERIPIK_TEMPE, variantId: ID_VAR_KERIPIK_DEFAULT, productName: "Keripik Tempe",       qty: 2, unit: "bungkus", hargaJual:  5_000, hargaBeli: 2_500, subtotal: 10_000 },
      ],
      // cancel_requested — excluded from revenue calculations
      subtotal: 28_000, discount: 0, tax: 0, total: 28_000,
      method: "tunai", status: "cancel_requested",
      cancelReason: "Pelanggan salah pesan, minta ganti menu",
      createdAt: getDt(now, 0, 10, 5),
    },
    {
      id: ID_TRX_004,
      code: "TRX-20260524-004",
      outletId: ID_OUTLET_MENTENG,
      outletName: "Outlet Pusat - Menteng",
      kasirId: ID_KASIR_SITI,
      kasirName: "Siti Rahayu",
      shiftId: ID_SHIFT_SITI_TODAY,
      items: [
        { productId: ID_PROD_NASI_GORENG, variantId: ID_VAR_NASI_BIASA, variantName: "Biasa", productName: "Nasi Goreng Spesial", qty: 2, unit: "porsi", hargaJual: 25_000, hargaBeli: 12_000, subtotal: 50_000 },
        { productId: ID_PROD_ES_TEH, variantId: ID_VAR_ES_TEH_DEFAULT,      productName: "Es Teh Manis",        qty: 2, unit: "gelas", hargaJual:  8_000, hargaBeli:  2_000, subtotal: 16_000 },
      ],
      // subtotal 66.000, discount 6.000 → net 60.000, tax 10% = 6.000 → total 66.000
      subtotal: 66_000, discount: 6_000, discountId: ID_DISC_MEMBER, discountName: "Diskon Member", tax: 6_000, total: 66_000,
      method: "kartu", status: "completed", createdAt: getDt(now, 0, 11, 20),
    },

    // ── Today (2026-05-24) — Outlet Tebet, Rizky ─────────────────────
    {
      id: ID_TRX_005,
      code: "TRX-20260524-005",
      outletId: ID_OUTLET_TEBET,
      outletName: "Outlet Cabang - Tebet",
      kasirId: ID_KASIR_RIZKY,
      kasirName: "Rizky Pratama",
      shiftId: ID_SHIFT_RIZKY_TODAY,
      items: [
        { productId: ID_PROD_KERIPIK_TEMPE, variantId: ID_VAR_KERIPIK_DEFAULT, productName: "Keripik Tempe", qty: 5, unit: "bungkus", hargaJual: 5_000, hargaBeli: 2_500, subtotal: 25_000 },
      ],
      subtotal: 25_000, discount: 0, tax: 0, total: 25_000,
      method: "tunai", status: "completed", createdAt: getDt(now, 0, 9, 0),
    },
    {
      id: ID_TRX_006,
      code: "TRX-20260524-006",
      outletId: ID_OUTLET_TEBET,
      outletName: "Outlet Cabang - Tebet",
      kasirId: ID_KASIR_RIZKY,
      kasirName: "Rizky Pratama",
      shiftId: ID_SHIFT_RIZKY_TODAY,
      items: [
        { productId: ID_PROD_KOPI_SUSU, variantId: ID_VAR_KOPI_REGULAR, variantName: "Regular",   productName: "Kopi Susu Gula Aren", qty: 4, unit: "gelas", hargaJual: 18_000, hargaBeli:  7_500, subtotal:  72_000 },
        { productId: ID_PROD_NASI_GORENG, variantId: ID_VAR_NASI_BIASA, variantName: "Biasa", productName: "Nasi Goreng Spesial", qty: 2, unit: "porsi", hargaJual: 25_000, hargaBeli: 12_000, subtotal:  50_000 },
      ],
      // subtotal 122.000, discount 12.000 → total 110.000
      subtotal: 122_000, discount: 12_000, discountId: ID_DISC_MEMBER, discountName: "Diskon Member", tax: 0, total: 110_000,
      method: "qris", status: "completed", createdAt: getDt(now, 0, 10, 45),
    },

    // ── Yesterday (2026-05-23) — Outlet Menteng, Ahmad ───────────────
    {
      id: ID_TRX_007,
      code: "TRX-20260523-001",
      outletId: ID_OUTLET_MENTENG,
      outletName: "Outlet Pusat - Menteng",
      kasirId: ID_KASIR_AHMAD,
      kasirName: "Ahmad Fauzi",
      shiftId: ID_SHIFT_AHMAD_YEST,
      items: [
        { productId: ID_PROD_KOPI_SUSU, variantId: ID_VAR_KOPI_REGULAR, variantName: "Regular", productName: "Kopi Susu Gula Aren", qty: 5, unit: "gelas", hargaJual: 18_000, hargaBeli: 7_500, subtotal: 90_000 },
        { productId: ID_PROD_ES_TEH, variantId: ID_VAR_ES_TEH_DEFAULT,    productName: "Es Teh Manis",        qty: 3, unit: "gelas", hargaJual:  8_000, hargaBeli: 2_000, subtotal: 24_000 },
      ],
      subtotal: 114_000, discount: 0, tax: 0, total: 114_000,
      method: "tunai", status: "completed", createdAt: getDt(now, 1, 8, 30),
    },
    {
      id: ID_TRX_008,
      code: "TRX-20260523-002",
      outletId: ID_OUTLET_MENTENG,
      outletName: "Outlet Pusat - Menteng",
      kasirId: ID_KASIR_AHMAD,
      kasirName: "Ahmad Fauzi",
      shiftId: ID_SHIFT_AHMAD_YEST,
      items: [
        { productId: ID_PROD_NASI_GORENG, variantId: ID_VAR_NASI_BIASA, variantName: "Biasa", productName: "Nasi Goreng Spesial", qty: 3, unit: "porsi", hargaJual: 25_000, hargaBeli: 12_000, subtotal: 75_000 },
      ],
      // subtotal 75.000, tax 10% = 7.500 → total 82.500 — CANCELLED (input duplikat)
      subtotal: 75_000, discount: 0, tax: 7_500, total: 82_500,
      method: "transfer", status: "cancelled",
      cancelReason: "Input duplikat oleh kasir",
      createdAt: getDt(now, 1, 9, 15),
    },

    // ── Yesterday (2026-05-23) — Outlet Menteng, Siti ────────────────
    {
      id: ID_TRX_009,
      code: "TRX-20260523-003",
      outletId: ID_OUTLET_MENTENG,
      outletName: "Outlet Pusat - Menteng",
      kasirId: ID_KASIR_SITI,
      kasirName: "Siti Rahayu",
      shiftId: ID_SHIFT_SITI_YEST,
      items: [
        // qty 12 bungkus → memenuhi tier grosir ≥12 → hargaJual Rp4.000
        { productId: ID_PROD_KERIPIK_TEMPE, variantId: ID_VAR_KERIPIK_DEFAULT, productName: "Keripik Tempe",       qty: 12, unit: "bungkus", hargaJual: 4_000, hargaBeli: 2_500, subtotal: 48_000 },
        { productId: ID_PROD_KOPI_SUSU, variantId: ID_VAR_KOPI_REGULAR, variantName: "Regular",     productName: "Kopi Susu Gula Aren", qty:  2, unit: "gelas",   hargaJual: 18_000, hargaBeli: 7_500, subtotal: 36_000 },
      ],
      subtotal: 84_000, discount: 0, tax: 0, total: 84_000,
      method: "qris", status: "completed", createdAt: getDt(now, 1, 11, 0),
    },
    {
      id: ID_TRX_010,
      code: "TRX-20260523-004",
      outletId: ID_OUTLET_MENTENG,
      outletName: "Outlet Pusat - Menteng",
      kasirId: ID_KASIR_SITI,
      kasirName: "Siti Rahayu",
      shiftId: ID_SHIFT_SITI_YEST,
      items: [
        { productId: ID_PROD_ES_TEH, variantId: ID_VAR_ES_TEH_DEFAULT,      productName: "Es Teh Manis",        qty: 6, unit: "gelas", hargaJual:  8_000, hargaBeli:  2_000, subtotal: 48_000 },
        { productId: ID_PROD_NASI_GORENG, variantId: ID_VAR_NASI_BIASA, variantName: "Biasa", productName: "Nasi Goreng Spesial", qty: 2, unit: "porsi", hargaJual: 25_000, hargaBeli: 12_000, subtotal: 50_000 },
      ],
      // subtotal 98.000, discount 10.000 → total 88.000
      subtotal: 98_000, discount: 10_000, discountId: ID_DISC_MEMBER, discountName: "Diskon Member", tax: 0, total: 88_000,
      method: "tunai", status: "completed", createdAt: getDt(now, 1, 13, 30),
    },

    // ── Yesterday (2026-05-23) — Outlet Tebet, Rizky ─────────────────
    {
      id: ID_TRX_011,
      code: "TRX-20260523-005",
      outletId: ID_OUTLET_TEBET,
      outletName: "Outlet Cabang - Tebet",
      kasirId: ID_KASIR_RIZKY,
      kasirName: "Rizky Pratama",
      shiftId: ID_SHIFT_RIZKY_YEST,
      items: [
        { productId: ID_PROD_KOPI_SUSU, variantId: ID_VAR_KOPI_REGULAR, variantName: "Regular",     productName: "Kopi Susu Gula Aren", qty: 3, unit: "gelas",   hargaJual: 18_000, hargaBeli: 7_500, subtotal: 54_000 },
        { productId: ID_PROD_KERIPIK_TEMPE, variantId: ID_VAR_KERIPIK_DEFAULT, productName: "Keripik Tempe",       qty: 4, unit: "bungkus", hargaJual:  5_000, hargaBeli: 2_500, subtotal: 20_000 },
      ],
      subtotal: 74_000, discount: 0, tax: 0, total: 74_000,
      method: "kartu", status: "completed", createdAt: getDt(now, 1, 10, 0),
    },
    {
      id: ID_TRX_012,
      code: "TRX-20260523-006",
      outletId: ID_OUTLET_TEBET,
      outletName: "Outlet Cabang - Tebet",
      kasirId: ID_KASIR_RIZKY,
      kasirName: "Rizky Pratama",
      shiftId: ID_SHIFT_RIZKY_YEST,
      items: [
        { productId: ID_PROD_NASI_GORENG, variantId: ID_VAR_NASI_BIASA, variantName: "Biasa", productName: "Nasi Goreng Spesial", qty: 1, unit: "porsi", hargaJual: 25_000, hargaBeli: 12_000, subtotal: 25_000 },
        { productId: ID_PROD_ES_TEH, variantId: ID_VAR_ES_TEH_DEFAULT,      productName: "Es Teh Manis",        qty: 2, unit: "gelas", hargaJual:  8_000, hargaBeli:  2_000, subtotal: 16_000 },
      ],
      subtotal: 41_000, discount: 0, tax: 0, total: 41_000,
      method: "tunai", status: "completed", createdAt: getDt(now, 1, 14, 45),
    },

    // ── 3 days ago (2026-05-21) ───────────────────────────────────────
    {
      id: ID_TRX_013,
      code: "TRX-20260521-001",
      outletId: ID_OUTLET_MENTENG,
      outletName: "Outlet Pusat - Menteng",
      kasirId: ID_KASIR_AHMAD,
      kasirName: "Ahmad Fauzi",
      shiftId: ID_SHIFT_AHMAD_TODAY, // historical shift (reuses ID for simplicity)
      items: [
        { productId: ID_PROD_KOPI_SUSU, variantId: ID_VAR_KOPI_REGULAR, variantName: "Regular", productName: "Kopi Susu Gula Aren", qty: 8, unit: "gelas", hargaJual: 18_000, hargaBeli: 7_500, subtotal: 144_000 },
      ],
      // subtotal 144.000, discount 14.000 → total 130.000
      subtotal: 144_000, discount: 14_000, discountId: ID_DISC_MEMBER, discountName: "Diskon Member", tax: 0, total: 130_000,
      method: "qris", status: "completed", createdAt: getDt(now, 3, 9, 0),
    },
    {
      id: ID_TRX_014,
      code: "TRX-20260521-002",
      outletId: ID_OUTLET_MENTENG,
      outletName: "Outlet Pusat - Menteng",
      kasirId: ID_KASIR_SITI,
      kasirName: "Siti Rahayu",
      shiftId: ID_SHIFT_SITI_YEST,
      items: [
        { productId: ID_PROD_NASI_GORENG, variantId: ID_VAR_NASI_BIASA, variantName: "Biasa", productName: "Nasi Goreng Spesial", qty: 4, unit: "porsi", hargaJual: 25_000, hargaBeli: 12_000, subtotal: 100_000 },
        { productId: ID_PROD_ES_TEH, variantId: ID_VAR_ES_TEH_DEFAULT,      productName: "Es Teh Manis",        qty: 4, unit: "gelas", hargaJual:  8_000, hargaBeli:  2_000, subtotal:  32_000 },
      ],
      // subtotal 132.000, tax 10% = 13.200 → total 145.200
      subtotal: 132_000, discount: 0, tax: 13_200, total: 145_200,
      method: "tunai", status: "completed", createdAt: getDt(now, 3, 12, 0),
    },

    // ── 4 days ago (2026-05-20) ───────────────────────────────────────
    {
      id: ID_TRX_015,
      code: "TRX-20260520-001",
      outletId: ID_OUTLET_TEBET,
      outletName: "Outlet Cabang - Tebet",
      kasirId: ID_KASIR_RIZKY,
      kasirName: "Rizky Pratama",
      shiftId: ID_SHIFT_RIZKY_YEST,
      items: [
        // qty 24 bungkus → memenuhi tier grosir ≥24 → hargaJual Rp3.500
        { productId: ID_PROD_KERIPIK_TEMPE, variantId: ID_VAR_KERIPIK_DEFAULT, productName: "Keripik Tempe", qty: 24, unit: "bungkus", hargaJual: 3_500, hargaBeli: 2_500, subtotal: 84_000 },
      ],
      subtotal: 84_000, discount: 0, tax: 0, total: 84_000,
      method: "transfer", status: "completed", createdAt: getDt(now, 4, 11, 30),
    },

    // ── 5 days ago (2026-05-19) ───────────────────────────────────────
    {
      id: ID_TRX_016,
      code: "TRX-20260519-001",
      outletId: ID_OUTLET_MENTENG,
      outletName: "Outlet Pusat - Menteng",
      kasirId: ID_KASIR_AHMAD,
      kasirName: "Ahmad Fauzi",
      shiftId: ID_SHIFT_AHMAD_YEST,
      items: [
        { productId: ID_PROD_KOPI_SUSU, variantId: ID_VAR_KOPI_REGULAR, variantName: "Regular",   productName: "Kopi Susu Gula Aren", qty: 6, unit: "gelas", hargaJual: 18_000, hargaBeli:  7_500, subtotal: 108_000 },
        { productId: ID_PROD_NASI_GORENG, variantId: ID_VAR_NASI_BIASA, variantName: "Biasa", productName: "Nasi Goreng Spesial", qty: 3, unit: "porsi", hargaJual: 25_000, hargaBeli: 12_000, subtotal:  75_000 },
      ],
      // subtotal 183.000, discount 18.000 → total 165.000
      subtotal: 183_000, discount: 18_000, discountId: ID_DISC_MEMBER, discountName: "Diskon Member", tax: 0, total: 165_000,
      method: "kartu", status: "completed", createdAt: getDt(now, 5, 10, 0),
    },
  ];
}
