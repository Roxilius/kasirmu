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
 * ([[backend-granular-api]]): tiap mutasi/pull ke endpoint resource-nya.
 * Mode mock: pull inert; push MENSIMULASIKAN penerimaan server (entri langsung
 * `synced`) lewat jalur data yang sama — satu-satunya cabang mock engine,
 * dihapus saat BE rilis.
 */

// ── PUSH (outbox → server, FIFO + Idempotency-Key) ──────────────────
async function dispatch(entry: OutboxEntry): Promise<void> {
  switch (entry.kind) {
    case "transaction.create":
      await transactionsApi.create(entry.payload, entry.idempotencyKey);
      return;
    case "transaction.cancel": {
      const p = entry.payload as { id: string; reason: string };
      await transactionsApi.cancelRequest(p.id, p.reason, entry.idempotencyKey);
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
      await shiftApi.close(
        p.id,
        { kasAkhir: p.kasAkhir, keterangan: p.keterangan },
        entry.idempotencyKey,
      );
      return;
    }
    case "member.create":
      await membersApi.create(entry.payload, entry.idempotencyKey);
      return;
    case "member.update": {
      const p = entry.payload as { id: string; data: unknown };
      await membersApi.update(p.id, p.data, entry.idempotencyKey);
      return;
    }
    case "member.delete": {
      const p = entry.payload as { id: string };
      await membersApi.remove(p.id, entry.idempotencyKey);
      return;
    }
    default:
      throw new Error(`Outbox kind tak dikenal: ${entry.kind}`);
  }
}

/** Maks. percobaan kirim sebelum entri ditandai `needs_review` (tinjauan manual). */
const MAX_ATTEMPTS = 5;
/** Guard anti-tumpang-tindih: cegah pushOutbox jalan paralel (push langsung vs interval). */
let pushing = false;

export async function pushOutbox(): Promise<void> {
  if (pushing) return;
  pushing = true;
  try {
    const pending = outboxDao.listAll().filter((e) => e.status === "pending");
    for (const entry of pending) {
      if (env.useMock) {
        // MOCK-ONLY: demo tanpa server — antrian dianggap diterima → synced,
        // lewat jalur data yang sama dengan mode BE. Saat env diisi, blok ini
        // otomatis tak pernah jalan. Bersih-bersih saat BE rilis: hapus BLOK IF
        // INI SAJA — file engine.ts tetap (mesin sync permanen).
        outboxDao.update({ ...entry, status: "synced", updatedAt: new Date().toISOString() });
        continue;
      }
      try {
        await dispatch(entry);
        outboxDao.update({ ...entry, status: "synced", updatedAt: new Date().toISOString() });
      } catch (err) {
        // Gagal → tetap `pending` agar dicoba ulang (interval/online-flip) s.d. MAX_ATTEMPTS,
        // lalu `needs_review` (tinjauan manual). (4xx vs jaringan dibedakan saat backend ada.)
        const attempts = entry.attempts + 1;
        outboxDao.update({
          ...entry,
          status: attempts < MAX_ATTEMPTS ? "pending" : "needs_review",
          attempts,
          lastError: err instanceof Error ? err.message : String(err),
          updatedAt: new Date().toISOString(),
        });
      }
    }
  } finally {
    pushing = false;
    // Sinkronkan state in-memory (badge/daftar di features/sync) dengan SQLite setelah push,
    // agar tidak basi (sumber kebenaran tunggal = outboxDao).
    useSyncStore.getState().hydrate(outboxDao.listAll());
  }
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

/** Setting bayar owner = snapshot penuh (bukan delta): metode bayar (semua manual). */
async function pullSettings(): Promise<void> {
  const { paymentMethods } = await settingsApi.pull();
  paymentSettingsDao.replaceAll(paymentMethods);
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

/**
 * Sync manual dari layar Sinkronisasi (kode permanen — dipakai juga di mode BE):
 * entri `needs_review` di-requeue → `pending` (reset attempts/error), lalu
 * push+pull penuh. Mirror store di-hydrate ulang setelahnya.
 */
export async function syncNow(): Promise<void> {
  const now = new Date().toISOString();
  for (const e of outboxDao.listAll()) {
    if (e.status === "needs_review") {
      outboxDao.update({
        ...e,
        status: "pending",
        attempts: 0,
        lastError: undefined,
        updatedAt: now,
      });
    }
  }
  await runSync();
  useSyncStore.getState().hydrate(outboxDao.listAll());
}
