import type { Category, Product, Uom } from "@kasirmu/types";
import {
  ID_CAT_MINUMAN, ID_CAT_MAKANAN, ID_CAT_SNACK, ID_CAT_ROKOK,
  ID_PROD_KOPI_SUSU, ID_PROD_ES_TEH, ID_PROD_NASI_GORENG,
  ID_PROD_ROTI_BAKAR, ID_PROD_MIE_GORENG, ID_PROD_KERIPIK_TEMPE,
  ID_PROD_PISANG_GORENG, ID_PROD_JUS_ALPUKAT, ID_PROD_MAGNUM_MAX,
  ID_VAR_KOPI_REGULAR, ID_VAR_KOPI_LARGE,
  ID_VAR_NASI_BIASA, ID_VAR_NASI_TELUR, ID_VAR_NASI_AYAM,
  ID_VAR_ES_TEH_DEFAULT, ID_VAR_JUS_DEFAULT, ID_VAR_ROTI_DEFAULT,
  ID_VAR_MIE_DEFAULT, ID_VAR_KERIPIK_DEFAULT, ID_VAR_PISANG_DEFAULT,
  ID_VAR_MAGNUM_DEFAULT,
  ID_BC_KERIPIK_DEFAULT, ID_BC_MAGNUM_DEFAULT,
  ID_UOM_KOPI_BATCH, ID_UOM_TEH_TEKO,
  ID_UOM_KERIPIK_KARDUS, ID_UOM_KERIPIK_LUSIN, ID_UOM_JUS_BATCH,
  ID_UOM_PCS, ID_UOM_GELAS, ID_UOM_PORSI, ID_UOM_KG, ID_UOM_GRAM,
  ID_UOM_LITER, ID_UOM_ML, ID_UOM_BUNGKUS, ID_UOM_BOTOL, ID_UOM_KOTAK,
  ID_UOM_LUSIN, ID_UOM_KARTON,
  ID_WP_KOPI_VAR_REG_T1, ID_WP_KOPI_VAR_REG_T2, ID_WP_KOPI_VAR_LRG_T1,
  ID_WP_ES_TEH_T1, ID_WP_ES_TEH_T2,
  ID_WP_KERIPIK_T1, ID_WP_KERIPIK_T2,
} from "./ids";

export const MOCK_UOMS: Uom[] = [
  { id: ID_UOM_PCS,     name: "pcs",    productCount: 0 },
  { id: ID_UOM_GELAS,   name: "gelas",  productCount: 4 },
  { id: ID_UOM_PORSI,   name: "porsi",  productCount: 3 },
  { id: ID_UOM_KG,      name: "kg",     productCount: 0 },
  { id: ID_UOM_GRAM,    name: "gram",   productCount: 0 },
  { id: ID_UOM_LITER,   name: "liter",  productCount: 0 },
  { id: ID_UOM_ML,      name: "ml",     productCount: 0 },
  { id: ID_UOM_BUNGKUS, name: "bungkus",productCount: 1 },
  { id: ID_UOM_BOTOL,   name: "botol",  productCount: 0 },
  { id: ID_UOM_KOTAK,   name: "kotak",  productCount: 0 },
  { id: ID_UOM_LUSIN,   name: "lusin",  productCount: 0 },
  { id: ID_UOM_KARTON,  name: "karton", productCount: 0 },
];

// productCount reflects active products only â€” matches MOCK_PRODUCTS below.
export const MOCK_CATEGORIES: Category[] = [
  { id: ID_CAT_MINUMAN, name: "Minuman", productCount: 3 }, // Kopi Susu, Es Teh, Jus Alpukat
  { id: ID_CAT_MAKANAN, name: "Makanan", productCount: 3 }, // Nasi Goreng, Roti Bakar, Mie Goreng
  { id: ID_CAT_SNACK,   name: "Snack",   productCount: 2 }, // Keripik Tempe, Pisang Goreng
  { id: ID_CAT_ROKOK,   name: "Rokok",   productCount: 1 }, // Magnum Max
];

