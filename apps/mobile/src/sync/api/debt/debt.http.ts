import { debtRecordSchema } from "@kasirmu/contracts";
import { apiFetch } from "@/src/services/http/client";

/** Hutang granular: catat hutang/pembayaran (POST /debts). */
export const debtApi = {
  create: (payload: unknown, idempotencyKey: string) =>
    apiFetch("/debts", debtRecordSchema, { method: "POST", body: payload, idempotencyKey }),
};
