import { midtransChargeRequestSchema, midtransChargeResultSchema, midtransStatusResultSchema } from "@kasirmu/contracts";
import type { MidtransChargeRequest, MidtransChargeResult, MidtransPaymentStatus } from "@kasirmu/types";
// Mock-mode: simulator BERSAMA (sama dengan web). Hanya dipakai saat env.useMock (tanpa BE).
import { mockCharge, mockGetStatus } from "@kasirmu/mock";
import { env } from "@/src/config/env";
import { apiFetch } from "@/src/services/http/client";

/**
 * Charge & status pembayaran Midtrans (UI custom POS). Charge memakai serverKey → WAJIB di server
 * (BE; web API route sebagai interim). Saat `env.useMock` jalankan simulator lokal. Tokenisasi kartu
 * dilakukan client-side (lihat lib/tokenize) — token_id dikirim di `cardTokenId`.
 */
export const midtransApi = {
  charge: async (req: MidtransChargeRequest, idempotencyKey: string): Promise<MidtransChargeResult> => {
    if (env.useMock) return mockCharge(req);
    const body = midtransChargeRequestSchema.parse(req);
    return apiFetch("/payments/charge", midtransChargeResultSchema, { method: "POST", body, idempotencyKey });
  },

  getStatus: async (orderId: string): Promise<MidtransPaymentStatus> => {
    if (env.useMock) return mockGetStatus(orderId);
    const { status } = await apiFetch(`/payments/${encodeURIComponent(orderId)}/status`, midtransStatusResultSchema);
    return status;
  },
};
