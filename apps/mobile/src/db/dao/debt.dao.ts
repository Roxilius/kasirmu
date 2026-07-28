import { desc, eq } from "drizzle-orm";
import { uuid } from "@kasirmu/calc";
import type { DebtAllocation, DebtRecord, ISODate, PaymentMethodKey, Rupiah } from "@kasirmu/types";
import { db } from "../client";
import {
  debtRecords,
  debtAllocations,
  type DebtRecordRow,
  type DebtAllocationRow,
} from "../schema";
import { membersDao } from "./members.dao";

export type PayDebtResult =
  | {
      ok: true;
      allocations: DebtAllocation[];
      memberTotalDebtAfter: Rupiah;
      /** Record pembayaran yang tertulis — payload `debt.create` untuk outbox. */
      record: DebtRecord;
    }
  | { ok: false; error: string };

/** Row → domain. `allocations` hanya bermakna untuk record type 'payment'. */
export const toDebtRecord = (
  r: DebtRecordRow,
  allocations: DebtAllocationRow[] = [],
): DebtRecord => ({
  id: r.id,
  memberId: r.memberId,
  memberName: membersDao.getById(r.memberId)?.name ?? "Umum",
  type: r.type,
  amount: r.amount,
  outstanding: r.outstanding ?? undefined,
  status: r.status ?? undefined,
  dueDate: r.dueDate ?? undefined,
  createdAt: r.createdAt,
  note: r.note ?? undefined,
  method: r.method ?? undefined,
  allocations:
    r.type === "payment"
      ? allocations.map((a) => ({ debtRecordId: a.targetDebtId, amount: a.amount }))
      : undefined,
});

const recordRow = (d: DebtRecord): DebtRecordRow => ({
  id: d.id,
  memberId: d.memberId,
  type: d.type,
  amount: d.amount,
  outstanding: d.outstanding ?? null,
  status: d.status ?? null,
  dueDate: d.dueDate ?? null,
  createdAt: d.createdAt,
  note: d.note ?? null,
  method: d.method ?? null,
});

const allocationRows = (d: DebtRecord): DebtAllocationRow[] =>
  (d.allocations ?? []).map((a) => ({
    id: uuid(),
    paymentId: d.id,
    targetDebtId: a.debtRecordId,
    amount: a.amount,
  }));

/** Tulis record + alokasi atomik (tanpa menyentuh saldo member) — seed/sync. */
function insertRaw(rec: DebtRecord): void {
  db.transaction((t) => {
    t.insert(debtRecords).values(recordRow(rec)).run();
    const rows = allocationRows(rec);
    if (rows.length) t.insert(debtAllocations).values(rows).run();
  });
}

function addCreditDebt(
  memberId: string,
  amount: Rupiah,
  dueDate: ISODate,
  note?: string,
): DebtRecord {
  const rec: DebtRecord = {
    id: uuid(),
    memberId,
    memberName: membersDao.getById(memberId)?.name ?? "Umum",
    type: "debt",
    amount,
    outstanding: amount,
    status: "open",
    dueDate,
    createdAt: new Date().toISOString(),
    note,
  };
  db.insert(debtRecords).values(recordRow(rec)).run();
  membersDao.adjustDebt(memberId, amount);
  return rec;
}

function payDebt(
  memberId: string,
  amount: Rupiah,
  method: PaymentMethodKey = "tunai",
  targetIds: string[] | null = null,
): PayDebtResult {
  if (amount <= 0) return { ok: false, error: "Nominal tidak valid" };

  const open = db
    .select()
    .from(debtRecords)
    .where(eq(debtRecords.memberId, memberId))
    .all()
    .filter(
      (r) =>
        r.type === "debt" && (r.outstanding ?? 0) > 0 && (!targetIds || targetIds.includes(r.id)),
    )
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  let remaining = amount;
  const allocations: DebtAllocation[] = [];
  for (const debt of open) {
    if (remaining <= 0) break;
    const pay = Math.min(remaining, debt.outstanding ?? 0);
    const outstanding = (debt.outstanding ?? 0) - pay;
    db.update(debtRecords)
      .set({ outstanding, status: outstanding === 0 ? "paid" : "partial" })
      .where(eq(debtRecords.id, debt.id))
      .run();
    allocations.push({ debtRecordId: debt.id, amount: pay });
    remaining -= pay;
  }
  if (allocations.length === 0) return { ok: false, error: "Tidak ada piutang terbuka" };

  const allocated = amount - remaining;
  const record: DebtRecord = {
    id: uuid(),
    memberId,
    memberName: membersDao.getById(memberId)?.name ?? "Umum",
    type: "payment",
    amount: allocated,
    method,
    allocations,
    createdAt: new Date().toISOString(),
  };
  insertRaw(record);
  membersDao.adjustDebt(memberId, -allocated);

  return {
    ok: true,
    allocations,
    memberTotalDebtAfter: membersDao.getById(memberId)?.totalDebt ?? 0,
    record,
  };
}

/** Semua catatan terbaru dulu (untuk hook reaktif), alokasi dirakit. */
function listAll(): DebtRecord[] {
  const records = db.select().from(debtRecords).orderBy(desc(debtRecords.createdAt)).all();
  const allocs = db.select().from(debtAllocations).all();
  const byPayment = new Map<string, DebtAllocationRow[]>();
  for (const a of allocs) {
    const arr = byPayment.get(a.paymentId) ?? [];
    arr.push(a);
    byPayment.set(a.paymentId, arr);
  }
  return records.map((r) => toDebtRecord(r, byPayment.get(r.id) ?? []));
}

export const debtDao = { addCreditDebt, payDebt, listAll, insertRaw };
