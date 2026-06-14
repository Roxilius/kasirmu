import type { StockEntry, StockMovement, StockOpname } from "@kasirmu/types";
import {
  ID_OUTLET_MENTENG, ID_OUTLET_TEBET,
  ID_PROD_KOPI_SUSU, ID_PROD_ES_TEH, ID_PROD_NASI_GORENG,
  ID_PROD_ROTI_BAKAR, ID_PROD_MIE_GORENG, ID_PROD_KERIPIK_TEMPE,
  ID_PROD_PISANG_GORENG, ID_PROD_JUS_ALPUKAT,
  ID_VAR_KOPI_REGULAR, ID_VAR_KOPI_LARGE,
  ID_VAR_NASI_BIASA, ID_VAR_NASI_TELUR, ID_VAR_NASI_AYAM,
  ID_VAR_ES_TEH_DEFAULT, ID_VAR_JUS_DEFAULT, ID_VAR_ROTI_DEFAULT,
  ID_VAR_MIE_DEFAULT, ID_VAR_KERIPIK_DEFAULT, ID_VAR_PISANG_DEFAULT,
  ID_MV_001, ID_MV_002, ID_MV_003, ID_MV_004,
  ID_MV_005, ID_MV_006, ID_MV_007, ID_MV_008,
  ID_OPNAME_001,
} from "./ids/owner";

