import "server-only";
import type { BusinessSettings, PaymentMethodConfig } from "@kasirmu/types";
import type { MidtransConfig } from "../types";
import { serverApiGet } from "@/server/server-client";

export interface SettingScreenData {
  business: BusinessSettings | null;
  paymentMethods: PaymentMethodConfig[];
  midtrans: MidtransConfig | null;
}

export async function getSettingScreen(): Promise<SettingScreenData> {
  const [business, paymentMethods, midtrans] = await Promise.all([
    serverApiGet<BusinessSettings>("/api/settings/business"),
    serverApiGet<PaymentMethodConfig[]>("/api/settings/payment-methods"),
    serverApiGet<MidtransConfig>("/api/settings/midtrans"),
  ]);

  return {
    business,
    paymentMethods: paymentMethods || [],
    midtrans,
  };
}
