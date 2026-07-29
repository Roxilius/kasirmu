import { and, eq } from "drizzle-orm";
import { formatDocCode } from "@/src/shared/lib/doc-code";
import type { DocSequencePort } from "@/src/core/ports";
import { db } from "../client";
import { documentSequences } from "../schema";
import { settingsDao } from "./settings.dao";

/**
 * Ambil nomor berikutnya untuk (docType, periodKey) secara atomik (upsert increment) — emulasi
 * `document_sequences` BE di device. Mengembalikan nomor urut baru (mulai 1).
 */
function next(docType: string, periodKey: string): number {
  return db.transaction((tx) => {
    const row = tx
      .select()
      .from(documentSequences)
      .where(
        and(eq(documentSequences.docType, docType), eq(documentSequences.periodKey, periodKey)),
      )
      .get();
    const lastNo = (row?.lastNo ?? 0) + 1;
    tx.insert(documentSequences)
      .values({ docType, periodKey, lastNo })
      .onConflictDoUpdate({
        target: [documentSequences.docType, documentSequences.periodKey],
        set: { lastNo },
      })
      .run();
    return lastNo;
  });
}

/**
 * Kode dokumen device-final: "{PREFIX}-{terminal}-{period}-{NNN}". Nomor urut lokal per
 * (docType, "<terminal>-<period>"). Throw bila terminal belum ter-claim (claim dulu via
 * useTerminalClaim) agar tak menghasilkan kode tanpa segmen pembeda.
 */
function nextDocCode(prefix: string, docType: string, period: string): string {
  const terminal = settingsDao.getTerminalId();
  if (!terminal) {
    throw new Error("Terminal belum terdaftar — sambungkan internet untuk registrasi device");
  }
  const n = next(docType, `${terminal}-${period}`);
  return formatDocCode(prefix, terminal, period, n);
}

export const documentSequenceDao = {
  next,
  nextDocCode,
} satisfies DocSequencePort & Record<string, unknown>;
