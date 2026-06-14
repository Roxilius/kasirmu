import { eq } from "drizzle-orm";
import { db } from "../client";
import { syncMeta } from "../schema";

function getCursor(collection: string): string | null {
  const row = db.select().from(syncMeta).where(eq(syncMeta.collection, collection)).get();
  return row?.cursor ?? null;
}

function setCursor(collection: string, cursor: string): void {
  const updatedAt = new Date().toISOString();
  db.insert(syncMeta)
    .values({ collection, cursor, updatedAt })
    .onConflictDoUpdate({ target: syncMeta.collection, set: { cursor, updatedAt } })
    .run();
}

export const syncMetaDao = { getCursor, setCursor };
