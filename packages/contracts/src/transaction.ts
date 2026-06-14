import { z } from "zod";
import { PAYMENT_METHODS } from "@kasirmu/constants";

/** Derive dari satu sumber enum domain (mirror CHECK DB) — tidak diketik ulang. */
export const paymentMethodSchema = z.enum(PAYMENT_METHODS);

export const transactionItemInputSchema = z.object({
  productId: z.string(),
  productName: z.string(),
  variantId: z.string(),
  qty: z.number().int().positive(),
  unit: z.string(),
  hargaJual: z.number().int().nonnegative(),
  hargaBeli: z.number().int().nonnegative().optional(),
  subtotal: z.number().int().nonnegative(),
  note: z.string().optional(),
  uomConversionId: z.string().nullable().optional(),
});

/**
 * Payload pembuatan transaksi. Online-first: dikirim ke server saat online (server commit,
 * `synced=true`); saat OFFLINE jatuh ke outbox `pending` lalu disinkron berurutan.
 * `clientTxnId` (idempotensi) dibuat klien agar retry tidak menggandakan.
 */
export const createTransactionRequestSchema = z.object({
  clientTxnId: z.string(),
  outletId: z.string(),
  shiftId: z.string(),
  memberId: z.string().optional(),
  method: paymentMethodSchema,
  credit: z.boolean(),
  items: z.array(transactionItemInputSchema).min(1, "Keranjang kosong"),
  subtotal: z.number().int().nonnegative(),
  discount: z.number().int().nonnegative(),
  tax: z.number().int().nonnegative(),
  total: z.number().int().nonnegative(),
  cashReceived: z.number().int().nonnegative().optional(),
  // Referensi pembayaran Midtrans (snapshot) bila metode pakai UI custom Midtrans (mode "midtrans").
  // `midtransStatus` = string snapshot transaction_status gateway (hindari import siklik enum).
  midtransOrderId: z.string().optional(),
  midtransTransactionId: z.string().optional(),
  midtransStatus: z.string().optional(),
});

export type CreateTransactionRequest = z.infer<typeof createTransactionRequestSchema>;
