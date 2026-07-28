import { createTransactionRequestSchema, transactionSchema } from "@kasirmu/contracts";
import { apiFetch } from "@/src/services/http/client";

/** Endpoint transaksi (online-first; SDD §14). */
export const transactionsApi = {
  create: (payload: unknown, idempotencyKey: string) => {
    // Validasi request di boundary (zod @kasirmu/contracts) sebelum POST — payload = CreateTransactionRequest.
    const body = createTransactionRequestSchema.parse(payload);
    return apiFetch("/transactions", transactionSchema, {
      method: "POST",
      body,
      idempotencyKey,
    });
  },
  cancelRequest: (id: string, reason: string, idempotencyKey: string) =>
    apiFetch(`/transactions/${id}/cancel-request`, transactionSchema, {
      method: "POST",
      body: { reason },
      idempotencyKey,
    }),
};
