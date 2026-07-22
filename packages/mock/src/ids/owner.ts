/**
 * Canonical mock UUIDs for all owner/tenant-domain entities (SATU sumber, dipakai
 * web & mobile). Mock data files WAJIB import ID dari sini — jangan hardcode.
 * Saat backend asli ada, file ini tak terpakai (data datang dari API).
 *
 * Format: valid UUID v4 (version=4, variant=10xx)
 */

// ── Outlets ──────────────────────────────────────────────────────
export const ID_OUTLET_MENTENG = "a1b2c3d4-e5f6-4001-a001-000000000001";
export const ID_OUTLET_TEBET = "a1b2c3d4-e5f6-4001-a001-000000000002";
export const ID_OUTLET_SUDIRMAN = "a1b2c3d4-e5f6-4001-a001-000000000003";

// ── Categories ───────────────────────────────────────────────────
export const ID_CAT_MINUMAN = "c1a2b3c4-d5e6-4002-b002-000000000011";
export const ID_CAT_MAKANAN = "c1a2b3c4-d5e6-4002-b002-000000000012";
export const ID_CAT_SNACK = "c1a2b3c4-d5e6-4002-b002-000000000013";
export const ID_CAT_ROKOK = "c1a2b3c4-d5e6-4002-b002-000000000014";

// ── Products ─────────────────────────────────────────────────────
export const ID_PROD_KOPI_SUSU = "b3e4f5a6-c7d8-4003-c003-000000000021"; // SKU: KSU-001
export const ID_PROD_ES_TEH = "b3e4f5a6-c7d8-4003-c003-000000000022"; // SKU: ETM-002
export const ID_PROD_NASI_GORENG = "b3e4f5a6-c7d8-4003-c003-000000000023"; // SKU: NGS-003
export const ID_PROD_ROTI_BAKAR = "b3e4f5a6-c7d8-4003-c003-000000000024"; // SKU: RBC-004
export const ID_PROD_MIE_GORENG = "b3e4f5a6-c7d8-4003-c003-000000000025"; // SKU: MGS-005
export const ID_PROD_KERIPIK_TEMPE = "b3e4f5a6-c7d8-4003-c003-000000000026"; // SKU: KPT-006
export const ID_PROD_PISANG_GORENG = "b3e4f5a6-c7d8-4003-c003-000000000027"; // SKU: PSG-007
export const ID_PROD_JUS_ALPUKAT = "b3e4f5a6-c7d8-4003-c003-000000000028"; // SKU: JVR-008
export const ID_PROD_MAGNUM_MAX = "b3e4f5a6-c7d8-4003-c003-000000000029"; // SKU: MGM-009

// ── Product Variants (blok UUID khusus — JANGAN pakai prefix UOM 4007-a007) ──
export const ID_VAR_KOPI_REGULAR = "aa11bb22-cc33-4012-b012-000000000601";
export const ID_VAR_KOPI_LARGE = "aa11bb22-cc33-4012-b012-000000000602";
export const ID_VAR_NASI_BIASA = "aa11bb22-cc33-4012-b012-000000000611";
export const ID_VAR_NASI_TELUR = "aa11bb22-cc33-4012-b012-000000000612";
export const ID_VAR_NASI_AYAM = "aa11bb22-cc33-4012-b012-000000000613";
export const ID_VAR_ES_TEH_DEFAULT = "aa11bb22-cc33-4012-b012-000000000621";
export const ID_VAR_JUS_DEFAULT = "aa11bb22-cc33-4012-b012-000000000622";
export const ID_VAR_ROTI_DEFAULT = "aa11bb22-cc33-4012-b012-000000000623";
export const ID_VAR_MIE_DEFAULT = "aa11bb22-cc33-4012-b012-000000000624";
export const ID_VAR_KERIPIK_DEFAULT = "aa11bb22-cc33-4012-b012-000000000625";
export const ID_VAR_PISANG_DEFAULT = "aa11bb22-cc33-4012-b012-000000000626";
export const ID_VAR_MAGNUM_DEFAULT = "aa11bb22-cc33-4012-b012-000000000627";