// Variant-centric: stok BERJALAN di-key per (varian × outlet).
export const MOCK_STOCK: StockEntry[] = [
  // ── Outlet Pusat - Menteng ───────────────────────────────────────
  { productId: ID_PROD_KOPI_SUSU,     productName: "Kopi Susu Gula Aren", variantId: ID_VAR_KOPI_REGULAR, variantName: "Regular", variantSku: "KSU-001-REG", categoryName: "Minuman", outletId: ID_OUTLET_MENTENG, outletName: "Outlet Pusat - Menteng", stokSaat: 10, stokMinimum: 10, unit: "gelas",   status: "low"   },
  { productId: ID_PROD_KOPI_SUSU,     productName: "Kopi Susu Gula Aren", variantId: ID_VAR_KOPI_LARGE,   variantName: "Large",   variantSku: "KSU-001-LRG", categoryName: "Minuman", outletId: ID_OUTLET_MENTENG, outletName: "Outlet Pusat - Menteng", stokSaat:  6, stokMinimum:  8, unit: "gelas",   status: "low"   },
  { productId: ID_PROD_ES_TEH,        productName: "Es Teh Manis",        variantId: ID_VAR_ES_TEH_DEFAULT, variantName: "Default", variantSku: "ETM-002", categoryName: "Minuman", outletId: ID_OUTLET_MENTENG, outletName: "Outlet Pusat - Menteng", stokSaat: 84, stokMinimum: 20, unit: "gelas",   status: "ok"    },
  { productId: ID_PROD_JUS_ALPUKAT,   productName: "Jus Alpukat",         variantId: ID_VAR_JUS_DEFAULT,    variantName: "Default", variantSku: "JVR-008", categoryName: "Minuman", outletId: ID_OUTLET_MENTENG, outletName: "Outlet Pusat - Menteng", stokSaat:  3, stokMinimum:  8, unit: "gelas",   status: "low"   },
  { productId: ID_PROD_NASI_GORENG,   productName: "Nasi Goreng Spesial", variantId: ID_VAR_NASI_BIASA,   variantName: "Biasa",   variantSku: "NGS-003-BIA", categoryName: "Makanan", outletId: ID_OUTLET_MENTENG, outletName: "Outlet Pusat - Menteng", stokSaat:  9, stokMinimum:  5, unit: "porsi",   status: "ok"    },
  { productId: ID_PROD_NASI_GORENG,   productName: "Nasi Goreng Spesial", variantId: ID_VAR_NASI_TELUR,   variantName: "+ Telur", variantSku: "NGS-003-TLR", categoryName: "Makanan", outletId: ID_OUTLET_MENTENG, outletName: "Outlet Pusat - Menteng", stokSaat:  4, stokMinimum:  5, unit: "porsi",   status: "low"   },
  { productId: ID_PROD_NASI_GORENG,   productName: "Nasi Goreng Spesial", variantId: ID_VAR_NASI_AYAM,    variantName: "+ Ayam",  variantSku: "NGS-003-AYM", categoryName: "Makanan", outletId: ID_OUTLET_MENTENG, outletName: "Outlet Pusat - Menteng", stokSaat:  7, stokMinimum:  5, unit: "porsi",   status: "ok"    },
  { productId: ID_PROD_ROTI_BAKAR,    productName: "Roti Bakar Coklat",   variantId: ID_VAR_ROTI_DEFAULT,   variantName: "Default", variantSku: "RBC-004", categoryName: "Makanan", outletId: ID_OUTLET_MENTENG, outletName: "Outlet Pusat - Menteng", stokSaat: 22, stokMinimum:  5, unit: "porsi",   status: "ok"    },
  { productId: ID_PROD_MIE_GORENG,    productName: "Mie Goreng Seafood",  variantId: ID_VAR_MIE_DEFAULT,    variantName: "Default", variantSku: "MGS-005", categoryName: "Makanan", outletId: ID_OUTLET_MENTENG, outletName: "Outlet Pusat - Menteng", stokSaat: 12, stokMinimum:  5, unit: "porsi",   status: "ok"    },
  { productId: ID_PROD_KERIPIK_TEMPE, productName: "Keripik Tempe",       variantId: ID_VAR_KERIPIK_DEFAULT, variantName: "Default", variantSku: "KPT-006", categoryName: "Snack",   outletId: ID_OUTLET_MENTENG, outletName: "Outlet Pusat - Menteng", stokSaat: 34, stokMinimum: 10, unit: "bungkus", status: "ok"    },
  { productId: ID_PROD_PISANG_GORENG, productName: "Pisang Goreng",       variantId: ID_VAR_PISANG_DEFAULT, variantName: "Default", variantSku: "PSG-007", categoryName: "Snack",   outletId: ID_OUTLET_MENTENG, outletName: "Outlet Pusat - Menteng", stokSaat:  0, stokMinimum:  5, unit: "porsi",   status: "empty" },
  // ── Outlet Cabang - Tebet ────────────────────────────────────────
  { productId: ID_PROD_KOPI_SUSU,     productName: "Kopi Susu Gula Aren", variantId: ID_VAR_KOPI_REGULAR, variantName: "Regular", variantSku: "KSU-001-REG", categoryName: "Minuman", outletId: ID_OUTLET_TEBET, outletName: "Outlet Cabang - Tebet", stokSaat: 20, stokMinimum: 10, unit: "gelas",   status: "ok"    },
  { productId: ID_PROD_KOPI_SUSU,     productName: "Kopi Susu Gula Aren", variantId: ID_VAR_KOPI_LARGE,   variantName: "Large",   variantSku: "KSU-001-LRG", categoryName: "Minuman", outletId: ID_OUTLET_TEBET, outletName: "Outlet Cabang - Tebet", stokSaat:  8, stokMinimum:  8, unit: "gelas",   status: "low"   },
  { productId: ID_PROD_ES_TEH,        productName: "Es Teh Manis",        variantId: ID_VAR_ES_TEH_DEFAULT, variantName: "Default", variantSku: "ETM-002", categoryName: "Minuman", outletId: ID_OUTLET_TEBET, outletName: "Outlet Cabang - Tebet", stokSaat: 45, stokMinimum: 20, unit: "gelas",   status: "ok"    },
  { productId: ID_PROD_NASI_GORENG,   productName: "Nasi Goreng Spesial", variantId: ID_VAR_NASI_BIASA,   variantName: "Biasa",   variantSku: "NGS-003-BIA", categoryName: "Makanan", outletId: ID_OUTLET_TEBET, outletName: "Outlet Cabang - Tebet", stokSaat: 14, stokMinimum:  5, unit: "porsi",   status: "ok"    },
  { productId: ID_PROD_ROTI_BAKAR,    productName: "Roti Bakar Coklat",   variantId: ID_VAR_ROTI_DEFAULT,   variantName: "Default", variantSku: "RBC-004", categoryName: "Makanan", outletId: ID_OUTLET_TEBET, outletName: "Outlet Cabang - Tebet", stokSaat:  8, stokMinimum:  5, unit: "porsi",   status: "ok"    },
  { productId: ID_PROD_KERIPIK_TEMPE, productName: "Keripik Tempe",       variantId: ID_VAR_KERIPIK_DEFAULT, variantName: "Default", variantSku: "KPT-006", categoryName: "Snack",   outletId: ID_OUTLET_TEBET, outletName: "Outlet Cabang - Tebet", stokSaat: 15, stokMinimum: 10, unit: "bungkus", status: "ok"    },
];

