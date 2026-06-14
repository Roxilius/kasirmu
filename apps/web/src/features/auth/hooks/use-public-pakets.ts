"use client";

import { useEffect, useState } from "react";
import type { PublicPaket } from "@/features/auth/types";
import { fetchPublicPaketsAction } from "@/features/auth/actions";

export function usePublicPakets() {
  const [data, setData] = useState<PublicPaket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPublicPaketsAction()
      .then(setData)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return { data, loading, error };
}
