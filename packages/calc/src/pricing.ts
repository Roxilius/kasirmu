import type { Rupiah } from "@kasirmu/types";

/**
 * Bentuk struktural untuk perhitungan harga (VARIANT-CENTRIC). Dideklarasikan lokal agar
 * `calc` tidak bergantung pada entity penuh; tipe katalog/POS kompatibel secara struktural.
 * Varian = unit jual (pemegang harga jual/beli + tier grosir). uomConversion = unit alternatif
 * level-produk dengan harga sendiri.
 */
export interface PriceableWholesaleTier {
  minQty: number;
  hargaJual: Rupiah;
}

export interface PriceableVariant {
  id: string;
  hargaJual: Rupiah;
  hargaBeli: Rupiah;
  wholesalePrices?: PriceableWholesaleTier[];
}

export interface PriceableUomConversion {
  id: string;
  factor: number;
  hargaJual: Rupiah;
  hargaBeli: Rupiah;
}

export interface PriceableProduct {
  variants: PriceableVariant[];
  uomConversions?: PriceableUomConversion[];
}

export interface PriceSelection {
  variantId?: string | null;
  uomConversionId?: string | null;
  qty?: number;
}

/** Varian terpilih: cocokkan id, atau satu-satunya varian (produk simpel), else undefined. */
function resolveVariant(
  product: PriceableProduct,
  variantId?: string | null,
): PriceableVariant | undefined {
  return (
    product.variants?.find((v) => v.id === variantId) ??
    (product.variants?.length === 1 ? product.variants[0] : undefined)
  );
}

/**
 * Harga satuan jual efektif sebuah baris keranjang.
 * Prioritas: konversi uom > tier grosir varian > harga jual varian.
 */
export function effectiveUnitPrice(
  product: PriceableProduct | null | undefined,
  { variantId, uomConversionId, qty = 1 }: PriceSelection = {},
): Rupiah {
  if (!product) return 0;
  // konversi uom (unit alternatif, harga sendiri) — menang
  if (uomConversionId) {
    const u = product.uomConversions?.find((x) => x.id === uomConversionId);
    if (u) return u.hargaJual;
  }
  const variant = resolveVariant(product, variantId);
  if (!variant) return 0;
  // tier grosir varian (unit dasar)
  if (variant.wholesalePrices?.length) {
    const tiers = variant.wholesalePrices
      .filter((w) => qty >= w.minQty)
      .sort((a, b) => b.minQty - a.minQty);
    if (tiers.length) return tiers[0]!.hargaJual;
  }
  return variant.hargaJual;
}

/** HPP (harga beli) satuan efektif — untuk snapshot margin/laporan. */
export function effectiveUnitCost(
  product: PriceableProduct | null | undefined,
  { variantId, uomConversionId }: PriceSelection = {},
): Rupiah {
  if (!product) return 0;
  if (uomConversionId) {
    const u = product.uomConversions?.find((x) => x.id === uomConversionId);
    if (u) return u.hargaBeli;
  }
  return resolveVariant(product, variantId)?.hargaBeli ?? 0;
}

/** Apakah tier grosir varian sedang berlaku (untuk badge "Harga grosir"). */
export function isWholesale(
  product: PriceableProduct | null | undefined,
  { variantId, uomConversionId, qty = 1 }: PriceSelection = {},
): boolean {
  if (uomConversionId || !product) return false;
  const variant = resolveVariant(product, variantId);
  return !!variant?.wholesalePrices?.some((w) => qty >= w.minQty);
}
