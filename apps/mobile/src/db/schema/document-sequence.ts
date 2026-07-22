import { sqliteTable, text, integer, primaryKey } from "drizzle-orm/sqlite-core";

/**
 * Penghitung nomor dokumen LOKAL (device-authoritative). Emulasi `document_sequences` BE
 * untuk kode operasional yang dibuat device (transaksi/shift/hold). `period_key` biasanya
 * `"<terminal>-<DDMMYY|YYYYMMDD>"` → counter terisolasi per terminal & periode.
 */
export const documentSequences = sqliteTable(
  "document_sequences",
  {
    docType: text("doc_type").notNull(),
    periodKey: text("period_key").notNull(),
    lastNo: integer("last_no").notNull().default(0),
  },
  (t) => ({ pk: primaryKey({ columns: [t.docType, t.periodKey] }) }),
);

export type DocumentSequenceRow = typeof documentSequences.$inferSelect;
