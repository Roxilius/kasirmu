import { eq } from "drizzle-orm";
import { db } from "../client";
import { cartDraft } from "../schema";

const ID = "active";

/** Draft POS persisten (single-row). `state` JSON dicast di lapisan fitur. */
function getState<T>(): T | null {
  const row = db.select().from(cartDraft).where(eq(cartDraft.id, ID)).get();
  return (row?.state as T | undefined) ?? null;
}

function saveState(state: unknown): void {
  db.insert(cartDraft)
    .values({ id: ID, state })
    .onConflictDoUpdate({ target: cartDraft.id, set: { state } })
    .run();
}

function clear(): void {
  db.delete(cartDraft).where(eq(cartDraft.id, ID)).run();
}

export const cartDao = { getState, saveState, clear };
