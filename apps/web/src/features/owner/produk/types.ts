// Tipe domain produk = SATU sumber di @kasirmu/types (variant-centric, selaras C:\kasirmu\db).
// Web mengimpor & me-re-export; hanya tipe FORM (RHF) + view-model yang tetap lokal di sini.
export type { WholesaleTier as WholesalePrice } from "@kasirmu/types";

import type { Barcode, WholesaleTier, UomConversion, ProductStatus } from "@kasirmu/types";

/**
 * Varian saat create/update. Stok awal TIDAK diisi di sini — pengisian stok
 * dilakukan per outlet lewat Stok Masuk/Opname. `id` kosong = varian baru
 * (id di-generate server).
 */
export interface ProductVariantInput {
  id?: string;
  name: string;
  sku: string;
  barcodes: Omit<Barcode, "id">[];
  hargaJual: number;
  hargaBeli: number;
  wholesalePrices: Omit<WholesaleTier, "id">[];
  stokMinimum: number;
}

/** Payload create/update produk — sub-objek baru tanpa `id` (di-generate server). */
export interface ProductInput {
  name: string;
  categoryId: string;
  categoryName: string;
  unit: string;
  baseUomId: string;
  status: ProductStatus;
  variants: ProductVariantInput[];
  uomConversions: Omit<UomConversion, "id">[];
  deskripsi?: string;
}

export interface Category {
  id: string;
  name: string;
  productCount: number;
}

export interface Uom {
  id: string;
  name: string;
  productCount: number;
}

/** Nilai form satu varian (RHF) — tanpa id; barcode/wholesale sub-array juga tanpa id. */
export interface VariantFormValues {
  name: string;
  sku: string;
  /** form-only: true = SKU auto (BE yang generate saat create → kirim sku kosong). */
  skuAuto: boolean;
  barcodes: Omit<Barcode, "id">[];
  hargaJual: number;
  hargaBeli: number;
  stokMinimum: number;
  wholesalePrices: Omit<WholesaleTier, "id">[];
}

export interface ProductFormValues {
  name: string;
  categoryId: string;
  unit: string;
  status: ProductStatus;
  deskripsi?: string;
  /** false = produk simpel (satu varian "Default"); true = daftar varian bernama. */
  hasVariants: boolean;
  variants: VariantFormValues[];
  uomConversions: Omit<UomConversion, "id">[];
}