export const MOCK_MOVEMENTS: StockMovement[] = [
  { id: ID_MV_001, type: "in",         productId: ID_PROD_KOPI_SUSU,     productName: "Kopi Susu Gula Aren",  variantId: ID_VAR_KOPI_REGULAR, variantName: "Regular", variantSku: "KSU-001-REG", outletId: ID_OUTLET_MENTENG, outletName: "Outlet Pusat - Menteng", qty: 50, qtyBefore: 30, qtyAfter: 80, note: "Pembelian dari supplier Pak Agus",    actor: "Owner",    createdAt: "2026-05-22T08:00:00Z" },
  { id: ID_MV_002, type: "sale",       productId: ID_PROD_KOPI_SUSU,     productName: "Kopi Susu Gula Aren",  variantId: ID_VAR_KOPI_REGULAR, variantName: "Regular", variantSku: "KSU-001-REG", outletId: ID_OUTLET_MENTENG, outletName: "Outlet Pusat - Menteng", qty: 12, qtyBefore: 80, qtyAfter: 68, note: "Penjualan TRX-20260522-041",         actor: "Rina W.",  createdAt: "2026-05-22T09:32:00Z" },
  { id: ID_MV_003, type: "out",        outReason: "rusak",  productId: ID_PROD_PISANG_GORENG, productName: "Pisang Goreng",        variantId: ID_VAR_PISANG_DEFAULT, variantName: "Default", variantSku: "PSG-007", outletId: ID_OUTLET_MENTENG, outletName: "Outlet Pusat - Menteng", qty:  5, qtyBefore:  5, qtyAfter:  0, note: "Rusak tidak layak jual",             actor: "Dedi K.",  createdAt: "2026-05-22T10:15:00Z" },
  { id: ID_MV_004, type: "adjustment", productId: ID_PROD_JUS_ALPUKAT,   productName: "Jus Alpukat",          variantId: ID_VAR_JUS_DEFAULT, variantName: "Default", variantSku: "JVR-008", outletId: ID_OUTLET_MENTENG, outletName: "Outlet Pusat - Menteng", qty:  2, qtyBefore:  5, qtyAfter:  3, note: "Koreksi stok opname",               actor: "Owner",    createdAt: "2026-05-21T17:00:00Z" },
  { id: ID_MV_005, type: "in",         productId: ID_PROD_ES_TEH,        productName: "Es Teh Manis",         variantId: ID_VAR_ES_TEH_DEFAULT, variantName: "Default", variantSku: "ETM-002", outletId: ID_OUTLET_TEBET,    outletName: "Outlet Cabang - Tebet",  qty:100, qtyBefore: 10, qtyAfter:110, note: "Restock mingguan",                  actor: "Owner",    createdAt: "2026-05-21T09:00:00Z" },
  { id: ID_MV_006, type: "sale",       productId: ID_PROD_NASI_GORENG,   productName: "Nasi Goreng Spesial",  variantId: ID_VAR_NASI_BIASA, variantName: "Biasa", variantSku: "NGS-003-BIA", outletId: ID_OUTLET_MENTENG, outletName: "Outlet Pusat - Menteng", qty:  8, qtyBefore: 17, qtyAfter:  9, note: "Penjualan TRX-20260522-040",        actor: "Rina W.",  createdAt: "2026-05-22T12:05:00Z" },
  { id: ID_MV_007, type: "transfer",   productId: ID_PROD_KERIPIK_TEMPE, productName: "Keripik Tempe",        variantId: ID_VAR_KERIPIK_DEFAULT, variantName: "Default", variantSku: "KPT-006", outletId: ID_OUTLET_MENTENG, outletName: "Outlet Pusat - Menteng", qty: 10, qtyBefore: 44, qtyAfter: 34, note: "Transfer ke Outlet Cabang - Tebet", actor: "Owner",    createdAt: "2026-05-20T14:00:00Z" },
  { id: ID_MV_008, type: "out",        outReason: "sample", productId: ID_PROD_MIE_GORENG,    productName: "Mie Goreng Seafood",   variantId: ID_VAR_MIE_DEFAULT, variantName: "Default", variantSku: "MGS-005", outletId: ID_OUTLET_MENTENG, outletName: "Outlet Pusat - Menteng", qty:  3, qtyBefore: 15, qtyAfter: 12, note: "Sample untuk tamu",                 actor: "Owner",    createdAt: "2026-05-19T11:30:00Z" },
];

