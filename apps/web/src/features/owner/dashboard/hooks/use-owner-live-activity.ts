"use client";

import { useCallback, useEffect, useState } from "react";
import type { OwnerLiveActivity } from "@/features/owner/dashboard/types";
import { fetchLiveActivityAction } from "@/features/owner/dashboard/actions";

const POLL_INTERVAL_MS = 30_000;

export function useOwnerLiveActivity() {
  const [data, setData] = useState<OwnerLiveActivity | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const refresh = useCallback(() => {
    fetchLiveActivityAction()
      .then((d) => {
        setData(d);
        setLastUpdated(new Date());
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [refresh]);

  return { data, loading, lastUpdated, refresh };
}
