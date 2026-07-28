import { useAuthStore } from "@/src/stores/auth";
import { useOutletStore } from "@/src/stores/outlet";
import { useShiftStore } from "@/src/stores/shift";
import { usePosStore } from "@/src/stores/pos";
import { useSyncStore } from "@/src/stores/sync";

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
