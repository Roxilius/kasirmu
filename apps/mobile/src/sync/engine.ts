import { env } from "@/src/config/env";
import type { Member, OutboxEntry, Product } from "@kasirmu/types";
import { outboxDao, syncMetaDao, catalogDao, membersDao, paymentSettingsDao } from "@/src/db/dao";
import { transactionsApi } from "@/src/features/transactions/api";
import { membersApi } from "@/src/features/members/api";
import { debtApi } from "@/src/features/debt/api";
import { shiftApi } from "@/src/features/shift/api";
import { catalogApi } from "@/src/features/catalog/api";
import { settingsApi } from "@/src/features/settings/api";
import { useSyncStore } from "@/src/features/sync/store";

/**
 * Mesin sync (SDD §7.2) — orkestrasi lintas-domain, jadi tinggal di lapisan
 * app-orchestration `src/sync/` (sejajar `src/stores/`), bukan di dalam satu
 * feature (hindari import feature→feature, SDD §5.2). BE granular per-resource
 * ([[backend-granular-api]]): tiap mutasi/pull ke endpoint resource-nya. Inert
 * saat `env.useMock`.
 */

// ── PUSH (outbox → server, FIFO + Idempotency-Key) ──────────────────
async function dispatch(entry: OutboxEntry): Promise<void> {
  switch (entry.kind) {
    case "transaction.create":
      await transactionsApi.create(entry.payload, entry.idempotencyKey);
      return;
    case "transaction.cancel": {
      const p = entry.payload as { id: string; reason: string };
      await transactionsApi.cancelRequest(p.id, p.reason);
      return;
    }
    case "debt.create":
      await debtApi.create(entry.payload, entry.idempotencyKey);
      return;
    case "shift.open":
      await shiftApi.open(entry.payload, entry.idempotencyKey);
      return;
    case "shift.close": {
      const p = entry.payload as { id: string; kasAkhir: number; keterangan?: string };
      await shiftApi.close(p.id, { kasAkhir: p.kasAkhir, keterangan: p.keterangan });
      return;
    }
    case "member.create":
      await membersApi.create(entry.payload);
      return;
    case "member.update": {
      const p = entry.payload as { id: string; data: unknown };
      await membersApi.update(p.id, p.data);
      return;
    }
    case "member.delete": {
      const p = entry.payload as { id: string };
      await membersApi.remove(p.id);
      return;
    }
    default:
      throw new Error(`Outbox kind tak dikenal: ${entry.kind}`);
  }
}

export async function pushOutbox(): Promise<void> {
  if (env.useMock) return;
  const pending = outboxDao.listAll().filter((e) => e.status === "pending");
  for (const entry of pending) {
    try {
      await dispatch(entry);
      outboxDao.update({ ...entry, status: "synced", updatedAt: new Date().toISOString() });
    } catch (err) {
      // Skeleton: 4xx vs jaringan dibedakan saat backend ada. Kini tandai needs_review.
      outboxDao.update({
        ...entry,
        status: "needs_review",
        attempts: entry.attempts + 1,
        lastError: err instanceof Error ? err.message : String(err),
        updatedAt: new Date().toISOString(),
      });
    }
  }
  // Sinkronkan state in-memory (badge/daftar di features/sync) dengan SQLite setelah push,
  // agar tidak basi (sumber kebenaran tunggal = outboxDao).
  useSyncStore.getState().hydrate(outboxDao.listAll());
}

// ── PULL (server → SQLite), granular per-resource + cursor ──────────
async function pullProducts(): Promise<void> {
  const since = syncMetaDao.getCursor("products");
  const { items, cursor } = await catalogApi.pullProducts(since);
  catalogDao.upsertProducts(items as Product[]);
  syncMetaDao.setCursor("products", cursor);
}

async function pullMembers(): Promise<void> {
  const since = syncMetaDao.getCursor("members");
  const { items, cursor } = await membersApi.pull(since);
  membersDao.upsertMany(items as Member[]);
  syncMetaDao.setCursor("members", cursor);
}

/** Setting bayar owner = snapshot penuh (bukan delta): metode + kredensial publik Midtrans. */
async function pullSettings(): Promise<void> {
  const { paymentMethods, midtrans } = await settingsApi.pull();
  paymentSettingsDao.replaceAll(paymentMethods, midtrans);
}

export async function pullDelta(): Promise<void> {
  if (env.useMock) return;
  await pullProducts();
  await pullMembers();
  await pullSettings();
}

export async function runSync(): Promise<void> {
  await pushOutbox();
  await pullDelta();
}