export const MOCK_OPNAME: StockOpname = {
  id: ID_OPNAME_001,
  outletId: ID_OUTLET_MENTENG,
  outletName: "Outlet Pusat - Menteng",
  date: "2026-05-22",
  status: "draft",
  items: [
    { productId: ID_PROD_KOPI_SUSU,     productName: "Kopi Susu Gula Aren",  variantId: ID_VAR_KOPI_REGULAR, variantName: "Regular", variantSku: "KSU-001-REG", unit: "gelas",   systemQty: 10, physicalQty: 10, diff: 0 },
    { productId: ID_PROD_KOPI_SUSU,     productName: "Kopi Susu Gula Aren",  variantId: ID_VAR_KOPI_LARGE,   variantName: "Large",   variantSku: "KSU-001-LRG", unit: "gelas",   systemQty:  6, physicalQty:  6, diff: 0 },
    { productId: ID_PROD_ES_TEH,        productName: "Es Teh Manis",         variantId: ID_VAR_ES_TEH_DEFAULT, variantName: "Default", variantSku: "ETM-002", unit: "gelas",   systemQty: 84, physicalQty: 84, diff: 0 },
    { productId: ID_PROD_JUS_ALPUKAT,   productName: "Jus Alpukat",          variantId: ID_VAR_JUS_DEFAULT, variantName: "Default", variantSku: "JVR-008", unit: "gelas",   systemQty:  3, physicalQty:  3, diff: 0 },
    { productId: ID_PROD_NASI_GORENG,   productName: "Nasi Goreng Spesial",  variantId: ID_VAR_NASI_BIASA, variantName: "Biasa", variantSku: "NGS-003-BIA", unit: "porsi",   systemQty:  9, physicalQty:  9, diff: 0 },
    { productId: ID_PROD_ROTI_BAKAR,    productName: "Roti Bakar Coklat",    variantId: ID_VAR_ROTI_DEFAULT, variantName: "Default", variantSku: "RBC-004", unit: "porsi",   systemQty: 22, physicalQty: 22, diff: 0 },
    { productId: ID_PROD_MIE_GORENG,    productName: "Mie Goreng Seafood",   variantId: ID_VAR_MIE_DEFAULT, variantName: "Default", variantSku: "MGS-005", unit: "porsi",   systemQty: 12, physicalQty: 12, diff: 0 },
    { productId: ID_PROD_KERIPIK_TEMPE, productName: "Keripik Tempe",        variantId: ID_VAR_KERIPIK_DEFAULT, variantName: "Default", variantSku: "KPT-006", unit: "bungkus", systemQty: 34, physicalQty: 34, diff: 0 },
    { productId: ID_PROD_PISANG_GORENG, productName: "Pisang Goreng",        variantId: ID_VAR_PISANG_DEFAULT, variantName: "Default", variantSku: "PSG-007", unit: "porsi",   systemQty:  0, physicalQty:  0, diff: 0 },
  ],
};
