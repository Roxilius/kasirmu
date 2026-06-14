/**
 * Tipe outbox/sync (mobile). Online-first: commit ke server saat online; saat OFFLINE
 * operasi jatuh ke outbox lalu disinkron berurutan. Kontrak sinkronisasi ke server.
 * Lihat docs/architecture.md §8.
 */
import type { ISODateString, UUID } from "./primitives";
import type { SyncStatus } from "./enums";

/** Satu entri antrian outbox yang menunggu dikirim ke server. */
export interface OutboxEntry<TPayload = unknown> {
  /** id lokal (client) */
  id: UUID;
  /** jenis operasi, mis. "transaction.create" | "debt.payment" */
  kind: string;
  /** kunci idempotensi yang dikirim via header Idempotency-Key */
  idempotencyKey: UUID;
  payload: TPayload;
  status: SyncStatus;
  /** jumlah percobaan kirim */
  attempts: number;
  lastError?: string;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}
