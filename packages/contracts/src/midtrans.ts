import { z } from "zod";
import { paymentMethodSchema } from "./transaction";

/**
 * Skema boundary Midtrans (charge/status) + setting yang di-sync ke mobile. FE TIDAK mengenal
 * katalog channel Midtrans: kirim `method` (kunci metode domain) → BE/mock memetakan ke payment_type.
 * Status sudah DINORMALISASI (pending|paid|failed); FE merender berdasarkan bentuk hasil.
 */

export const midtransPaymentStatusSchema = z.enum(["pending", "paid", "failed"]);

export const midtransChargeRequestSchema = z.object({
  orderId: z.string().min(1),
  grossAmount: z.number().int().nonnegative(),
  /** Kunci metode domain (BE memetakan ke payment_type). */
  method: z.string().min(1),
  /** Kode bank VA dari setting owner (opsional). */
  bank: z.string().optional(),
  cardTokenId: z.string().optional(),
  saveCard: z.boolean().optional(),
});

export const midtransChargeResultSchema = z.object({
  orderId: z.string(),
  transactionId: z.string(),
  status: midtransPaymentStatusSchema,
  grossAmount: z.number().int().nonnegative(),
  vaNumber: z.string().optional(),
  vaBank: z.string().optional(),
  qrImageUrl: z.string().optional(),
  deeplinkUrl: z.string().optional(),
  redirectUrl3ds: z.string().optional(),
  expiryTime: z.string().optional(),
});

/** Status polling (server→FE). */
export const midtransStatusResultSchema = z.object({
  orderId: z.string(),
  status: midtransPaymentStatusSchema,
});

/** Kredensial publik Midtrans (TANPA serverKey) untuk di-sync ke mobile. `apiBaseUrl` dari BE/mock. */
export const midtransPublicConfigSchema = z.object({
  enabled: z.boolean(),
  apiBaseUrl: z.string(),
  clientKey: z.string(),
});

/** Konfig metode bayar per tenant (owner setting) — dipakai web & sync mobile. */
export const paymentMethodConfigSchema = z.object({
  method: paymentMethodSchema,
  label: z.string(),
  isEnabled: z.boolean(),
  mode: z.enum(["manual", "midtrans"]),
  qrisImageUrl: z.string().optional(),
  transferInfo: z
    .object({
      bankName: z.string().optional(),
      accountNumber: z.string().optional(),
      accountHolder: z.string().optional(),
    })
    .optional(),
  /** Kode bank VA = string bebas dari BE (Midtrans dukung banyak bank). */
  midtransVaBanks: z.array(z.string()).optional(),
});

/** Bentuk respons GET /settings (mobile pull): metode bayar + kredensial publik Midtrans. */
export const settingsPullSchema = z.object({
  paymentMethods: z.array(paymentMethodConfigSchema),
  midtrans: midtransPublicConfigSchema,
});
