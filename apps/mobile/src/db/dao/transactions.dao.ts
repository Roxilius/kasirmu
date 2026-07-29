import { eq } from "drizzle-orm";
import { uuid } from "@kasirmu/calc";
import type { TransactionItem } from "@kasirmu/types";
import type { PosTransaction } from "@/src/shared/types/transaction";
import type { TransactionPort } from "@/src/core/ports";
import { db } from "../client";
import {
  transactions,
  transactionItems,
  type TransactionRow,
  type TransactionItemRow,
} from "../schema";
import { catalogDao } from "./catalog.dao";

type TxnWithItems = TransactionRow & { items: TransactionItemRow[] };

const toItem = (r: TransactionItemRow): TransactionItem => ({
  productId: r.productId,
  productName: r.name,
  variantId: r.variantId ?? "",
  qty: r.qty,
  unit: r.unit,
  hargaJual: r.hargaJual,
  hargaBeli: r.hargaBeli ?? undefined,
  subtotal: r.subtotal,
  uomConversionId: r.uomConversionId ?? null,
  note: r.note ?? undefined,
});

export const toTransaction = (r: TxnWithItems): PosTransaction => ({
  id: r.id,
  clientTxnId: r.clientTxnId ?? undefined,
  code: r.code,
  createdAt: r.createdAt,
  items: [...r.items].sort((a, b) => a.idx - b.idx).map(toItem),
  subtotal: r.subtotal,
  discount: r.discount,
  tax: r.tax,
  total: r.total,
  method: r.method,
  cashReceived: r.cashReceived ?? undefined,
  change: r.change,
  cashier: r.cashier,
  kasirId: r.cashier,
  kasirName: r.cashier,
  memberName: r.memberName,
  memberId: r.memberId ?? undefined,
  status: r.status,
  credit: r.credit,
  outletId: r.outletId,
  outletName: r.outletName,
  shiftId: r.shiftId,
  synced: r.synced ?? undefined,
  cancelReason: r.cancelReason ?? undefined,
  cancelledAt: r.cancelledAt ?? undefined,
});

const toTxnRow = (t: PosTransaction): TransactionRow => ({
  id: t.id,
  clientTxnId: t.clientTxnId ?? null,
  code: t.code,
  createdAt: t.createdAt,
  subtotal: t.subtotal,
  discount: t.discount,
  tax: t.tax,
  total: t.total,
  method: t.method,
  cashReceived: t.cashReceived ?? null,
  change: t.change ?? 0,
  cashier: t.cashier ?? t.kasirName ?? "",
  memberName: t.memberName ?? "Umum",
  memberId: t.memberId ?? null,
  status: t.status,
  credit: t.credit ?? false,
  outletId: t.outletId,
  outletName: t.outletName,
  shiftId: t.shiftId,
  synced: t.synced ?? null,
  cancelReason: t.cancelReason ?? null,
  cancelledAt: t.cancelledAt ?? null,
});

const itemRows = (t: PosTransaction): TransactionItemRow[] =>
  t.items.map((it, idx) => ({
    id: uuid(),
    transactionId: t.id,
    idx,
    productId: it.productId,
    name: it.productName ?? "",
    qty: it.qty,
    unit: it.unit,
    hargaJual: it.hargaJual,
    hargaBeli: it.hargaBeli ?? null,
    subtotal: it.subtotal,
    note: it.note ?? null,
    variantId: it.variantId ?? null,
    uomConversionId: it.uomConversionId ?? null,
  }));

function insert(tx: PosTransaction): void {
  db.transaction((t) => {
    t.insert(transactions).values(toTxnRow(tx)).run();
    const rows = itemRows(tx);
    if (rows.length) t.insert(transactionItems).values(rows).run();
  });
}

function getById(id: string): PosTransaction | null {
  const row = db.select().from(transactions).where(eq(transactions.id, id)).get();
  if (!row) return null;
  const items = db
    .select()
    .from(transactionItems)
    .where(eq(transactionItems.transactionId, id))
    .all();
  return toTransaction({ ...row, items });
}

/** Kembalikan stok item transaksi (saat batal). */
function restoreStock(tx: PosTransaction): void {
  for (const item of tx.items) catalogDao.adjustStock(item.productId, item.qty);
}

function requestCancel(id: string, reason: string): void {
  db.update(transactions)
    .set({ status: "cancel_requested", cancelReason: reason })
    .where(eq(transactions.id, id))
    .run();
}

function approveCancel(id: string): void {
  const tx = getById(id);
  if (tx) restoreStock(tx);
  db.update(transactions)
    .set({ status: "cancelled", cancelledAt: new Date().toISOString() })
    .where(eq(transactions.id, id))
    .run();
}

function rejectCancel(id: string): void {
  db.update(transactions)
    .set({ status: "completed", cancelReason: null })
    .where(eq(transactions.id, id))
    .run();
}

function cancelDirect(id: string, reason: string): void {
  const tx = getById(id);
  if (tx) restoreStock(tx);
  db.update(transactions)
    .set({ status: "cancelled", cancelReason: reason, cancelledAt: new Date().toISOString() })
    .where(eq(transactions.id, id))
    .run();
}

export const transactionsDao = {
  getById,
  insert,
  requestCancel,
  approveCancel,
  rejectCancel,
  cancelDirect,
} satisfies TransactionPort & Record<string, unknown>;
