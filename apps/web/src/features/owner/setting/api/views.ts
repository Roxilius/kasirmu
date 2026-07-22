import "server-only";
import type { BusinessSettings, PaymentMethodConfig } from "@kasirmu/types";
import { serverApiGet } from "@/server/server-client";

export interface SettingScreenData {
  business: BusinessSettings | null;
  paymentMethods: PaymentMethodConfig[];
}

export async function getSettingScreen(): Promise<SettingScreenData> {
  const [business, paymentMethods] = await Promise.all([
    serverApiGet<BusinessSettings>("/api/settings/business"),
    serverApiGet<PaymentMethodConfig[]>("/api/settings/payment-methods"),
  ]);

  return {
    business,
    paymentMethods: paymentMethods || [],
  };
}
