import type { PaymentMethodConfig } from "@kasirmu/types";
import { db } from "../client";
import { paymentMethods } from "../schema";
import { paymentConfigToRow } from "@/src/shared/lib/payment-config";

/**
 * Cache setting metode bayar owner (semua manual). Snapshot penuh dari BE/mock — di-replace utuh
 * tiap pull (bukan delta).
 */
function replaceAll(methods: PaymentMethodConfig[]): void {
  db.delete(paymentMethods).run();
  if (methods.length) db.insert(paymentMethods).values(methods.map(paymentConfigToRow)).run();
}

export const paymentSettingsDao = { replaceAll };
