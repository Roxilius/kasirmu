import type {
  MidtransPublicConfig, PaymentMethodConfig, PaymentMethodKey,
} from "@kasirmu/types";
import type { MidtransConfigRow, PaymentMethodRow } from "@/src/db/schema";

/**
 * Transform setting owner (PaymentMethodConfig / MidtransPublicConfig dari mock maupun sync BE) →
 * baris cache SQLite. SATU sumber transform, dipakai seed mock & sync engine (layer netral agar
 * db/dao maupun features tak saling impor).
 *
 * Ikon TIDAK ikut disimpan ke cache: ia derivasi tampilan mobile-LOKAL yang deterministik dari
 * `key` (BE/owner setting tak mengirim ikon). UI memetakannya saat render via PAYMENT_METHOD_ICON.
 */
export const PAYMENT_METHOD_ICON: Record<PaymentMethodKey, string> = {
  tunai: "cash-outline",
  qris: "qr-code-outline",
  kartu: "card-outline",
  transfer: "swap-horizontal-outline",
};

export function paymentConfigToRow(c: PaymentMethodConfig): PaymentMethodRow {
  return {
    id: c.method,
    key: c.method,
    label: c.label,
    isEnabled: c.isEnabled,
    mode: c.mode,
    midtransVaBanks: c.midtransVaBanks?.length ? JSON.stringify(c.midtransVaBanks) : null,
  };
}

export function midtransPublicToRow(cfg: MidtransPublicConfig): MidtransConfigRow {
  return { id: "default", enabled: cfg.enabled, apiBaseUrl: cfg.apiBaseUrl, clientKey: cfg.clientKey };
}
