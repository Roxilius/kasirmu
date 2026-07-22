"use client";

import { Loader2 } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useTransition } from "react";
import { PendingActionCard } from "@/features/admin/shared/components/pending-action-card";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { COLORS, BRAND } from "@/shared/lib/theme";
import type { PendingAction, PendingActionType } from "@kasirmu/types";
import type { PendingQueueFilter } from "@/features/admin/subscriptions/api/views";

type FilterId = PendingActionType | "all";

const TYPES: { id: FilterId; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "failed_payment", label: "Payment Gagal" },
  { id: "manual_upgrade", label: "Upgrade Manual" },
  { id: "refund_request", label: "Refund" },
  { id: "downgrade_request", label: "Downgrade" },
  { id: "dispute", label: "Dispute" },
];

interface PendingQueueProps {
  actions: PendingAction[];
  counts: Record<string, number>;
  total: number;
  filter: PendingQueueFilter;
}

export function PendingQueue({ actions, counts, total, filter }: PendingQueueProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();

  /** Tulis filter ke URL → Server Component re-fetch (SSR). */
  const setParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const next = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === undefined || v === "" || v === "all") next.delete(k);
        else next.set(k, v);
      }
      startTransition(() => {
        router.push(next.toString() ? `${pathname}?${next}` : pathname);
      });
    },
    [params, pathname, router],
  );

  const activeType: FilterId = filter.type ?? "all";

  return (
    <div>
      <div className="flex items-center gap-1.5 mb-3 flex-wrap">
        {TYPES.map((t) => {
          const count = t.id === "all" ? total : (counts[t.id] ?? 0);
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setParams({ type: t.id })}
              className="px-3 py-1.5 rounded-md text-[12px] font-medium border transition"
              style={
                activeType === t.id
                  ? { background: BRAND, color: "white", borderColor: BRAND }
                  : { background: "white", color: COLORS.gray600, borderColor: COLORS.gray200 }
              }
            >
              {t.label} <span className="ml-1 text-[10px] opacity-75">{count}</span>
            </button>
          );
        })}
        <div className="flex-1" />
        <SearchableSelect
          className="min-w-44"
          value={filter.sort ?? "priority"}
          onChange={(v) => setParams({ sort: v === "priority" ? undefined : v })}
          options={[
            { value: "priority", label: "Urut: Priority" },
            { value: "age_oldest", label: "Urut: Age (terlama)" },
            { value: "age_newest", label: "Urut: Age (terbaru)" },
          ]}
        />
      </div>

      <div className="space-y-2">
        {isPending && (
          <div className="flex items-center justify-center py-3 gap-2 text-[12px] text-gray-400">
            <Loader2 size={14} className="animate-spin" /> Memuat...
          </div>
        )}
        {actions.map((p) => (
          <PendingActionCard key={p.id} action={p} />
        ))}
        {!isPending && actions.length === 0 && (
          <div className="bg-white border border-gray-200 rounded-lg p-8 text-center text-[12px] text-gray-500">
            Tidak ada aksi untuk filter ini.
          </div>
        )}
      </div>
    </div>
  );
}
