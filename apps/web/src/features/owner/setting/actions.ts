"use server";

import { revalidatePath } from "next/cache";
import type { BusinessSettings, PaymentMethodConfig } from "@kasirmu/types";
import type { MidtransConfig } from "./types";
import { serverApiSend } from "@/server/server-client";

const SCREEN_PATH = "/owner/setting";

export async function saveBusinessSettingsAction(patch: Partial<BusinessSettings>): Promise<void> {
  const resp = await serverApiSend("/api/settings/business", "PUT", patch);
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

export async function savePaymentMethodsAction(paymentMethods: PaymentMethodConfig[]): Promise<void> {
  const resp = await serverApiSend("/api/settings/payment-methods", "PUT", paymentMethods);
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

export async function saveMidtransAction(config: MidtransConfig): Promise<void> {
  const resp = await serverApiSend("/api/settings/midtrans", "PUT", config);
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}
