import { z } from "zod";
import {
  BUSINESS_TYPES,
  OUTLET_STATUSES,
  PRODUCT_STATUSES,
  TRANSACTION_STATUSES,
} from "@kasirmu/constants";
import { paymentMethodSchema } from "./transaction";

/** Skema entity domain — SATU sumber validasi, dipakai web & mobile (mock maupun http).
 *  Enum diturunkan dari @kasirmu/constants (mirror CHECK DB). Saat BE ada, di-generate OpenAPI. */

export const businessTypeSchema = z.enum(BUSINESS_TYPES);
export const outletStatusSchema = z.enum(OUTLET_STATUSES);
export const productStatusSchema = z.enum(PRODUCT_STATUSES);
export const transactionStatusSchema = z.enum(TRANSACTION_STATUSES);
export const discountTypeSchema = z.enum(["percentage", "fixed"]);
export const memberStatusSchema = z.enum(["active", "inactive"]);
export const debtTypeSchema = z.enum(["debt", "payment"]);
export const debtStatusSchema = z.enum(["open", "partial", "paid"]);

export const outletSchema = z.object({
  id: z.string(),
  name: z.string(),
  address: z.string(),
  phone: z.string(),
  openTime: z.string(),
  closeTime: z.string(),
  imageUrl: z.string().optional(),
  status: outletStatusSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const categorySchema = z.object({
  id: z.string(),
  name: z.string(),
  productCount: z.number(),
});

export const uomSchema = z.object({ id: z.string(), name: z.string(), productCount: z.number() });

export const barcodeSchema = z.object({
  id: z.string(),
  code: z.string(),
  isPrimary: z.boolean(),
});

export const wholesaleTierSchema = z.object({
  id: z.string(),
  minQty: z.number(),
  hargaJual: z.number(),
});

export const productVariantSchema = z.object({
  id: z.string(),
  name: z.string(),
  sku: z.string(),
  barcodes: z.array(barcodeSchema),
  hargaJual: z.number(),
  hargaBeli: z.number(),
  wholesalePrices: z.array(wholesaleTierSchema),
  stokMinimum: z.number(),
});

export const uomConversionSchema = z.object({
  id: z.string(),
  name: z.string(),
  factor: z.number(),
  hargaJual: z.number(),
  hargaBeli: z.number(),
});

export const productSchema = z.object({
  id: z.string(),
  name: z.string(),
  imageUrl: z.string().optional(),
  categoryId: z.string(),
  categoryName: z.string(),
  unit: z.string(),
  baseUomId: z.string(),
  status: productStatusSchema,
  variants: z.array(productVariantSchema),
  uomConversions: z.array(uomConversionSchema),
  deskripsi: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const stockStatusSchema = z.enum(["ok", "low", "empty"]);

export const stockEntrySchema = z.object({
  variantId: z.string(),
  outletId: z.string(),
  stokSaat: z.number(),
  stokMinimum: z.number(),
  // Denormalisasi dari BE
  productId: z.string(),
  productName: z.string(),
  variantName: z.string(),
  variantSku: z.string(),
  categoryName: z.string().optional(),
  outletName: z.string(),
  unit: z.string(),
  status: stockStatusSchema,
});

export const taxConfigSchema = z.object({
  ppnEnabled: z.boolean(),
  ppnMode: z.enum(["percentage", "fixed"]),
  ppnRate: z.number(),
  ppnAmount: z.number().int().nonnegative().optional(),
  ppnIncluded: z.boolean(),
});

export const paymentMethodSchemaObj = z.object({
  id: z.string(),
  key: paymentMethodSchema,
  label: z.string(),
  icon: z.string(),
  isEnabled: z.boolean(),
});

export const discountSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: discountTypeSchema,
  value: z.number(),
  minPurchase: z.number(),
  isActive: z.boolean(),
});

export const memberTypeSchema = z.object({
  id: z.string(),
  name: z.string(),
  canCredit: z.boolean(),
  tenorDays: z.number(),
  description: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const memberSchema = z.object({
  id: z.string(),
  name: z.string(),
  phone: z.string(),
  email: z.string().optional(),
  address: z.string().optional(),
  memberTypeId: z.string(),
  memberTypeName: z.string(),
  canCredit: z.boolean(),
  status: memberStatusSchema,
  totalDebt: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const debtAllocationSchema = z.object({
  debtRecordId: z.string(),
  amount: z.number(),
});

export const debtRecordSchema = z.object({
  id: z.string(),
  memberId: z.string(),
  memberName: z.string(),
  type: debtTypeSchema,
  amount: z.number(),
  note: z.string().optional(),
  transactionId: z.string().optional(),
  kasirId: z.string().optional(),
  kasirName: z.string().optional(),
  outstanding: z.number().optional(),
  status: debtStatusSchema.optional(),
  dueDate: z.string().optional(),
  method: paymentMethodSchema.optional(),
  allocations: z.array(debtAllocationSchema).optional(),
  createdAt: z.string(),
});

export const transactionItemSchema = z.object({
  productId: z.string(),
  productName: z.string(),
  variantId: z.string(),
  variantName: z.string().optional(),
  qty: z.number(),
  unit: z.string(),
  hargaJual: z.number(),
  hargaBeli: z.number().optional(),
  subtotal: z.number(),
  uomConversionId: z.string().nullable().optional(),
  note: z.string().optional(),
});

export const transactionSchema = z.object({
  id: z.string(),
  code: z.string(),
  createdAt: z.string(),
  outletId: z.string(),
  outletName: z.string(),
  kasirId: z.string(),
  kasirName: z.string(),
  shiftId: z.string(),
  memberId: z.string().optional(),
  memberName: z.string().optional(),
  discountId: z.string().optional(),
  discountName: z.string().optional(),
  items: z.array(transactionItemSchema),
  subtotal: z.number(),
  discount: z.number(),
  tax: z.number(),
  total: z.number(),
  method: paymentMethodSchema,
  status: transactionStatusSchema,
  cancelReason: z.string().nullable().optional(),
  cancelledAt: z.string().optional(),
});
