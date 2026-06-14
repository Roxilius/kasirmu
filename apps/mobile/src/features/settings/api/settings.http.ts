import { settingsPullSchema } from "@kasirmu/contracts";
import { apiFetch } from "@/src/services/http/client";

/**
 * Setting owner (snapshot penuh, bukan delta): metode bayar + kredensial publik Midtrans
 * (TANPA serverKey). Inert saat mock (sync engine sudah guard `env.useMock`).
 */
export const settingsApi = {
  pull: () => apiFetch("/settings", settingsPullSchema),
};
