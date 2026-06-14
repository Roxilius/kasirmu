import type { MidtransPublicConfig, PaymentMethodConfig } from "@kasirmu/types";
import { db } from "../client";
import { midtransConfig, paymentMethods } from "../schema";
import { midtransPublicToRow, paymentConfigToRow } from "@/src/shared/lib/payment-config";

/**
 * Cache setting bayar owner (metode + kredensial publik Midtrans). Snapshot penuh dari BE/mock —
 * di-replace utuh tiap pull (bukan delta). serverKey TIDAK pernah disimpan di device.
 */
function replaceAll(methods: PaymentMethodConfig[], midtrans: MidtransPublicConfig): void {
  db.delete(paymentMethods).run();
  if (methods.length) db.insert(paymentMethods).values(methods.map(paymentConfigToRow)).run();
  db.insert(midtransConfig)
    .values(midtransPublicToRow(midtrans))
    .onConflictDoUpdate({
      target: midtransConfig.id,
      set: { enabled: midtrans.enabled, apiBaseUrl: midtrans.apiBaseUrl, clientKey: midtrans.clientKey },
    })
    .run();
}

export const paymentSettingsDao = { replaceAll };
