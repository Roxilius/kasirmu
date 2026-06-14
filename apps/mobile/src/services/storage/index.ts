/**
 * Penyimpanan token sensitif → expo-secure-store (Keychain/Keystore), SDD §10.2.
 * Cache/antrian persisten (sesi, outlet, shift, outbox, settings) ada di SQLite
 * via `@/src/db` — bukan di sini.
 */
import * as SecureStore from "expo-secure-store";

export const secureStorage = {
  get: (key: string) => SecureStore.getItemAsync(key),
  set: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  remove: (key: string) => SecureStore.deleteItemAsync(key),
};

export const STORAGE_KEYS = {
  accessToken: "kasirmu.accessToken",
  refreshToken: "kasirmu.refreshToken",
} as const;
