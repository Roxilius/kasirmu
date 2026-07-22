"use client";

import { ChevronRight, CreditCard, Users } from "lucide-react";
import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Pagination } from "@/shared/ui/pagination";
import type { DebtorStats } from "@/features/owner/debtor/types";
import type { DebtorSummary } from "@/features/owner/debtor/types";
import type { PageResponse } from "@/shared/api/response";
import { DebtorDetailModal } from "./debtor-detail-modal";

const IDR = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
});

function formatRelative(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Hari ini";
  if (days === 1) return "Kemarin";
  if (days < 7) return `${days} hari lalu`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks} minggu lalu`;
  return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

interface Props {
  data: PageResponse<DebtorSummary>;
  stats: DebtorStats;
  onPayment: (memberId: string, amount: number, note?: string) => Promise<void>;
}

export function DebtorList({ data, stats, onPayment }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [, startTransition] = useTransition();

  const debtors = data.content;
  const meta = data.metadata;

  const [selected, setSelected] = useState<DebtorSummary | null>(null);

  const goPage = (p1: number) => {
    const next = new URLSearchParams(params.toString());
    next.set("page", String(p1 - 1));
    startTransition(() => {
      router.push(`${pathname}?${next}`);
    });
  };

  async function handlePayment(memberId: string, amount: number, note?: string) {
    await onPayment(memberId, amount, note);
    setSelected(null);
  }

  return (
    <>
      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-xl px-5 py-4">
          <div className="flex items-center gap-2 text-gray-500 mb-1">
            <CreditCard size={14} />
            <span className="text-[11px] uppercase tracking-wide font-medium">Total Piutang</span>
          </div>
          <div className="text-[20px] font-bold text-orange-600">
            {IDR.format(stats.totalPiutang)}
          </div>
          <div className="text-[11px] text-gray-400 mt-0.5">dari {stats.count} debtor aktif</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl px-5 py-4">
          <div className="flex items-center gap-2 text-gray-500 mb-1">
            <Users size={14} />
            <span className="text-[11px] uppercase tracking-wide font-medium">Jumlah Debtor</span>
          </div>
          <div className="text-[20px] font-bold text-gray-900">{stats.count}</div>
          <div className="text-[11px] text-gray-400 mt-0.5">member dengan piutang aktif</div>
        </div>
      </div>

      {/* Table */}
      <div className="border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="bg-gray-50 text-gray-600 text-[11px] uppercase tracking-wide">
            <tr>
              <th className="text-left px-4 py-3">Member</th>
              <th className="text-left px-4 py-3">Tipe</th>
              <th className="text-right px-4 py-3">Total Piutang</th>
              <th className="text-right px-4 py-3">Terakhir Aktif</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {debtors.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-16 text-gray-400 text-[13px]">
                  Tidak ada piutang aktif saat ini.
                </td>
              </tr>
            )}
            {debtors.map((d) => (
              <tr
                key={d.memberId}
                className="hover:bg-gray-50 transition cursor-pointer"
                onClick={() => setSelected(d)}
              >
                <td className="px-4 py-3">
                  <div className="font-medium text-gray-900">{d.memberName}</div>
                  <div className="text-[11px] text-gray-400">{d.phone}</div>
                </td>
                <td className="px-4 py-3 text-gray-600">{d.memberTypeName}</td>
                <td className="px-4 py-3 text-right font-semibold text-orange-600">
                  {IDR.format(d.totalDebt)}
                </td>
                <td className="px-4 py-3 text-right text-gray-500 text-[12px]">
                  {formatRelative(d.lastActivityAt)}
                </td>
                <td className="px-4 py-3">
                  <ChevronRight size={14} className="text-gray-400 ml-auto" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination
          total={meta.totalElements}
          page={meta.page + 1}
          pageSize={meta.size}
          onChange={goPage}
        />
      </div>

      {selected && (
        <DebtorDetailModal
          debtor={selected}
          onPayment={handlePayment}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}