// Variant-centric: SETIAP produk punya â‰¥1 varian; SKU/barcode/harga/stokMinimum di varian.
// Produk simpel = satu varian "Default". Stok BERJALAN ada di MOCK_STOCK (per varian Ã— outlet).
export const MOCK_PRODUCTS: Product[] = [
  {
    id: ID_PROD_KOPI_SUSU,
    name: "Kopi Susu Gula Aren",
    categoryId: ID_CAT_MINUMAN,
    categoryName: "Minuman",
    unit: "gelas",
    baseUomId: ID_UOM_GELAS,
    status: "active",
    variants: [
      {
        id: ID_VAR_KOPI_REGULAR,
        name: "Regular",
        sku: "KSU-001-REG",
        barcodes: [],
        hargaJual: 18_000,
        hargaBeli: 7_500,
        stokMinimum: 10,
        wholesalePrices: [
          { id: ID_WP_KOPI_VAR_REG_T1, minQty: 10, hargaJual: 16_000 },
          { id: ID_WP_KOPI_VAR_REG_T2, minQty: 25, hargaJual: 14_000 },
        ],
      },
      {
        id: ID_VAR_KOPI_LARGE,
        name: "Large",
        sku: "KSU-001-LRG",
        barcodes: [],
        hargaJual: 22_000,
        hargaBeli: 9_000,
        stokMinimum: 8,
        wholesalePrices: [
          { id: ID_WP_KOPI_VAR_LRG_T1, minQty: 10, hargaJual: 20_000 },
        ],
      },
    ],
    uomConversions: [
      { id: ID_UOM_KOPI_BATCH, name: "batch", factor: 10, hargaJual: 170_000, hargaBeli: 70_000 },
    ],
    deskripsi: "Kopi susu dengan gula aren asli, tersedia dalam dua ukuran.",
    createdAt: "2026-04-01T08:00:00Z",
    updatedAt: "2026-05-20T10:00:00Z",
  },
  {
    id: ID_PROD_ES_TEH,
    name: "Es Teh Manis",
    categoryId: ID_CAT_MINUMAN,
    categoryName: "Minuman",
    unit: "gelas",
    baseUomId: ID_UOM_GELAS,
    status: "active",
    variants: [
      {
        id: ID_VAR_ES_TEH_DEFAULT,
        name: "Default",
        sku: "ETM-002",
        barcodes: [],
        hargaJual: 8_000,
        hargaBeli: 2_000,
        stokMinimum: 20,
        wholesalePrices: [
          { id: ID_WP_ES_TEH_T1, minQty: 10, hargaJual: 7_000 },
          { id: ID_WP_ES_TEH_T2, minQty: 25, hargaJual: 6_000 },
        ],
      },
    ],
    uomConversions: [
      { id: ID_UOM_TEH_TEKO, name: "teko", factor: 5, hargaJual: 35_000, hargaBeli: 8_000 },
    ],
    createdAt: "2026-04-01T08:00:00Z",
    updatedAt: "2026-05-20T10:00:00Z",
  },
  {
    id: ID_PROD_JUS_ALPUKAT,
    name: "Jus Alpukat",
    categoryId: ID_CAT_MINUMAN,
    categoryName: "Minuman",
    unit: "gelas",
    baseUomId: ID_UOM_GELAS,
    status: "active",
    variants: [
      {
        id: ID_VAR_JUS_DEFAULT,
        name: "Default",
        sku: "JVR-008",
        barcodes: [],
        hargaJual: 20_000,
        hargaBeli: 9_000,
        stokMinimum: 8,
        wholesalePrices: [],
      },
    ],
    uomConversions: [
      { id: ID_UOM_JUS_BATCH, name: "batch", factor: 8, hargaJual: 150_000, hargaBeli: 65_000 },
    ],
    createdAt: "2026-04-15T09:00:00Z",
    updatedAt: "2026-05-22T07:00:00Z",
  },

  {
    id: ID_PROD_NASI_GORENG,
    name: "Nasi Goreng Spesial",
    categoryId: ID_CAT_MAKANAN,
    categoryName: "Makanan",
    unit: "porsi",
    baseUomId: ID_UOM_PORSI,
    status: "active",
    variants: [
      { id: ID_VAR_NASI_BIASA, name: "Biasa",   sku: "NGS-003-BIA", barcodes: [], hargaJual: 25_000, hargaBeli: 12_000, stokMinimum: 5, wholesalePrices: [] },
      { id: ID_VAR_NASI_TELUR, name: "+ Telur",  sku: "NGS-003-TLR", barcodes: [], hargaJual: 28_000, hargaBeli: 14_000, stokMinimum: 5, wholesalePrices: [] },
      { id: ID_VAR_NASI_AYAM,  name: "+ Ayam",   sku: "NGS-003-AYM", barcodes: [], hargaJual: 32_000, hargaBeli: 17_000, stokMinimum: 5, wholesalePrices: [] },
    ],
    uomConversions: [],
    createdAt: "2026-04-02T09:00:00Z",
    updatedAt: "2026-05-21T08:00:00Z",
  },
  {
    id: ID_PROD_ROTI_BAKAR,
    name: "Roti Bakar Coklat",
    categoryId: ID_CAT_MAKANAN,
    categoryName: "Makanan",
    unit: "porsi",
    baseUomId: ID_UOM_PORSI,
    status: "active",
    variants: [
      {
        id: ID_VAR_ROTI_DEFAULT,
        name: "Default",
        sku: "RBC-004",
        barcodes: [],
        hargaJual: 15_000,
        hargaBeli: 6_000,
        stokMinimum: 5,
        wholesalePrices: [],
      },
    ],
    uomConversions: [],
    createdAt: "2026-04-03T09:00:00Z",
    updatedAt: "2026-05-18T11:00:00Z",
  },
  {
    id: ID_PROD_MIE_GORENG,
    name: "Mie Goreng Seafood",
    categoryId: ID_CAT_MAKANAN,
    categoryName: "Makanan",
    unit: "porsi",
    baseUomId: ID_UOM_PORSI,
    status: "active",
    variants: [
      {
        id: ID_VAR_MIE_DEFAULT,
        name: "Default",
        sku: "MGS-005",
        barcodes: [],
        hargaJual: 28_000,
        hargaBeli: 13_500,
        stokMinimum: 5,
        wholesalePrices: [],
      },
    ],
    uomConversions: [],
    createdAt: "2026-04-05T10:00:00Z",
    updatedAt: "2026-05-19T09:00:00Z",
  },

  {
    id: ID_PROD_KERIPIK_TEMPE,
    name: "Keripik Tempe",
    categoryId: ID_CAT_SNACK,
    categoryName: "Snack",
    unit: "bungkus",
    baseUomId: ID_UOM_BUNGKUS,
    status: "active",
    variants: [
      {
        id: ID_VAR_KERIPIK_DEFAULT,
        name: "Default",
        sku: "KPT-006",
        // Barang berkemasan pabrik punya barcode EAN (contoh 1:N + isPrimary).
        barcodes: [{ id: ID_BC_KERIPIK_DEFAULT, code: "8991002345678", isPrimary: true }],
        hargaJual: 5_000,
        hargaBeli: 2_500,
        stokMinimum: 10,
        wholesalePrices: [
          { id: ID_WP_KERIPIK_T1, minQty: 12, hargaJual: 4_000 },
          { id: ID_WP_KERIPIK_T2, minQty: 24, hargaJual: 3_500 },
        ],
      },
    ],
    uomConversions: [
      { id: ID_UOM_KERIPIK_KARDUS, name: "kardus", factor: 24, hargaJual: 108_000, hargaBeli: 55_000 },
      { id: ID_UOM_KERIPIK_LUSIN,  name: "lusin",  factor: 12, hargaJual:  54_000, hargaBeli: 28_000 },
    ],
    createdAt: "2026-04-10T10:00:00Z",
    updatedAt: "2026-05-15T14:00:00Z",
  },
  {
    id: ID_PROD_PISANG_GORENG,
    name: "Pisang Goreng",
    categoryId: ID_CAT_SNACK,
    categoryName: "Snack",
    unit: "porsi",
    baseUomId: ID_UOM_PORSI,
    status: "inactive",
    variants: [
      {
        id: ID_VAR_PISANG_DEFAULT,
        name: "Default",
        sku: "PSG-007",
        barcodes: [],
        hargaJual: 12_000,
        hargaBeli: 5_000,
        stokMinimum: 5,
        wholesalePrices: [],
      },
    ],
    uomConversions: [],
    createdAt: "2026-04-12T11:00:00Z",
    updatedAt: "2026-05-10T16:00:00Z",
  },

  {
    id: ID_PROD_MAGNUM_MAX,
    name: "Magnum Max",
    categoryId: ID_CAT_ROKOK,
    categoryName: "Rokok",
    unit: "pcs",
    baseUomId: ID_UOM_PCS,
    status: "active",
    variants: [
      {
        id: ID_VAR_MAGNUM_DEFAULT,
        name: "Default",
        sku: "MGM-009",
        barcodes: [{ id: ID_BC_MAGNUM_DEFAULT, code: "8994557315125", isPrimary: true }],
        hargaJual: 25_000,
        hargaBeli: 21_000,
        stokMinimum: 10,
        wholesalePrices: [],
      },
    ],
    uomConversions: [],
    createdAt: "2026-04-20T09:00:00Z",
    updatedAt: "2026-05-23T08:00:00Z",
  },
];
