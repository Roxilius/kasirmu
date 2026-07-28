/**
 * Daur hidup sesi perangkat (dipakai useLogin, layar yang menyediakan tombol
 * keluar, restore cold start, dan alur 401 → refresh → logout, SDD-MOBILE §9.1).
 * Token sensitif di secure-store; profil = cache sesi di SQLite (settings).
 *
 * Tinggal di `stores/` karena dipakai lintas fitur (outlet/shift/profile semua
 * punya tombol keluar) — menaruhnya di `features/auth` membuat fitur lain
 * mengimpor fitur (conventions §6).
 */
import { useCallback } from "react";
import { secureStorage, STORAGE_KEYS } from "@/src/services/storage";
import { settingsDao, SETTINGS_KEYS } from "@/src/db/dao";
import { setAuthCallbacks } from "@/src/services/http/client";
import { refreshHttp } from "@/src/services/http/refresh";
import { resetAllStores } from "./reset";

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

/** Aksi keluar untuk layar (bungkus tipis `logoutSession` dengan identitas stabil). */
export function useLogout() {
  return useCallback(() => logoutSession(), []);
}

/**
 * Daftarkan handler auth global ke HTTP client (dipanggil sekali saat bootstrap):
 * - tryRefresh: tukar refreshToken → token baru via POST /auth/refresh, simpan.
 * - onUnauthorized: refresh gagal/ditolak → logout penuh (AuthGate arahkan ke login).
 * Registrasi dari sini agar services/http tak perlu mengenal lapisan di atasnya.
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
