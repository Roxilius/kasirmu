import { useEffect } from "react";
import { env } from "@/src/config/env";
import { outboxDao } from "@/src/db/dao";
import { subscribeNetwork } from "@/src/services/network";
import { useSyncStore } from "@/src/features/sync/store";
import { useOutletStore } from "@/src/features/outlet";
import { claimTerminal } from "@/src/features/terminal";
import { runSync, pushOutbox } from "./engine";

/**
 * Sinkronkan status online store dengan NetInfo (pemicu sync otomatis).
 * Mode mock: dilewati — online disetir toggle manual di layar Sinkronisasi
 * (uji offline); tanpa guard ini NetInfo menimpa toggle di tiap event jaringan.
 */
export function useNetworkStatus() {
  const setOnline = useSyncStore((s) => s.setOnline);
  useEffect(() => {
    if (env.useMock) return;
    return subscribeNetwork(setOnline);
  }, [setOnline]);
}

/**
 * Pemicu sync: jalankan saat online (mount + saat status online → true), lalu
 * re-hydrate mirror outbox dari DB. NetInfo menyetir status via useNetworkStatus.
 */
/**
 * Claim terminal device saat outlet aktif (orkestrasi lintas-domain → tinggal di src/sync,
 * bukan di feature). Mock: instan (code "01"). HTTP: panggil BE; gagal/offline → best-effort
 * (kode dipakai setelah ter-claim). Re-claim saat outlet/koneksi berubah.
 */
export function useTerminalClaim() {
  const outletId = useOutletStore((s) => s.activeOutlet?.id);
  const online = useSyncStore((s) => s.online);
  useEffect(() => {
    if (!outletId) return;
    void claimTerminal(outletId).catch(() => {
      // offline/gagal → biarkan; kode dipakai saat sudah ter-claim
    });
  }, [outletId, online]);
}

/** Interval retry berkala outbox saat online (push entri `pending` yang tertahan). */
const SYNC_INTERVAL_MS = 30_000;

export function useSyncEngine() {
  const online = useSyncStore((s) => s.online);
  const hydrate = useSyncStore((s) => s.hydrate);
  useEffect(() => {
    if (!online) return;
    let active = true;
    // Sync awal saat online (mount / online→true): push outbox + pull delta.
    void runSync().finally(() => {
      if (active) hydrate(outboxDao.listAll());
    });
    // Retry berkala: push ulang entri `pending` (gagal jaringan) sampai sukses / MAX_ATTEMPTS.
    const timer = setInterval(() => {
      void pushOutbox().finally(() => {
        if (active) hydrate(outboxDao.listAll());
      });
    }, SYNC_INTERVAL_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [online, hydrate]);
}