// ── Barcodes (EAN/UPC eksternal; hanya barang berkemasan pabrik) ──
export const ID_BC_KERIPIK_DEFAULT = "bb22cc33-dd44-4013-b013-000000000701";
export const ID_BC_MAGNUM_DEFAULT = "bb22cc33-dd44-4013-b013-000000000702";

// ── UOM Catalog (satuan dasar — katalog ber-CRUD; dirujuk products.base_uom_id) ──
export const ID_UOM_PCS = "a8c9d0e1-f2a3-4007-a007-000000000201";
export const ID_UOM_GELAS = "a8c9d0e1-f2a3-4007-a007-000000000202";
export const ID_UOM_PORSI = "a8c9d0e1-f2a3-4007-a007-000000000203";
export const ID_UOM_KG = "a8c9d0e1-f2a3-4007-a007-000000000204";
export const ID_UOM_GRAM = "a8c9d0e1-f2a3-4007-a007-000000000205";
export const ID_UOM_LITER = "a8c9d0e1-f2a3-4007-a007-000000000206";
export const ID_UOM_ML = "a8c9d0e1-f2a3-4007-a007-000000000207";
export const ID_UOM_BUNGKUS = "a8c9d0e1-f2a3-4007-a007-000000000208";
export const ID_UOM_BOTOL = "a8c9d0e1-f2a3-4007-a007-000000000209";
export const ID_UOM_KOTAK = "a8c9d0e1-f2a3-4007-a007-000000000210";
export const ID_UOM_LUSIN = "a8c9d0e1-f2a3-4007-a007-000000000211";
export const ID_UOM_KARTON = "a8c9d0e1-f2a3-4007-a007-000000000212";

// ── UOM Conversions (baris konversi per produk; unit = teks bebas) ─
export const ID_UOM_KOPI_BATCH = "b9d0e1f2-a3b4-4008-b008-000000000301";
export const ID_UOM_TEH_TEKO = "b9d0e1f2-a3b4-4008-b008-000000000302";
export const ID_UOM_KERIPIK_KARDUS = "b9d0e1f2-a3b4-4008-b008-000000000303";
export const ID_UOM_KERIPIK_LUSIN = "b9d0e1f2-a3b4-4008-b008-000000000304";
export const ID_UOM_JUS_BATCH = "b9d0e1f2-a3b4-4008-b008-000000000305";

// ── Wholesale Prices ─────────────────────────────────────────────
export const ID_WP_KOPI_VAR_REG_T1 = "c0e1f2a3-b4c5-4009-c009-000000000401"; // Kopi Regular ≥10
export const ID_WP_KOPI_VAR_REG_T2 = "c0e1f2a3-b4c5-4009-c009-000000000402"; // Kopi Regular ≥25
export const ID_WP_KOPI_VAR_LRG_T1 = "c0e1f2a3-b4c5-4009-c009-000000000403"; // Kopi Large ≥10
export const ID_WP_ES_TEH_T1 = "c0e1f2a3-b4c5-4009-c009-000000000411"; // Es Teh ≥10
export const ID_WP_ES_TEH_T2 = "c0e1f2a3-b4c5-4009-c009-000000000412"; // Es Teh ≥25
export const ID_WP_KERIPIK_T1 = "c0e1f2a3-b4c5-4009-c009-000000000421"; // Keripik ≥12
export const ID_WP_KERIPIK_T2 = "c0e1f2a3-b4c5-4009-c009-000000000422"; // Keripik ≥24

// ── Kasirs ───────────────────────────────────────────────────────
export const ID_KASIR_AHMAD = "d5e6f7a8-b9c0-4004-d004-000000000031";
export const ID_KASIR_SITI = "d5e6f7a8-b9c0-4004-d004-000000000032";
export const ID_KASIR_RIZKY = "d5e6f7a8-b9c0-4004-d004-000000000033";
export const ID_KASIR_DEWI = "d5e6f7a8-b9c0-4004-d004-000000000034";

