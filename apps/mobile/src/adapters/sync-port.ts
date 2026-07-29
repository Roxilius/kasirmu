import type { SyncPort } from "@/src/core/ports";
import { useSyncStore } from "@/src/stores/sync";
import { pushOutbox } from "@/src/sync/engine";

/**
 * Adapter outbox: menjembatani usecase dengan store sync + mesin push.
 *
 * Sengaja membaca `useSyncStore.getState()` per panggilan (bukan sekali saat
 * modul dimuat) agar status online yang terbaca selalu mutakhir.
 */
export const syncPort: SyncPort = {
  enqueue: (kind, idempotencyKey, payload) =>
    useSyncStore.getState().enqueue(kind, idempotencyKey, payload),
  isOnline: () => useSyncStore.getState().online,
  // Inert saat mock (pushOutbox menandai entri `synced` lewat jalur data yang sama).
  push: () => void pushOutbox(),
};
