import { shiftResponseSchema } from "@kasirmu/contracts";
import { apiFetch } from "@/src/services/http/client";

/** Shift granular: buka/tutup (POST /shifts, POST /shifts/{id}/close). */
export const shiftApi = {
  open: (payload: unknown, idempotencyKey: string) =>
    apiFetch("/shifts", shiftResponseSchema, { method: "POST", body: payload, idempotencyKey }),
  close: (id: string, payload: unknown, idempotencyKey: string) =>
    apiFetch(`/shifts/${id}/close`, shiftResponseSchema, {
      method: "POST",
      body: payload,
      idempotencyKey,
    }),
};
