import { create } from "zustand";
import { uuid } from "@kasirmu/calc";
import type { ISODateString, Rupiah } from "@kasirmu/types";
import { shiftDao, documentSequenceDao } from "@/src/db/dao";
import { ddmmyy } from "@/src/shared/lib/doc-code";
import { enqueueMutation } from "@/src/sync/outbox";

export interface ActiveShift {
  id: string;
  /** Kode dokumen device-final, mis. "SH-01-160626-001" (BE simpan apa adanya). */
  code: string;
  outletId: string;
  openedAt: ISODateString;
  kasAwal: Rupiah;
}

interface ShiftState {
  active: ActiveShift | null;
  open: (outletId: string, kasAwal: Rupiah) => void;
  /** Pulihkan shift tersimpan saat cold start (tanpa tulis ulang). */
  restore: (shift: ActiveShift) => void;
  /** Tutup shift + antre `shift.close` ke outbox (rekonsiliasi kas ikut tersinkron). */
  close: (kasAkhir: Rupiah, keterangan?: string) => void;
  reset: () => void;
}

// Persist shift aktif device → dipulihkan saat cold start (SDD §3.1, §7.1).
export const useShiftStore = create<ShiftState>((set, get) => ({
  active: null,
  open: (outletId, kasAwal) => {
    const active: ActiveShift = {
      id: uuid(),
      // Kode device-final dari document_sequences lokal (segmen terminal cegah tabrakan).
      code: documentSequenceDao.nextDocCode("SH", "shift", ddmmyy(new Date())),
      outletId,
      openedAt: new Date().toISOString(),
      kasAwal,
    };
    shiftDao.save(active);
    set({ active });
    // Online-first: antri ke outbox (idempoten via shift.id) + push bila online. BE simpan
    // kode apa adanya (tak renumber). Inert saat mock (pushOutbox return).
    enqueueMutation("shift.open", active.id, { outletId, kasAwal, code: active.code });
  },
  restore: (shift) => set({ active: shift }),
  close: (kasAkhir, keterangan) => {
    const { active } = get();
    shiftDao.clear();
    set({ active: null });
    // idempotencyKey = id shift: satu shift hanya bisa ditutup sekali, jadi retry aman.
    if (active) enqueueMutation("shift.close", active.id, { id: active.id, kasAkhir, keterangan });
  },
  reset: () => {
    shiftDao.clear();
    set({ active: null });
  },
}));
