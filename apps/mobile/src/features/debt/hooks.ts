import { useMemo } from "react";
import { desc } from "drizzle-orm";
import type { DebtRecord } from "@kasirmu/types";
import { db } from "@/src/db/client";
import { useLiveQuery } from "@/src/db/reactive";
import { debtRecords, debtAllocations, type DebtAllocationRow } from "@/src/db/schema";
import { debtDao, toDebtRecord } from "@/src/db/dao";
import { enqueueMutation } from "@/src/sync/outbox";

export type { PayDebtResult } from "@/src/db/dao";

export function useDebtRecords(): DebtRecord[] {
  const records = useLiveQuery(db.select().from(debtRecords).orderBy(desc(debtRecords.createdAt)));
  const allocs = useLiveQuery(db.select().from(debtAllocations));
  return useMemo(() => {
    const byPayment = new Map<string, DebtAllocationRow[]>();
    for (const a of allocs.data) {
      const arr = byPayment.get(a.paymentId) ?? [];
      arr.push(a);
      byPayment.set(a.paymentId, arr);
    }
    return records.data.map((r) => toDebtRecord(r, byPayment.get(r.id) ?? []));
  }, [records.data, allocs.data]);
}

/**
 * Bayar piutang member. Tulis lokal + antre `debt.create` (endpoint POST /debts
 * menerima record hutang maupun pembayaran — dibedakan oleh `type`).
 * `idempotencyKey` = id record pembayaran (unik per pembayaran).
 */
export function payDebt(
  ...args: Parameters<typeof debtDao.payDebt>
): ReturnType<typeof debtDao.payDebt> {
  const result = debtDao.payDebt(...args);
  if (result.ok) enqueueMutation("debt.create", result.record.id, result.record);
  return result;
}
