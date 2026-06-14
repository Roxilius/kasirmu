import { create } from "zustand";
import { uuid } from "@kasirmu/calc";
import type { ISODateString, Rupiah } from "@kasirmu/types";
import { shiftDao } from "@/src/db/dao";

export interface ActiveShift {
  id: string;
  outletId: string;
  openedAt: ISODateString;
  kasAwal: Rupiah;
}

interface ShiftState {
  active: ActiveShift | null;
  open: (outletId: string, kasAwal: Rupiah) => void;
  /** Pulihkan shift tersimpan saat cold start (tanpa tulis ulang). */
  restore: (shift: ActiveShift) => void;
  close: () => void;
  reset: () => void;
}

// Persist shift aktif device → dipulihkan saat cold start (SDD §3.1, §7.1).
export const useShiftStore = create<ShiftState>((set) => ({
  active: null,
  open: (outletId, kasAwal) => {
    const active: ActiveShift = {
      id: uuid(),
      outletId,
      openedAt: new Date().toISOString(),
      kasAwal,
    };
    shiftDao.save(active);
    set({ active });
  },
  restore: (shift) => set({ active: shift }),
  close: () => {
    shiftDao.clear();
    set({ active: null });
  },
  reset: () => {
    shiftDao.clear();
    set({ active: null });
  },
}));
