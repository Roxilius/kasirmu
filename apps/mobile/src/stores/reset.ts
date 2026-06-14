import { useAuthStore } from "@/src/features/auth/store";
import { useOutletStore } from "@/src/features/outlet/store";
import { useShiftStore } from "@/src/features/shift/store";
import { usePosStore } from "@/src/features/pos/store";
import { useSyncStore } from "@/src/features/sync/store";

/**
 * Reset state sesi saat logout. Data domain (katalog/member/hutang/transaksi)
 * kini di SQLite sebagai cache per-device — TIDAK di-wipe saat logout (akan
 * di-refresh oleh sync saat backend aktif; di mode mock tetap tersemai).
 */
export function resetAllStores() {
  useAuthStore.getState().reset();
  useOutletStore.getState().reset();
  useShiftStore.getState().reset();
  usePosStore.getState().reset();
  useSyncStore.getState().reset();
}
