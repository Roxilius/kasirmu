import type { ISODateString } from "@kasirmu/types";

export type AgingBucket = "0-7" | "8-14" | "15-30" | "30+";

const MS_PER_DAY = 86_400_000;

/** Umur (hari) dari sebuah tanggal. `now` di-inject agar deterministik (test/fixtures). */
export function ageDays(dateIso: ISODateString, now: number = Date.now()): number {
  return Math.floor((now - new Date(dateIso).getTime()) / MS_PER_DAY);
}

/** Bucket aging piutang dari tanggal jatuh tempo / dibuat. */
export function agingBucket(
  dateIso: ISODateString,
  now: number = Date.now(),
): AgingBucket {
  const days = ageDays(dateIso, now);
  if (days <= 7) return "0-7";
  if (days <= 14) return "8-14";
  if (days <= 30) return "15-30";
  return "30+";
}
