import { useMemo } from "react";
import { desc } from "drizzle-orm";
import type { DebtRecord } from "@kasirmu/types";
import { db } from "@/src/db/client";
import { useLiveQuery } from "@/src/db/reactive";
import { debtRecords, debtAllocations, type DebtAllocationRow } from "@/src/db/schema";
import { debtDao, toDebtRecord } from "@/src/db/dao";

export type { PayDebtResult } from "@/src/db/dao";

export function useDebtRecords(): DebtRecord[] {
  const records = useLiveQuery(
    db.select().from(debtRecords).orderBy(desc(debtRecords.createdAt)),
  );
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

// Mutasi imperatif (kredit & pembayaran piutang).
export { debtDao };
