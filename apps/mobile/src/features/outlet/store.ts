import { create } from "zustand";
import type { Outlet } from "@kasirmu/types";
import { settingsDao, SETTINGS_KEYS } from "@/src/db/dao";

interface OutletState {
  activeOutlet: Outlet | null;
  select: (outlet: Outlet) => void;
  reset: () => void;
}

// Persist id outlet aktif → dipulihkan saat cold start (resolusi dari profil).
export const useOutletStore = create<OutletState>((set) => ({
  activeOutlet: null,
  select: (outlet) => {
    settingsDao.set(SETTINGS_KEYS.activeOutletId, outlet.id);
    set({ activeOutlet: outlet });
  },
  reset: () => {
    settingsDao.remove(SETTINGS_KEYS.activeOutletId);
    set({ activeOutlet: null });
  },
}));