// ── Shifts ───────────────────────────────────────────────────────
export const ID_SHIFT_AHMAD_TODAY = "e7f8a9b0-c1d2-4005-e005-000000000041";
export const ID_SHIFT_SITI_TODAY = "e7f8a9b0-c1d2-4005-e005-000000000042";
export const ID_SHIFT_RIZKY_TODAY = "e7f8a9b0-c1d2-4005-e005-000000000043";
export const ID_SHIFT_AHMAD_YEST = "e7f8a9b0-c1d2-4005-e005-000000000044";
export const ID_SHIFT_SITI_YEST = "e7f8a9b0-c1d2-4005-e005-000000000045";
export const ID_SHIFT_RIZKY_YEST = "e7f8a9b0-c1d2-4005-e005-000000000046";

// ── Terminals (device per outlet) ────────────────────────────────
export const ID_TERMINAL_MENTENG = "e7f8a9b0-c1d2-4005-e005-000000000061";
export const ID_TERMINAL_TEBET = "e7f8a9b0-c1d2-4005-e005-000000000062";
export const ID_TERMINAL_SUDIRMAN = "e7f8a9b0-c1d2-4005-e005-000000000063";

// ── Transactions ─────────────────────────────────────────────────
export const ID_TRX_001 = "f9a0b1c2-d3e4-4006-f006-000000000051";
export const ID_TRX_002 = "f9a0b1c2-d3e4-4006-f006-000000000052";
export const ID_TRX_003 = "f9a0b1c2-d3e4-4006-f006-000000000053"; // cancel_requested
export const ID_TRX_004 = "f9a0b1c2-d3e4-4006-f006-000000000054";
export const ID_TRX_005 = "f9a0b1c2-d3e4-4006-f006-000000000055";
export const ID_TRX_006 = "f9a0b1c2-d3e4-4006-f006-000000000056";
export const ID_TRX_007 = "f9a0b1c2-d3e4-4006-f006-000000000057";
export const ID_TRX_008 = "f9a0b1c2-d3e4-4006-f006-000000000058"; // cancelled
export const ID_TRX_009 = "f9a0b1c2-d3e4-4006-f006-000000000059";
export const ID_TRX_010 = "f9a0b1c2-d3e4-4006-f006-00000000005a";
export const ID_TRX_011 = "f9a0b1c2-d3e4-4006-f006-00000000005b";
export const ID_TRX_012 = "f9a0b1c2-d3e4-4006-f006-00000000005c";
export const ID_TRX_013 = "f9a0b1c2-d3e4-4006-f006-00000000005d"; // 2026-05-21
export const ID_TRX_014 = "f9a0b1c2-d3e4-4006-f006-00000000005e"; // 2026-05-21
export const ID_TRX_015 = "f9a0b1c2-d3e4-4006-f006-00000000005f"; // 2026-05-20
export const ID_TRX_016 = "f9a0b1c2-d3e4-4006-f006-000000000060"; // 2026-05-19

// ── Stock Movements ──────────────────────────────────────────────
export const ID_MV_001 = "d1f2a3b4-c5d6-400a-d00a-000000000071";
export const ID_MV_002 = "d1f2a3b4-c5d6-400a-d00a-000000000072";
export const ID_MV_003 = "d1f2a3b4-c5d6-400a-d00a-000000000073";
export const ID_MV_004 = "d1f2a3b4-c5d6-400a-d00a-000000000074";
export const ID_MV_005 = "d1f2a3b4-c5d6-400a-d00a-000000000075";
export const ID_MV_006 = "d1f2a3b4-c5d6-400a-d00a-000000000076";
export const ID_MV_007 = "d1f2a3b4-c5d6-400a-d00a-000000000077";
export const ID_MV_008 = "d1f2a3b4-c5d6-400a-d00a-000000000078";

// ── Stock Opname ─────────────────────────────────────────────────
export const ID_OPNAME_001 = "e2a3b4c5-d6e7-400b-e00b-000000000091";

