import { useMemo } from "react";
import { desc } from "drizzle-orm";
import type { PosTransaction } from "@/src/shared/types/transaction";
import { db } from "@/src/db/client";
import { useLiveQuery } from "@/src/db/reactive";
import { transactions, transactionItems, type TransactionItemRow } from "@/src/db/schema";
import { transactionsDao, toTransaction } from "@/src/db/dao";

export function useTransactions(): PosTransaction[] {
  const txns = useLiveQuery(
    db.select().from(transactions).orderBy(desc(transactions.createdAt)),
  );
  const items = useLiveQuery(db.select().from(transactionItems));
  return useMemo(() => {
    const byTxn = new Map<string, TransactionItemRow[]>();
    for (const it of items.data) {
      const arr = byTxn.get(it.transactionId) ?? [];
      arr.push(it);
      byTxn.set(it.transactionId, arr);
    }
    return txns.data.map((r) => toTransaction({ ...r, items: byTxn.get(r.id) ?? [] }));
  }, [txns.data, items.data]);
}

// Mutasi imperatif (tambah, ajukan/approve/tolak batal).
export { transactionsDao };
