import "server-only";
import type { PaymentConfig } from "@kasirmu/types";
import { serverApiGet } from "@/server/server-client";

/** View model layar Global Config (pembayaran langganan). */
export interface ConfigScreenView {
  payment: PaymentConfig;
}

const EMPTY: PaymentConfig = {
  methods: [],
  midtrans: {
    enabled: false,
    environment: "sandbox",
    serverKey: "",
    clientKey: "",
    merchantId: "",
    serverKeySet: false,
  },
};

export async function getConfigScreen(): Promise<ConfigScreenView> {
  const payment = await serverApiGet<PaymentConfig>("/api/admin/config/payment");
  return { payment: payment ?? EMPTY };
}
