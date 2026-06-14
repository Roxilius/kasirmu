"use client";

import { useCallback, useState } from "react";
import { useSearchParams } from "next/navigation";
import { usePublishActiveTab } from "@/shared/contexts/active-tab-context";

/**
 * Tab aktif yang tersinkron ke URL (`?tab=...`).
 *
 * Nilai awal dibaca dari URL sehingga deep-link / refresh mempertahankan tab.
 * Perpindahan tab ditulis ke URL via `history.replaceState` — URL jadi
 * shareable tanpa memicu refetch Server Component (murni toggle tampilan).
 *
 * @param options daftar id tab yang valid
 * @param defaultTab tab default (dihilangkan dari URL agar bersih)
 * @param key nama query param (default "tab")
 */
export function useUrlTab<T extends string>(
  options: readonly T[],
  defaultTab: T,
  key = "tab",
): [T, (tab: T) => void] {
  const params = useSearchParams();
  const fromUrl = params.get(key);
  const [tab, setTab] = useState<T>(
    fromUrl && (options as readonly string[]).includes(fromUrl) ? (fromUrl as T) : defaultTab,
  );

  const selectTab = useCallback(
    (next: T) => {
      setTab(next);
      if (typeof window === "undefined") return;
      const url = new URL(window.location.href);
      if (next === defaultTab) url.searchParams.delete(key);
      else url.searchParams.set(key, next);
      window.history.replaceState(null, "", url);
    },
    [defaultTab, key],
  );

  // Publikasikan ke breadcrumb (topbar) — instan, tanpa refetch.
  usePublishActiveTab(tab);

  return [tab, selectTab];
}
