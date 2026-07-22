"use client";

import { Filter, KeyRound, Loader2, MoreVertical, Pencil, Power, Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState, useTransition } from "react";
import { BUSINESS_TYPE_LABELS } from "@kasirmu/constants";
import { PaketBadge, StatusBadge } from "@/features/admin/shared/components/badges";
import { Pagination } from "@/shared/ui/pagination";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { COLORS, BRAND_DARK, BRAND_LIGHT, ERR } from "@/shared/lib/theme";
import { fmtRp } from "@/shared/lib/format";
import type { PageResponse } from "@/shared/api/response";
import type { UsersListFilter } from "@/features/admin/users/api/views";
import type { Owner } from "@kasirmu/types";

interface UserListTableProps {
  owners: Owner[];
  meta: PageResponse<Owner>["metadata"];
  filter: UsersListFilter;
  onSuspend: (owner: Owner) => Promise<void> | void;
  onReactivate: (owner: Owner) => Promise<void> | void;
  onResetPassword: (owner: Owner) => void;
}

export function UserListTable({
  owners,
  meta,
  filter,
  onSuspend,
  onReactivate,
  onResetPassword,
}: UserListTableProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [search, setSearch] = useState(filter.q ?? "");
  const [openId, setOpenId] = useState<string | null>(null);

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
            placeholder="Cari nama, email, atau toko..."
            className="w-full pl-8 pr-3 py-1.5 text-[12px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
          />
        </div>
        <SearchableSelect
          className="flex-1 sm:flex-none sm:min-w-36"
          value={filter.paket ?? "all"}
          onChange={(v) => setParams({ paket: v })}
          options={[
            { value: "all", label: "Semua Paket" },
            { value: "Starter", label: "Starter" },
            { value: "Pro", label: "Pro" },
          ]}
        />
        <SearchableSelect
          className="flex-1 sm:flex-none sm:min-w-36"
          value={filter.status ?? "all"}
          onChange={(v) => setParams({ status: v })}
          options={[
            { value: "all", label: "Semua Status" },
            { value: "active", label: "Active" },
            { value: "trial", label: "Trial" },
            { value: "past_due", label: "Past Due" },
            { value: "suspended", label: "Suspended" },
          ]}
        />
        <button
          type="button"
          className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 text-[12px] border border-gray-200 rounded-md hover:bg-gray-50"
        >
          <Filter size={12} />
          Filter lanjut
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-205">
            <thead>
              <tr className="border-b border-gray-200" style={{ background: COLORS.gray25 }}>
                <th className="text-left text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                  Owner
                </th>
                <th className="text-left text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                  Bisnis
                </th>
                <th className="text-left text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                  Paket
                </th>
                <th className="text-left text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                  Status
                </th>
                <th className="text-right text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                  Toko
                </th>
                <th className="text-right text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                  MRR
                </th>
                <th className="text-left text-[11px] font-medium text-gray-500 px-4 py-2.5 uppercase tracking-wider">
                  Bergabung
                </th>
                <th />
              </tr>
            </thead>
            <tbody>
              {owners.map((o) => (
                <tr
                  key={o.id}
                  className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer last:border-b-0"
                >
                  <td className="px-4 py-3">
                    <Link href={`/admin/users/${o.id}`} className="flex items-center gap-2.5">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-medium shrink-0"
                        style={{ background: BRAND_LIGHT, color: BRAND_DARK }}
                      >
                        {o.avatar}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-gray-900 truncate">
                          {o.name}
                        </div>
                        <div className="text-[11px] text-gray-500 truncate">{o.email}</div>
                      </div>
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/users/${o.id}`} className="block">
                      <div className="text-[12.5px] text-gray-700">{o.business}</div>
                      <div className="text-[11px] text-gray-400">
                        {BUSINESS_TYPE_LABELS[o.biz_type]} · {o.city}
                      </div>
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <PaketBadge paket={o.paket} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="px-4 py-3 text-right text-[13px] text-gray-700 font-mono">
                    {o.tokos}
                  </td>
                  <td className="px-4 py-3 text-right text-[12.5px] text-gray-700 font-mono">
                    {o.mrr ? fmtRp(o.mrr) : "—"}
                  </td>
                  <td className="px-4 py-3 text-[12px] text-gray-500">{o.joined}</td>
                  <td className="px-4 py-3 text-right">
                    <RowActions
                      owner={o}
                      open={openId === o.id}
                      onToggle={() => setOpenId((cur) => (cur === o.id ? null : o.id))}
                      onClose={() => setOpenId(null)}
                      onSuspend={onSuspend}
                      onReactivate={onReactivate}
                      onResetPassword={onResetPassword}
                    />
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
        {!isPending && owners.length === 0 && (
          <div className="text-center py-12 text-[12px] text-gray-500">Tidak ada hasil.</div>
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

interface RowActionsProps {
  owner: Owner;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  onSuspend: (owner: Owner) => Promise<void> | void;
  onReactivate: (owner: Owner) => Promise<void> | void;
  onResetPassword: (owner: Owner) => void;
}

function RowActions({
  owner,
  open,
  onToggle,
  onClose,
  onSuspend,
  onReactivate,
  onResetPassword,
}: RowActionsProps) {
  const isSuspended = owner.status === "suspended";

  return (
    <div className="relative inline-block" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={onToggle}
        className="p-1 rounded hover:bg-gray-100"
        aria-label="Aksi owner"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <MoreVertical size={14} className="text-gray-400" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={onClose} aria-hidden />
          <div
            role="menu"
            className="absolute right-0 z-20 mt-1 w-44 bg-white border border-gray-200 rounded-lg shadow-lg py-1 text-left"
          >
            <Link
              href={`/admin/users/${owner.id}/edit`}
              onClick={onClose}
              className="flex items-center gap-2 px-3 py-2 text-[12.5px] text-gray-700 hover:bg-gray-50"
            >
              <Pencil size={13} className="text-gray-400" />
              Edit
            </Link>
            <button
              type="button"
              onClick={() => {
                onClose();
                onResetPassword(owner);
              }}
              className="flex items-center gap-2 w-full px-3 py-2 text-[12.5px] text-gray-700 hover:bg-gray-50"
            >
              <KeyRound size={13} className="text-gray-400" />
              Reset Password
            </button>
            <div className="my-1 border-t border-gray-100" />
            {isSuspended ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  void onReactivate(owner);
                }}
                className="flex items-center gap-2 w-full px-3 py-2 text-[12.5px] hover:bg-gray-50"
                style={{ color: BRAND_DARK }}
              >
                <Power size={13} />
                Aktifkan
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  void onSuspend(owner);
                }}
                className="flex items-center gap-2 w-full px-3 py-2 text-[12.5px] hover:bg-gray-50"
                style={{ color: ERR }}
              >
                <Power size={13} />
                Suspend
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
