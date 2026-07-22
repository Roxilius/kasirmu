import { eq } from "drizzle-orm";
import { uuid } from "@kasirmu/calc";
import { db } from "../client";
import { appSettings } from "../schema";

/** Kunci setting/cache sesi (non-sensitif). Token tetap di secure-store. */
export const SETTINGS_KEYS = {
  session: "session",
  activeOutletId: "activeOutletId",
  rememberedEmail: "rememberedEmail",
  /** "1" bila sesi boleh dipulihkan saat cold start ("Ingat saya"). */
  rememberMe: "rememberMe",
  /** Id instalasi device (stabil) — fingerprint untuk claim terminal. */
  deviceFingerprint: "deviceFingerprint",
  /** Kode terminal hasil claim (mis. "01"); segmen pembeda kode dokumen. */
  terminalId: "terminalId",
  /** "1" bila DB pernah di-seed data mock — dipakai bootstrap/reconcile utk wipe saat pindah mode BE. */
  mockSeeded: "mockSeeded",
} as const;

function get(key: string): string | null {
  const row = db.select().from(appSettings).where(eq(appSettings.key, key)).get();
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

/** Fingerprint device (id instalasi) — dibuat sekali lalu persisten; kunci idempotensi claim terminal. */
function getDeviceFingerprint(): string {
  const existing = get(SETTINGS_KEYS.deviceFingerprint);
  if (existing) return existing;
  const fp = uuid();
  set(SETTINGS_KEYS.deviceFingerprint, fp);
  return fp;
}

/** Kode terminal hasil claim (null bila belum ter-claim). TANPA default mock di sini (lihat @kasirmu/mock). */
function getTerminalId(): string | null {
  return get(SETTINGS_KEYS.terminalId);
}

function setTerminalId(code: string): void {
  set(SETTINGS_KEYS.terminalId, code);
}

export const settingsDao = {
  get,
  set,
  remove,
  getJSON,
  setJSON,
  getDeviceFingerprint,
  getTerminalId,
  setTerminalId,
};
