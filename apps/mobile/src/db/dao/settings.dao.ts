import { eq } from "drizzle-orm";
import { db } from "../client";
import { appSettings } from "../schema";

/** Kunci setting/cache sesi (non-sensitif). Token tetap di secure-store. */
export const SETTINGS_KEYS = {
  session: "session",
  activeOutletId: "activeOutletId",
  rememberedEmail: "rememberedEmail",
  /** "1" bila sesi boleh dipulihkan saat cold start ("Ingat saya"). */
  rememberMe: "rememberMe",
} as const;

function get(key: string): string | null {
  const row = db
    .select()
    .from(appSettings)
    .where(eq(appSettings.key, key))
    .get();
  return row?.value ?? null;
}

function set(key: string, value: string): void {
  db.insert(appSettings)
    .values({ key, value })
    .onConflictDoUpdate({ target: appSettings.key, set: { value } })
    .run();
}

function remove(key: string): void {
  db.delete(appSettings).where(eq(appSettings.key, key)).run();
}

function getJSON<T>(key: string): T | null {
  const raw = get(key);
  return raw ? (JSON.parse(raw) as T) : null;
}

function setJSON(key: string, value: unknown): void {
  set(key, JSON.stringify(value));
}

export const settingsDao = { get, set, remove, getJSON, setJSON };
