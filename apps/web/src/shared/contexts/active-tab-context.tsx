"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

interface ActiveTabCtx {
  activeTab: string | null;
  setActiveTab: (tab: string | null) => void;
}

const ActiveTabContext = createContext<ActiveTabCtx | null>(null);

/**
 * Menyimpan id tab aktif halaman saat ini agar breadcrumb (di topbar) bisa
 * menampilkannya sebagai segmen terakhir — mis. "Admin › Dashboard SaaS › Overview".
 * Dibungkus di layout, mengelilingi topbar + konten halaman.
 */
export function ActiveTabProvider({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const value = useMemo(() => ({ activeTab, setActiveTab }), [activeTab]);
  return <ActiveTabContext.Provider value={value}>{children}</ActiveTabContext.Provider>;
}

/** Topbar: baca tab aktif untuk breadcrumb. Mengembalikan null bila tanpa provider. */
export function useActiveTab(): string | null {
  return useContext(ActiveTabContext)?.activeTab ?? null;
}

/**
 * Publikasikan tab aktif ke breadcrumb. No-op bila dipakai di luar provider.
 * Dibersihkan otomatis saat unmount (mis. pindah ke halaman tanpa tab).
 */
export function usePublishActiveTab(tab: string | null) {
  const setActiveTab = useContext(ActiveTabContext)?.setActiveTab;
  useEffect(() => {
    if (!setActiveTab) return;
    setActiveTab(tab);
    return () => setActiveTab(null);
  }, [tab, setActiveTab]);
}