// ── Expenses ─────────────────────────────────────────────────────
export const ID_EXP_001 = "f3b4c5d6-e7f8-400c-f00c-000000000081";
export const ID_EXP_002 = "f3b4c5d6-e7f8-400c-f00c-000000000082";
export const ID_EXP_003 = "f3b4c5d6-e7f8-400c-f00c-000000000083";
export const ID_EXP_004 = "f3b4c5d6-e7f8-400c-f00c-000000000084";
export const ID_EXP_005 = "f3b4c5d6-e7f8-400c-f00c-000000000085";
export const ID_EXP_006 = "f3b4c5d6-e7f8-400c-f00c-000000000086";
export const ID_EXP_007 = "f3b4c5d6-e7f8-400c-f00c-000000000087";
export const ID_EXP_008 = "f3b4c5d6-e7f8-400c-f00c-000000000088";
export const ID_EXP_009 = "f3b4c5d6-e7f8-400c-f00c-000000000089";
export const ID_EXP_010 = "f3b4c5d6-e7f8-400c-f00c-00000000008a";
export const ID_EXP_011 = "f3b4c5d6-e7f8-400c-f00c-00000000008b";
export const ID_EXP_012 = "f3b4c5d6-e7f8-400c-f00c-00000000008c";
export const ID_EXP_013 = "f3b4c5d6-e7f8-400c-f00c-00000000008d";
export const ID_EXP_014 = "f3b4c5d6-e7f8-400c-f00c-00000000008e";
export const ID_EXP_015 = "f3b4c5d6-e7f8-400c-f00c-00000000008f";

// ── Other Incomes ─────────────────────────────────────────────────
export const ID_INC_001 = "a4c5d6e7-f8a9-400d-a00d-000000000101";
export const ID_INC_002 = "a4c5d6e7-f8a9-400d-a00d-000000000102";
export const ID_INC_003 = "a4c5d6e7-f8a9-400d-a00d-000000000103";
export const ID_INC_004 = "a4c5d6e7-f8a9-400d-a00d-000000000104";
export const ID_INC_005 = "a4c5d6e7-f8a9-400d-a00d-000000000105";

// ── Discounts (Promo) ─────────────────────────────────────────────
export const ID_DISC_MEMBER = "b2c3d4e5-f6a7-400e-b00e-000000000001";
export const ID_DISC_HAPPY = "b2c3d4e5-f6a7-400e-b00e-000000000002";
export const ID_DISC_BULK = "b2c3d4e5-f6a7-400e-b00e-000000000003";

// ── Member Types ──────────────────────────────────────────────────
export const ID_MTYPE_GROSIR_UTAMA = "b5d6e7f8-a9b0-400e-b00e-000000000111";
export const ID_MTYPE_GROSIR_BIASA = "b5d6e7f8-a9b0-400e-b00e-000000000112";
export const ID_MTYPE_RETAIL = "b5d6e7f8-a9b0-400e-b00e-000000000113";

// ── Members ───────────────────────────────────────────────────────
export const ID_MEMBER_001 = "c6e7f8a9-b0c1-400f-c00f-000000000121"; // Toko Barokah
export const ID_MEMBER_002 = "c6e7f8a9-b0c1-400f-c00f-000000000122"; // UD Maju Jaya
export const ID_MEMBER_003 = "c6e7f8a9-b0c1-400f-c00f-000000000123"; // Warung Bu Sari
export const ID_MEMBER_004 = "c6e7f8a9-b0c1-400f-c00f-000000000124"; // Pak Hendra
export const ID_MEMBER_005 = "c6e7f8a9-b0c1-400f-c00f-000000000125"; // CV Sejahtera

// ── Debt Records ─────────────────────────────────────────────────
export const ID_DEBT_001 = "d7f8a9b0-c1d2-4010-d010-000000000131";
export const ID_DEBT_002 = "d7f8a9b0-c1d2-4010-d010-000000000132";
export const ID_DEBT_003 = "d7f8a9b0-c1d2-4010-d010-000000000133";
export const ID_DEBT_004 = "d7f8a9b0-c1d2-4010-d010-000000000134";
export const ID_DEBT_005 = "d7f8a9b0-c1d2-4010-d010-000000000135";
export const ID_DEBT_006 = "d7f8a9b0-c1d2-4010-d010-000000000136";
export const ID_DEBT_007 = "d7f8a9b0-c1d2-4010-d010-000000000137";
export const ID_DEBT_008 = "d7f8a9b0-c1d2-4010-d010-000000000138";
export const ID_DEBT_009 = "d7f8a9b0-c1d2-4010-d010-000000000139";
export const ID_DEBT_010 = "d7f8a9b0-c1d2-4010-d010-00000000013a";
