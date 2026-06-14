import type { UUID } from "@kasirmu/types";

/**
 * Generate UUID v4 untuk kunci idempotensi (retry aman, online-first/fallback outbox).
 * Memakai crypto.randomUUID bila tersedia (Node 18+, RN Hermes baru, browser),
 * dengan fallback Math.random untuk lingkungan lawas.
 */
export function uuid(): UUID {
  const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (c?.randomUUID) return c.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (ch) => {
    const r = (Math.random() * 16) | 0;
    const v = ch === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
