import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { relations } from "drizzle-orm";
import type { PaymentMethodKey, TransactionStatus } from "@kasirmu/types";

/**
 * Transaksi device (online: cermin server; offline tunai: lokal → outbox; §7.1).
 * Item dinormalisasi ke `transaction_items` (relasi 1-N).
 */
export const transactions = sqliteTable("transactions", {
  id: text("id").primaryKey(),
  clientTxnId: text("client_txn_id"),
  code: text("code").notNull(),
  createdAt: text("created_at").notNull(),
  subtotal: integer("subtotal").notNull(),
  discount: integer("discount").notNull(),
  tax: integer("tax").notNull(),
  total: integer("total").notNull(),
  method: text("method").$type<PaymentMethodKey>().notNull(),
  cashReceived: integer("cash_received"),
  change: integer("change").notNull(),
  cashier: text("cashier").notNull(),
  memberName: text("member_name").notNull(),
  memberId: text("member_id"),
  status: text("status").$type<TransactionStatus>().notNull(),
  credit: integer("credit", { mode: "boolean" }).notNull(),
  outletId: text("outlet_id").notNull(),
  outletName: text("outlet_name").notNull(),
  shiftId: text("shift_id").notNull(),
  synced: integer("synced", { mode: "boolean" }),
  cancelReason: text("cancel_reason"),
  cancelledAt: text("cancelled_at"),
});

export const transactionItems = sqliteTable("transaction_items", {
  id: text("id").primaryKey(),
  transactionId: text("transaction_id").notNull(),
  /** Urutan baris dalam transaksi. */
  idx: integer("idx").notNull(),
  productId: text("product_id").notNull(),
  name: text("name").notNull(),
  qty: integer("qty").notNull(),
  unit: text("unit").notNull(), // snapshot satuan asli (CLAUDE.md #5)
  hargaJual: integer("harga_jual").notNull(),
  hargaBeli: integer("harga_beli"),
  subtotal: integer("subtotal").notNull(),
  note: text("note"),
  variantId: text("variant_id"),
  uomConversionId: text("uom_conversion_id"),
});

export const transactionsRelations = relations(transactions, ({ many }) => ({
  items: many(transactionItems),
}));

export const transactionItemsRelations = relations(transactionItems, ({ one }) => ({
  transaction: one(transactions, {
    fields: [transactionItems.transactionId],
    references: [transactions.id],
  }),
}));

export type TransactionRow = typeof transactions.$inferSelect;
export type TransactionItemRow = typeof transactionItems.$inferSelect;
