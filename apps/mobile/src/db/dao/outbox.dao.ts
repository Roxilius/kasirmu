import { eq } from "drizzle-orm";
import type { OutboxEntry } from "@kasirmu/types";
import { db } from "../client";
import { outbox, type OutboxRow } from "../schema";

const toEntry = (r: OutboxRow): OutboxEntry => ({
  id: r.id,
  kind: r.kind,
  idempotencyKey: r.idempotencyKey,
  payload: r.payload,
  status: r.status,
  attempts: r.attempts,
  lastError: r.lastError ?? undefined,
  createdAt: r.createdAt,
  updatedAt: r.updatedAt,
});

const toRow = (e: OutboxEntry): OutboxRow => ({
  id: e.id,
  kind: e.kind,
  idempotencyKey: e.idempotencyKey,
  payload: e.payload,
  status: e.status,
  attempts: e.attempts,
  lastError: e.lastError ?? null,
  createdAt: e.createdAt,
  updatedAt: e.updatedAt,
});

/** Muat seluruh antrian (FIFO by createdAt) untuk hidrasi cold start. */
function listAll(): OutboxEntry[] {
  return db.select().from(outbox).all().map(toEntry);
}

function insert(entry: OutboxEntry): void {
  db.insert(outbox).values(toRow(entry)).run();
}

function update(entry: OutboxEntry): void {
  db.update(outbox).set(toRow(entry)).where(eq(outbox.id, entry.id)).run();
}

function removeSynced(): void {
  db.delete(outbox).where(eq(outbox.status, "synced")).run();
}

function clear(): void {
  db.delete(outbox).run();
}

export const outboxDao = { listAll, insert, update, removeSynced, clear };
