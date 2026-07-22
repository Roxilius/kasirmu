import type { PaymentMethodConfig, PaymentMethodKey } from "@kasirmu/types";
import type { PaymentMethodRow } from "@/src/db/schema";

/**
 * Transform setting owner (PaymentMethodConfig dari mock maupun sync BE) → baris cache SQLite.
 * SATU sumber transform, dipakai seed mock & sync engine (layer netral agar db/dao maupun features
 * tak saling impor).
 *
 * Ikon TIDAK ikut disimpan ke cache: ia derivasi tampilan mobile-LOKAL yang deterministik dari
 * `key` (BE/owner setting tak mengirim ikon). UI memetakannya saat render via PAYMENT_METHOD_ICON.
 */
export const PAYMENT_METHOD_ICON: Record<PaymentMethodKey, string> = {
  tunai: "cash-outline",
  qris: "qr-code-outline",
  transfer: "swap-horizontal-outline",
};

export function paymentConfigToRow(c: PaymentMethodConfig): PaymentMethodRow {
  return {
    id: c.method,
    key: c.method,
    label: c.label,
    isEnabled: c.isEnabled,
    qrisImageUrl: c.qrisImageUrl ?? null,
    transferAccounts: c.transferAccounts?.length ? JSON.stringify(c.transferAccounts) : null,
  };
}
