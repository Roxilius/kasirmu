import type { ShiftPersistencePort } from "@/src/core/ports";
import { db } from "../client";
import { shift, type ShiftRow } from "../schema";

/** Hanya satu shift aktif per device (single-writer, SDD §7.3). */
function getActive(): ShiftRow | null {
  return db.select().from(shift).get() ?? null;
}

function save(row: ShiftRow): void {
  db.delete(shift).run();
  db.insert(shift).values(row).run();
}

function clear(): void {
  db.delete(shift).run();
}

export const shiftDao = {
  getActive,
  save,
  clear,
} satisfies ShiftPersistencePort & Record<string, unknown>;
