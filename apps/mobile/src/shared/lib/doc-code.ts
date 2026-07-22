// Helper MURNI pembentuk kode dokumen device (tanpa I/O) → mudah di-test.
// Lihat nextDocCode di db/dao/document-sequence.dao.ts untuk versi yang memakai counter SQLite.

const pad2 = (n: number) => String(n).padStart(2, "0");
const pad3 = (n: number) => String(n).padStart(3, "0");

/** Tanggal → "DDMMYY" (2026-06-16 → "160626"). Dipakai kode shift/hold. */
export function ddmmyy(d: Date): string {
  return pad2(d.getDate()) + pad2(d.getMonth() + 1) + pad2(d.getFullYear() % 100);
}

/** Tanggal → "YYYYMMDD" (2026-06-16 → "20260616"). Dipakai kode transaksi (kanonik). */
export function yyyymmdd(d: Date): string {
  return String(d.getFullYear()) + pad2(d.getMonth() + 1) + pad2(d.getDate());
}

/** Bentuk kode: "{PREFIX}-{terminal}-{period}-{NNN}" (mis. "SH-01-160626-001"). */
export function formatDocCode(prefix: string, terminal: string, period: string, n: number): string {
  return `${prefix}-${terminal}-${period}-${pad3(n)}`;
}
