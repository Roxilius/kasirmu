"use client";

import { Loader2, MoreVertical, Pause, RefreshCw, Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";
import { PaketBadge, StatusBadge } from "@/features/admin/shared/components/badges";
import { Pagination } from "@/shared/ui/pagination";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { COLORS, BRAND_DARK, BRAND_LIGHT, ERR } from "@/shared/lib/theme";
import { fmtRp } from "@/shared/lib/format";
import type { PageResponse } from "@/shared/api/response";
import type { SubscriptionsListFilter } from "@/features/admin/subscriptions/api/views";
import type { Subscription } from "@kasirmu/types";

interface SubscriptionListTableProps {
  subscriptions: Subscription[];
  meta: PageResponse<Subscription>["metadata"];
  filter: SubscriptionsListFilter;
}

export function SubscriptionListTable({ subscriptions, meta, filter }: SubscriptionListTableProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState(filter.q ?? "");

  /** Tulis filter ke URL → Server Component re-fetch. Reset page kecuali diatur. */
  const setParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const next = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === undefined || v === "" || v === "all") next.delete(k);
        else next.set(k, v);
      }
      if (!("page" in updates)) next.delete("page");
      startTransition(() => {
        router.push(next.toString() ? `${pathname}?${next}` : pathname);
      });
    },
    [params, pathname, router],
  );

  // Debounced search → URL
  useEffect(() => {
    const handle = setTimeout(() => {
      if ((filter.q ?? "") !== search) setParams({ q: search || undefined });
    }, 350);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-lg p-3 mb-3 flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-50">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari owner, sub ID, atau bisnis..."
            className="w-full pl-8 pr-3 py-1.5 text-[12px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
          />
        </div>
        <SearchableSelect
          className="min-w-36"
          value={filter.status ?? "all"}
          onChange={(v) => setParams({ status: v })}
          options={[
            { value: "all", label: "Semua Status" },
            { value: "active", label: "Active" },
            { value: "trial", label: "Trial" },
            { value: "past_due", label: "Past Due" },
            { value: "cancelled", label: "Cancelled" },
          ]}
        />
        <SearchableSelect
          className="min-w-36"
          value={filter.paket ?? "all"}
          onChange={(v) => setParams({ paket: v })}
          options={[
            { value: "all", label: "Semua Paket" },
            { value: "Starter", label: "Starter" },
            { value: "Pro", label: "Pro" },
          ]}
        />
        <SearchableSelect
          className="min-w-36"
          value={filter.cycle ?? "all"}
          onChange={(v) => setParams({ cycle: v })}
          options={[
            { value: "all", label: "Semua Cycle" },
            { value: "monthly", label: "Monthly" },
            { value: "yearly", label: "Yearly" },
            { value: "trial", label: "Trial" },
          ]}
        />
      </div>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-240">
            <thead>
              <tr className="border-b border-gray-200" style={{ background: COLORS.gray25 }}>
                <th className="text-left text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                  Sub ID
                </th>
                <th className="text-left text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                  Owner
                </th>
                <th className="text-left text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                  Paket
                </th>
                <th className="text-left text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                  Status
                </th>
                <th className="text-left text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                  Cycle
                </th>
                <th className="text-left text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                  Next Billing
                </th>
                <th className="text-right text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                  MRR
                </th>
                <th className="text-left text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                  Auto-Renew
                </th>
                <th />
              </tr>
            </thead>
            <tbody>
              {subscriptions.map((s) => (
                <tr
                  key={s.id}
                  className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer last:border-b-0"
                >
                  <td className="px-4 py-3 font-mono text-[11.5px] text-gray-600">
                    <Link href={`/admin/subscriptions/${s.id}`} className="block">
                      {s.subNo}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/subscriptions/${s.id}`}
                      className="flex items-center gap-2.5"
                    >
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-medium shrink-0"
                        style={{ background: BRAND_LIGHT, color: BRAND_DARK }}
                      >
                        {s.ownerAvatar}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-gray-900 truncate">
                          {s.ownerName}
                        </div>
                        <div className="text-[11px] text-gray-500 truncate">{s.business}</div>
                      </div>
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <PaketBadge paket={s.paket} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={s.status} />
                  </td>
                  <td className="px-4 py-3 text-[12px] text-gray-600 capitalize">
                    {s.cycle}
                    {s.yearlyDiscount && (
                      <span
                        className="ml-1 text-[10px] px-1.5 py-0.5 rounded font-medium"
                        style={{ background: BRAND_LIGHT, color: BRAND_DARK }}
                      >
                        -20%
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[12px] text-gray-700">
                    {s.nextBilling}
                    {s.status === "past_due" && (
                      <div className="text-[10px]" style={{ color: ERR }}>
                        Overdue 13 hari
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right text-[12.5px] text-gray-900 font-mono">
                    {s.mrr ? fmtRp(s.mrr) : "—"}
                  </td>
                  <td className="px-4 py-3">
                    {s.autoRenew ? (
                      <span
                        className="inline-flex items-center gap-1 text-[11px]"
                        style={{ color: BRAND_DARK }}
                      >
                        <RefreshCw size={10} />
                        On
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] text-gray-400">
                        <Pause size={10} />
                        Off
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={(e) => e.stopPropagation()}
                      className="p-1 rounded hover:bg-gray-100"
                    >
                      <MoreVertical size={14} className="text-gray-400" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {isPending && (
          <div className="flex items-center justify-center py-3 gap-2 text-[12px] text-gray-400 border-t border-gray-100">
            <Loader2 size={14} className="animate-spin" /> Memuat...
          </div>
        )}
        {!isPending && subscriptions.length === 0 && (
          <div className="text-center py-12 text-[12px] text-gray-500">
            Tidak ada subscription yang cocok.
          </div>
        )}
        <Pagination
          total={meta.totalElements}
          page={meta.page + 1}
          pageSize={meta.size}
          onChange={(p) => setParams({ page: String(p - 1) })}
        />
      </div>
    </>
  );
}
