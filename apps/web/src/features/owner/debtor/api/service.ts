"use server";

import type { DebtRecord } from "@kasirmu/types";
import type { DebtorSummary, DebtorStats } from "../types";
import { MOCK_DEBT_RECORDS } from "@/features/owner/member/api/_mock/member";
import { getMembers, getMemberById, _updateMemberDebt } from "@/features/owner/member/api/service";
import { mockStore, setAll } from "@/server/mock-store";

// ── In-memory store (persist antar-request via globalThis) ────────────────────
const store = mockStore("owner:debtor", () => ({ debtRecords: [...MOCK_DEBT_RECORDS] }));
const debtRecords = store.debtRecords;

function now() {
  return new Date().toISOString();
}

function uuid() {
  return crypto.randomUUID();
}

// ── Debtor List ───────────────────────────────────────────────────────────────

export async function getDebtorStats(): Promise<DebtorStats> {
  const list = await getDebtorList();
  return {
    totalPiutang: list.reduce((s, d) => s + d.totalDebt, 0),
    count: list.length,
  };
}

export async function getDebtorList(): Promise<DebtorSummary[]> {
  const members = await getMembers();

  // Hitung lastActivityAt per member dari debt records
  const lastActivity: Record<string, string> = {};
  for (const r of debtRecords) {
    if (!lastActivity[r.memberId] || r.createdAt > lastActivity[r.memberId]) {
      lastActivity[r.memberId] = r.createdAt;
    }
  }

  return members
    .filter((m) => m.canCredit && m.totalDebt > 0)
    .map((m) => ({
      memberId: m.id,
      memberName: m.name,
      memberTypeName: m.memberTypeName,
      phone: m.phone,
      totalDebt: m.totalDebt,
      lastActivityAt: lastActivity[m.id] ?? m.updatedAt,
    }))
    .sort((a, b) => b.totalDebt - a.totalDebt);
}

// ── Debt Records per Member ───────────────────────────────────────────────────

export async function getDebtRecords(memberId: string): Promise<DebtRecord[]> {
  return debtRecords
    .filter((r) => r.memberId === memberId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// ── Create Debt (manual) ──────────────────────────────────────────────────────

export async function createDebtRecord(data: {
  memberId: string;
  amount: number;
  note?: string;
  transactionId?: string;
  kasirId?: string;
  kasirName?: string;
}): Promise<DebtRecord> {
  const member = await getMemberById(data.memberId);
  if (!member.canCredit) throw new Error("Member ini tidak diizinkan kredit");
  if (data.amount <= 0) throw new Error("Jumlah piutang harus lebih dari 0");

  const record: DebtRecord = {
    id: uuid(),
    memberId: member.id,
    memberName: member.name,
    type: "debt",
    amount: data.amount,
    note: data.note,
    transactionId: data.transactionId,
    kasirId: data.kasirId,
    kasirName: data.kasirName,
    createdAt: now(),
  };

  setAll(debtRecords, [...debtRecords, record]);
  await _updateMemberDebt(member.id, data.amount);
  return record;
}

// ── Create Payment ────────────────────────────────────────────────────────────

export async function createPaymentRecord(data: {
  memberId: string;
  amount: number;
  note?: string;
}): Promise<DebtRecord> {
  const member = await getMemberById(data.memberId);
  if (data.amount <= 0) throw new Error("Jumlah pembayaran harus lebih dari 0");
  if (data.amount > member.totalDebt) throw new Error("Jumlah pembayaran melebihi total piutang");

  const record: DebtRecord = {
    id: uuid(),
    memberId: member.id,
    memberName: member.name,
    type: "payment",
    amount: data.amount,
    note: data.note,
    createdAt: now(),
  };

  setAll(debtRecords, [...debtRecords, record]);
  await _updateMemberDebt(member.id, -data.amount);
  return record;
}
