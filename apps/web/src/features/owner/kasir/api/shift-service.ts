import "server-only";
import type { Shift } from "@kasirmu/types";
import type { ShiftStats } from "../types";
import { MOCK_SHIFTS } from "./_mock/shift";
import { mockStore, setAll } from "@/server/mock-store";

const store = mockStore("owner:shift", () => ({ shifts: [...MOCK_SHIFTS] }));
const shifts = store.shifts;

export async function getShifts(): Promise<Shift[]> {
  return shifts;
}

export async function queryShifts(status?: "active" | "closed"): Promise<Shift[]> {
  return status ? shifts.filter((s) => s.status === status) : shifts;
}

export async function getShiftStats(): Promise<ShiftStats> {
  return {
    activeCount: shifts.filter((s) => s.status === "active").length,
    closedCount: shifts.filter((s) => s.status === "closed").length,
  };
}

export async function getShiftById(id: string): Promise<Shift | null> {
  return shifts.find((s) => s.id === id) ?? null;
}

export async function forceCloseShift(id: string): Promise<Shift | null> {
  const idx = shifts.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  const now = new Date().toISOString();
  const updated: Shift = {
    ...shifts[idx],
    status: "closed",
    closedAt: now,
    kasAkhir: shifts[idx].kasAwal + shifts[idx].totalOmzet,
    selisih: shifts[idx].totalOmzet,
  };
  setAll(
    shifts,
    shifts.map((s) => (s.id === id ? updated : s)),
  );
  return updated;
}
