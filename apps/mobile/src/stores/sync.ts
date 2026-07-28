import { create } from "zustand";
import { uuid } from "@kasirmu/calc";
import type { OutboxEntry } from "@kasirmu/types";
import { env } from "@/src/config/env";
import { outboxDao } from "@/src/db/dao";

/**
 * Toggle online manual hanya di mode demo/mock (uji offline tanpa server);
 * mode BE: status disetir NetInfo (useNetworkStatus) dan toggle disembunyikan.
 */
export const canToggleOnline = env.useMock;

interface SyncState {
  /** Status jaringan. Online-first: commit server saat online, else outbox. */
  online: boolean;
  outbox: OutboxEntry[];
  setOnline: (v: boolean) => void;
  /** Muat ulang outbox dari SQLite saat cold start (perbaiki gap restore). */
  hydrate: (entries: OutboxEntry[]) => void;
  enqueue: (kind: string, idempotencyKey: string, payload: unknown) => string;
  clearSynced: () => void;
  reset: () => void;
}

export const useSyncStore = create<SyncState>((set, get) => ({
  online: true,
  outbox: [],
  setOnline: (v) => set({ online: v }),
  hydrate: (entries) => set({ outbox: entries }),
  enqueue: (kind, idempotencyKey, payload) => {
    const now = new Date().toISOString();
    const entry: OutboxEntry = {
      id: uuid(),
      kind,
      idempotencyKey,
      payload,
      status: "pending",
      attempts: 0,
      createdAt: now,
      updatedAt: now,
    };
    outboxDao.insert(entry);
    set({ outbox: [...get().outbox, entry] });
    return entry.id;
  },
  clearSynced: () => {
    outboxDao.removeSynced();
    set({ outbox: get().outbox.filter((e) => e.status !== "synced") });
  },
  reset: () => {
    outboxDao.clear();
    set({ outbox: [], online: true });
  },
}));
