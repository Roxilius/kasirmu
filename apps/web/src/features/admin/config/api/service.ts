import "server-only";
import type { PaymentConfig, PaymentConfigInput } from "@kasirmu/types";
import { MOCK_PAYMENT_CONFIG } from "./_mock/config";
import { mockStore, setObj } from "@/server/mock-store";

// Singleton config platform (in-memory mock, persist antar-request via globalThis).
const store = mockStore("admin:config", () => ({ config: structuredClone(MOCK_PAYMENT_CONFIG) }));
const config = store.config;

/**
 * Config untuk response API: `serverKey` di-mask (write-only) — hanya balik flag
 * `serverKeySet`. BE asli menyimpan server key terenkripsi & tak pernah balik plain.
 */
export async function getPaymentConfig(): Promise<PaymentConfig> {
  return {
    methods: config.methods,
    midtrans: {
      ...config.midtrans,
      serverKey: "",
      serverKeySet: config.midtrans.serverKey.length > 0,
    },
  };
}

export async function updatePaymentConfig(input: PaymentConfigInput): Promise<PaymentConfig> {
  setObj(config, {
    methods: input.methods,
    midtrans: {
      ...input.midtrans,
      // Server key kosong = pertahankan yang lama (write-only).
      serverKey: input.midtrans.serverKey ? input.midtrans.serverKey : config.midtrans.serverKey,
    },
  });
  return getPaymentConfig();
}
