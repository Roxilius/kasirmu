import { useEffect, useState } from "react";
import { env } from "@/src/config/env";
import { secureStorage, STORAGE_KEYS } from "@/src/services/storage";
import { settingsDao, SETTINGS_KEYS, shiftDao, outboxDao } from "@/src/db/dao";
import { useAuthStore } from "@/src/features/auth/store";
import { clearPersistedSession, installAuthHandlers } from "@/src/features/auth/session";
import type { AuthUser } from "@/src/features/auth/types";
import { useOutletStore } from "@/src/features/outlet/store";
import { useShiftStore } from "@/src/features/shift/store";
import { useSyncStore } from "@/src/features/sync/store";
import { loadPosDraft, enablePosDraftPersistence } from "@/src/features/pos/store";

/**
 * Restore sesi cold start (SDD §5 bootstrap, §6.3 AuthGate): pulihkan
 * auth + outlet aktif + shift + outbox dari SQLite agar kasir kembali ke posisi
 * sebelum force close. Online-first tetap dijaga — backend otoritatif di request
 * berikutnya (401 → /auth/refresh → retry → logout, §9.1, ditangani http client);
 * data lokal hanya fallback offline yang valid s/d TTL (§10.2).
 * Wajib dijalankan SETELAH migrasi DB.
 */
export async function restoreSession(): Promise<void> {
  // Handler 401→refresh→logout global (sekali per proses; idempoten).
  installAuthHandlers();

  const token = await secureStorage.get(STORAGE_KEYS.accessToken);

  // Sesi mock ("mock-access-…" dari auth.mock) tak berlaku di mode BE →
  // bersihkan agar app tidak boot "login" dengan bearer palsu; paksa login ulang.
  if (token && !env.useMock && token.startsWith("mock-")) {
    await clearPersistedSession();
    useAuthStore.getState().hydrate(null);
    return;
  }

  // "Ingat saya" tak aktif: sesi hanya berlaku selama app berjalan. Saat cold start
  // berikutnya, bersihkan token+cache lalu paksa login ulang.
  if (token && settingsDao.get(SETTINGS_KEYS.rememberMe) !== "1") {
    await clearPersistedSession();
    useAuthStore.getState().hydrate(null);
    return;
  }

  const profile = token ? settingsDao.getJSON<AuthUser>(SETTINGS_KEYS.session) : null;

  useAuthStore.getState().hydrate(profile);
  if (!profile) return;

  // Outlet aktif: id tersimpan diresolusi dari profil (sumber otoritatif).
  const outletId = settingsDao.get(SETTINGS_KEYS.activeOutletId);
  const outlet = profile.outlets.find((o) => o.id === outletId);
  if (outlet) useOutletStore.getState().select(outlet);

  // Shift aktif device.
  const shift = shiftDao.getActive();
  if (shift) useShiftStore.getState().restore(shift);

  // Outbox: muat antrian mutasi offline yang belum ter-sync.
  useSyncStore.getState().hydrate(outboxDao.listAll());

  // Draft POS (cart/held) — pulihkan lalu aktifkan auto-persist (tahan app-kill).
  loadPosDraft();
  enablePosDraftPersistence();
}

/**
 * Jalankan restore sekali setelah DB siap (`enabled` = migrasi sukses).
 * `true` saat selesai (lihat app/_layout).
 */
export function useRestoreSession(enabled: boolean) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    void restoreSession()
      .catch(() => useAuthStore.getState().hydrate(null))
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, [enabled]);
  return ready;
}
