import { useEffect } from "react";
import { outboxDao } from "@/src/db/dao";
import { subscribeNetwork } from "@/src/services/network";
import { useSyncStore } from "@/src/features/sync/store";
import { runSync } from "./engine";

/** Sinkronkan status online store dengan NetInfo (pemicu sync otomatis). */
export function useNetworkStatus() {
  const setOnline = useSyncStore((s) => s.setOnline);
  useEffect(() => subscribeNetwork(setOnline), [setOnline]);
}

/**
 * Pemicu sync: jalankan saat online (mount + saat status online → true), lalu
 * re-hydrate mirror outbox dari DB. NetInfo menyetir status via useNetworkStatus.
 */
export function useSyncEngine() {
  const online = useSyncStore((s) => s.online);
  const hydrate = useSyncStore((s) => s.hydrate);
  useEffect(() => {
    if (!online) return;
    let active = true;
    void runSync().finally(() => {
      if (active) hydrate(outboxDao.listAll());
    });
    return () => {
      active = false;
    };
  }, [online, hydrate]);
}
