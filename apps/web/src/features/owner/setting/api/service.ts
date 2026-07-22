import "server-only";
import type { BusinessSettings, PaymentMethodConfig } from "@kasirmu/types";
import { MOCK_BUSINESS_SETTINGS, MOCK_PAYMENT_METHODS } from "./_mock/settings";
import { mockStore, setObj, setAll } from "@/server/mock-store";

const store = mockStore("owner:setting", () => ({
  business: { ...MOCK_BUSINESS_SETTINGS },
  paymentMethods: [...MOCK_PAYMENT_METHODS],
}));

export async function getBusinessSettings(): Promise<BusinessSettings> {
  return store.business;
}

export async function updateBusinessSettings(
  patch: Partial<BusinessSettings>,
): Promise<BusinessSettings> {
  setObj(store.business, { ...store.business, ...patch });
  return store.business;
}

export async function getPaymentMethods(): Promise<PaymentMethodConfig[]> {
  return store.paymentMethods;
}

export async function updatePaymentMethods(
  methods: PaymentMethodConfig[],
): Promise<PaymentMethodConfig[]> {
  setAll(store.paymentMethods, methods);
  return store.paymentMethods;
}
