import { create } from "zustand";
import { uuid } from "@kasirmu/calc";
import type { OutboxEntry } from "@kasirmu/types";
import { outboxDao } from "@/src/db/dao";

interface SyncState {
  /** Status jaringan (toggle untuk uji). Online-first: commit server saat online, else outbox. */
  online: boolean;
  outbox: OutboxEntry[];
  setOnline: (v: boolean) => void;
  /** Muat ulang outbox dari SQLite saat cold start (perbaiki gap restore). */
  hydrate: (entries: OutboxEntry[]) => void;
  enqueue: (kind: string, idempotencyKey: string, payload: unknown) => string;
  markSynced: (id: string) => void;
  markFailed: (id: string, error: string) => void;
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
  markSynced: (id) => {
    const outbox = get().outbox.map((e) =>
      e.id === id ? { ...e, status: "synced" as const, updatedAt: new Date().toISOString() } : e,
    );
    const updated = outbox.find((e) => e.id === id);
    if (updated) outboxDao.update(updated);
    set({ outbox });
  },
  markFailed: (id, error) => {
    const outbox = get().outbox.map((e) =>
      e.id === id
        ? {
            ...e,
            status: "needs_review" as const,
            attempts: e.attempts + 1,
            lastError: error,
            updatedAt: new Date().toISOString(),
          }
        : e,
    );
    const updated = outbox.find((e) => e.id === id);
    if (updated) outboxDao.update(updated);
    set({ outbox });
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
