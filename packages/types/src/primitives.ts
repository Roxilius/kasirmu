/**
 * Primitif domain-agnostik dipakai lintas paket & app.
 * (Diangkat dari kasirmumobile/src/shared/types/common.ts)
 */

/** Integer Rupiah. Uang selalu disimpan sebagai bilangan bulat (00-foundation.md §6). */
export type Rupiah = number;

/** ISO-8601 date-time, mis. "2026-06-01T08:30:00.000Z". */
export type ISODateString = string;

/** ISO date (tanpa waktu), mis. "2026-06-01". */
export type ISODate = string;

/** UUID v4 string. */
export type UUID = string;

/** Tipe diskon: persentase atau nominal tetap. */
export type DiscountType = "percentage" | "fixed";

/** Discriminated result untuk operasi yang bisa gagal dengan kode error diketahui. */
export type Result<T = void, E = string> =
  | ({ ok: true } & (T extends void ? Record<never, never> : { value: T }))
  | { ok: false; error: E };

/** Bentuk sukses/gagal ringan. */
export interface ActionResult<E = string> {
  ok: boolean;
  error?: E;
}
