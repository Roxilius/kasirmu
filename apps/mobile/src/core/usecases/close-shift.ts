import type { Rupiah } from "@kasirmu/types";
import type { ShiftPersistencePort, SyncPort } from "../ports";

export interface CloseShiftDeps {
  shift: ShiftPersistencePort;
  sync: SyncPort;
}

export interface CloseShiftInput {
  /** Shift yang ditutup; null → tak ada yang aktif, jadi no-op. */
  shiftId: string | null;
  kasAkhir: Rupiah;
  keterangan?: string;
}

/**
 * Tutup shift: hapus shift aktif dari perangkat + antre rekonsiliasi kas.
 *
 * `idempotencyKey` = id shift — satu shift hanya bisa ditutup sekali, jadi retry
 * aman. Tanpa shift aktif fungsi ini sengaja tidak melakukan apa-apa (bukan
 * error) supaya pemanggil ganda tidak menghasilkan antrian palsu.
 */
export function closeShift(d: CloseShiftDeps, input: CloseShiftInput): void {
  d.shift.clear();
  if (!input.shiftId) return;

  d.sync.enqueue("shift.close", input.shiftId, {
    id: input.shiftId,
    kasAkhir: input.kasAkhir,
    keterangan: input.keterangan,
  });
  if (d.sync.isOnline()) d.sync.push();
}
