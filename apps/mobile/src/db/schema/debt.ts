import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { relations } from "drizzle-orm";
import type { DebtEntryType, DebtStatus, PaymentMethodKey } from "@kasirmu/types";

/** Hutang/pembayaran member (push ke server; SDD §7.1). */
export const debtRecords = sqliteTable("debt_records", {
  id: text("id").primaryKey(),
  memberId: text("member_id").notNull(),
  type: text("type").$type<DebtEntryType>().notNull(),
  amount: integer("amount").notNull(),
  outstanding: integer("outstanding"),
  status: text("status").$type<DebtStatus>(),
  dueDate: text("due_date"),
  createdAt: text("created_at").notNull(),
  note: text("note"),
  method: text("method").$type<PaymentMethodKey>(),
});

/** Alokasi pembayaran ke piutang (hanya untuk record type 'payment'). */
export const debtAllocations = sqliteTable("debt_allocations", {
  id: text("id").primaryKey(),
  /** Record pembayaran pemilik alokasi ini. */
  paymentId: text("payment_id").notNull(),
  /** Record hutang yang dibayar (= DebtAllocation.debtRecordId). */
  targetDebtId: text("target_debt_id").notNull(),
  amount: integer("amount").notNull(),
});

export const debtRecordsRelations = relations(debtRecords, ({ many }) => ({
  allocations: many(debtAllocations),
}));

export type DebtRecordRow = typeof debtRecords.$inferSelect;
export type DebtAllocationRow = typeof debtAllocations.$inferSelect;
