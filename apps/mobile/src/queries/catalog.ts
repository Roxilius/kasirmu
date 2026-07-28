import { useCallback, useMemo } from "react";
import type {
  Discount,
  PaymentMethod,
  PaymentMethodConfig,
  PaymentMethodKey,
  PaymentMethodTransferInfo,
  Product,
  Rupiah,
  TaxConfig,
} from "@kasirmu/types";
import { db } from "@/src/db/client";
import { useLiveQuery } from "@/src/db/reactive";
import {
  products,
  productVariants,
  productBarcodes,
  productUomConversions,
  productWholesaleTiers,
  productStock,
  categories,
  uoms,
  discounts,
  paymentMethods,
  taxConfig,
} from "@/src/db/schema";
import { catalogDao, toProduct } from "@/src/db/dao";
import { PAYMENT_METHOD_ICON } from "@/src/shared/lib/payment-config";

const DEFAULT_TAX: TaxConfig = {
  ppnEnabled: false,
  ppnMode: "percentage",
  ppnRate: 0,
  ppnAmount: 0,
  ppnIncluded: false,
};

/**
 * Produk + field tampilan POS yang dihitung dari model variant-centric:
 * stok outlet aktif (jumlah stok varian), URI gambar (null → UI pakai ikon), harga termurah, flag grosir.
 */
export interface CatalogProduct extends Product {
  /** URI gambar produk (dari BE); null bila tak ada → UI render ikon fallback. */
  image: string | null;
  stokSaat: number;
  stokMinimum: number;
  displayPrice: Rupiah;
  hasWholesale: boolean;
}

function groupBy<T, K>(rows: T[], key: (r: T) => K): Map<K, T[]> {
  const map = new Map<K, T[]>();
  for (const r of rows) {
    const k = key(r);
    const arr = map.get(k) ?? [];
    arr.push(r);
    map.set(k, arr);
  }
  return map;
}

function deriveDisplay(product: Product, stokSaat: number, stokMinimum: number): CatalogProduct {
  const prices = product.variants.map((v) => v.hargaJual);
  return {
    ...product,
    image: product.imageUrl ?? null,
    stokSaat,
    stokMinimum,
    displayPrice: prices.length ? Math.min(...prices) : 0,
    hasWholesale: product.variants.some((v) => v.wholesalePrices.length > 0),
  };
}

/** Enrich satu Product (mis. hasil scan) jadi CatalogProduct via DAO. */
export function enrichProduct(product: Product): CatalogProduct {
  const stokSaat = product.variants.reduce((s, v) => s + catalogDao.getVariantStock(v.id), 0);
  const stokMinimum = product.variants.reduce((s, v) => s + v.stokMinimum, 0);
  return deriveDisplay(product, stokSaat, stokMinimum);
}

export function useProducts(): CatalogProduct[] {
  const prods = useLiveQuery(db.select().from(products));
  const variants = useLiveQuery(db.select().from(productVariants));
  const barcodes = useLiveQuery(db.select().from(productBarcodes));
  const wholesale = useLiveQuery(db.select().from(productWholesaleTiers));
  const uomConv = useLiveQuery(db.select().from(productUomConversions));
  const stock = useLiveQuery(db.select().from(productStock));
  return useMemo(() => {
    const vByP = groupBy(variants.data, (v) => v.productId);
    const bByV = groupBy(barcodes.data, (b) => b.variantId);
    const wByV = groupBy(wholesale.data, (w) => w.variantId);
    const uByP = groupBy(uomConv.data, (u) => u.productId);
    const stockByV = new Map(stock.data.map((s) => [s.variantId, s.stokSaat]));
    return prods.data.map((p) => {
      const pv = vByP.get(p.id) ?? [];
      const product = toProduct(p, pv, bByV, wByV, uByP.get(p.id) ?? []);
      const stokSaat = pv.reduce((s, v) => s + (stockByV.get(v.id) ?? 0), 0);
      const stokMinimum = pv.reduce((s, v) => s + v.stokMinimum, 0);
      return deriveDisplay(product, stokSaat, stokMinimum);
    });
  }, [prods.data, variants.data, barcodes.data, wholesale.data, uomConv.data, stock.data]);
}

/** View kategori POS: hanya {id, name} (selaras DB owner; tanpa icon/warna). */
export interface CategoryView {
  id: string;
  name: string;
}
export interface UomView {
  id: string;
  name: string;
}

export function useCategories(): CategoryView[] {
  const { data } = useLiveQuery(db.select().from(categories));
  return data;
}

export function useUoms(): UomView[] {
  const { data } = useLiveQuery(db.select().from(uoms));
  return data;
}

export function useDiscounts(): Discount[] {
  const { data } = useLiveQuery(db.select().from(discounts));
  return data;
}

/**
 * Metode bayar POS (setting owner). Semua nilai berasal dari cache DB (di-seed dari @kasirmu/mock;
 * nanti dari sync BE) — tidak ada nilai hardcode di sini. Seluruh metode dikonfirmasi manual;
 * `qrisImageUrl` (QRIS statis) & `transferAccounts` (rekening tujuan) ditampilkan kasir apa adanya.
 */
export interface PosPaymentMethod extends PaymentMethod {
  qrisImageUrl?: string;
  transferAccounts: PaymentMethodTransferInfo[];
}

export function usePaymentMethods(): PosPaymentMethod[] {
  const { data } = useLiveQuery(db.select().from(paymentMethods));
  return useMemo(
    () =>
      data.map((m) => ({
        id: m.id,
        key: m.key as PaymentMethodKey,
        label: m.label,
        icon: PAYMENT_METHOD_ICON[m.key as PaymentMethodKey],
        isEnabled: m.isEnabled,
        qrisImageUrl: m.qrisImageUrl ?? undefined,
        transferAccounts: m.transferAccounts
          ? ((JSON.parse(m.transferAccounts) as PaymentMethodConfig["transferAccounts"]) ?? [])
          : [],
      })),
    [data],
  );
}

export function useTax(): TaxConfig {
  const { data } = useLiveQuery(db.select().from(taxConfig));
  const row = data[0];
  return row
    ? {
        ppnEnabled: row.ppnEnabled,
        ppnMode: row.ppnMode === "fixed" ? "fixed" : "percentage",
        ppnRate: row.ppnRate,
        ppnAmount: row.ppnAmount,
        ppnIncluded: row.ppnIncluded,
      }
    : DEFAULT_TAX;
}

/**
 * Cari produk lewat barcode — imperatif (dipicu event scan), bukan reaktif.
 * Mengembalikan produk siap-tampil, atau null bila barcode tak dikenal.
 * Dibungkus hook agar layar/komponen tak menyentuh DAO langsung (conventions §6).
 */
export function useFindProductByBarcode(): (code: string) => CatalogProduct | null {
  return useCallback((code: string) => {
    const product = catalogDao.getByBarcode(code);
    return product ? enrichProduct(product) : null;
  }, []);
}
