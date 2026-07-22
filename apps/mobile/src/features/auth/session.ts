/**
 * Util sesi persisten bersama (dipakai useLogin/useLogout, restore cold start,
 * dan alur 401 → refresh → logout, SDD-MOBILE §9.1). Token sensitif di
 * secure-store; profil = cache sesi di SQLite (settings).
 */
import { secureStorage, STORAGE_KEYS } from "@/src/services/storage";
import { settingsDao, SETTINGS_KEYS } from "@/src/db/dao";
import { resetAllStores } from "@/src/stores/reset";
import { setAuthCallbacks } from "@/src/services/http/client";
import { refreshHttp } from "./api/auth.http";

/** Simpan pasangan token sesi ke secure-store (login & hasil refresh). */
export async function saveTokens(accessToken: string, refreshToken: string): Promise<void> {
  await secureStorage.set(STORAGE_KEYS.accessToken, accessToken);
  await secureStorage.set(STORAGE_KEYS.refreshToken, refreshToken);
}

/** Hapus jejak sesi persisten (token secure-store + cache profil SQLite). */
export async function clearPersistedSession(): Promise<void> {
  await secureStorage.remove(STORAGE_KEYS.accessToken);
  await secureStorage.remove(STORAGE_KEYS.refreshToken);
  settingsDao.remove(SETTINGS_KEYS.session);
  settingsDao.remove(SETTINGS_KEYS.rememberMe);
}

/** Logout penuh: bersihkan sesi persisten + reset semua store. Idempoten. */
export async function logoutSession(): Promise<void> {
  await clearPersistedSession();
  resetAllStores();
}

/**
 * Daftarkan handler auth global ke HTTP client (dipanggil sekali saat bootstrap):
 * - tryRefresh: tukar refreshToken → token baru via POST /auth/refresh, simpan.
 * - onUnauthorized: refresh gagal/ditolak → logout penuh (AuthGate arahkan ke login).
 * Registrasi dari sisi feature agar services/http tak mengimpor features (arah dep).
 */
export function installAuthHandlers(): void {
  setAuthCallbacks({
    tryRefresh: async () => {
      const refreshToken = await secureStorage.get(STORAGE_KEYS.refreshToken);
      if (!refreshToken) return false;
      const res = await refreshHttp(refreshToken);
      await saveTokens(res.accessToken, res.refreshToken);
      return true;
    },
    onUnauthorized: () => {
      void logoutSession();
    },
  });
}
