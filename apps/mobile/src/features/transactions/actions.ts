import { transactionsDao } from "@/src/db/dao";
import { enqueueMutation } from "@/src/sync/outbox";

/**
 * Mutasi transaksi (sisi TULIS). Pembatalan tidak menyentuh uang/stok baru —
 * `cancelDirect` mengembalikan stok lewat DAO — jadi cukup di lapisan action,
 * bukan usecase (aturan batas conventions §6).
 *
 * `idempotencyKey` = id transaksi: membatalkan transaksi yang sama dua kali
 * menghasilkan keadaan yang sama, jadi retry aman.
 */

/** Ajukan batal (butuh persetujuan owner). */
export function requestCancelTransaction(id: string, reason: string): void {
  transactionsDao.requestCancel(id, reason);
  enqueueMutation("transaction.cancel", id, { id, reason });
}

/** Batal langsung (wewenang kasir, mis. transaksi shift berjalan). */
export function cancelTransactionDirect(id: string, reason: string): void {
  transactionsDao.cancelDirect(id, reason);
  enqueueMutation("transaction.cancel", id, { id, reason });
}
