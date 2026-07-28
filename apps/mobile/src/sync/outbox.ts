import { useSyncStore } from "@/src/features/sync/store";
import { pushOutbox } from "./engine";

/**
 * Antre satu mutasi ke outbox lalu push bila online (online-first, SDD §7.2).
 *
 * Dipanggil dari lapisan store/hooks, **bukan** dari `db/dao/*` — DAO harus tetap
 * tak mengenal `features/` (arah dependensi, conventions §6). DAO menulis SQLite;
 * pemanggilnya yang bertanggung jawab mengantre mutasi agar ikut tersinkron.
 *
 * `idempotencyKey` wajib stabil per-mutasi (conventions §6) supaya retry/sync tak
 * menggandakan data di server: pakai id entitas untuk mutasi yang idempoten
 * (batal transaksi, hapus member), atau UUID baru untuk mutasi yang bukan.
 */
export function enqueueMutation(kind: string, idempotencyKey: string, payload: unknown): void {
  const sync = useSyncStore.getState();
  sync.enqueue(kind, idempotencyKey, payload);
  // Inert saat mock (pushOutbox menandai entri `synced` lewat jalur data yang sama).
  if (sync.online) void pushOutbox();
}
