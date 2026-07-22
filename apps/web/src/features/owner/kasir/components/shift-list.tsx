"use client";

import { AlertTriangle, Clock, History, X } from "lucide-react";
import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Pagination } from "@/shared/ui/pagination";
import { COLORS, BRAND, BRAND_LIGHT, ERR, ERR_BG, WARN_BG } from "@/shared/lib/theme";
import { forceCloseShiftAction } from "@/features/owner/kasir/actions";
import type { ShiftStats } from "@/features/owner/kasir/types";
import type { Shift } from "@kasirmu/types";
import type { PageResponse } from "@/shared/api/response";

function fmt(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function dur(openedAt: string, closedAt?: string) {
  const start = new Date(openedAt).getTime();
  const end = closedAt ? new Date(closedAt).getTime() : Date.now();
  const mins = Math.floor((end - start) / 60_000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h > 0 ? `${h}j ${m}m` : `${m}m`;
}

function formatRp(n: number) {
  return "Rp " + n.toLocaleString("id-ID");
}

function ShiftCard({
  shift,
  onForceClose,
  onDetail,
}: {
  shift: Shift;
  onForceClose: (id: string) => void;
  onDetail: (s: Shift) => void;
}) {
  const isActive = shift.status === "active";

  return (
    <div
      className="border rounded-xl p-4 bg-white cursor-pointer transition hover:border-gray-300"
      style={{ borderColor: isActive ? COLORS.mint : COLORS.gray200 }}
      onClick={() => onDetail(shift)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span
              className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full"
              style={
                isActive
                  ? { background: COLORS.brandLight, color: COLORS.brandDark }
                  : { background: COLORS.gray100, color: COLORS.gray600 }
              }
            >
              {isActive ? <Clock size={9} /> : <History size={9} />}
              {isActive ? "Aktif" : "Selesai"}
            </span>
            <span className="text-[10px] text-gray-400">{dur(shift.openedAt, shift.closedAt)}</span>
          </div>
          <p className="text-[14px] font-medium text-gray-900">{shift.kasirName}</p>
          <p className="text-[12px] text-gray-400">{shift.outletName}</p>
        </div>

        {isActive && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onForceClose(shift.id);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium rounded-lg border shrink-0"
            style={{ borderColor: COLORS.red300, color: ERR, background: ERR_BG }}
          >
            <X size={11} /> Force Close
          </button>
        )}
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div className="p-2 rounded-lg" style={{ background: COLORS.gray50 }}>
          <p className="text-[11px] text-gray-400">Transaksi</p>
          <p className="text-[15px] font-medium text-gray-900">{shift.txnCount}</p>
        </div>
        <div className="p-2 rounded-lg" style={{ background: COLORS.gray50 }}>
          <p className="text-[11px] text-gray-400">Omzet</p>
          <p className="text-[12px] font-medium text-gray-900">{formatRp(shift.totalOmzet)}</p>
        </div>
        <div className="p-2 rounded-lg" style={{ background: COLORS.gray50 }}>
          <p className="text-[11px] text-gray-400">Kas Awal</p>
          <p className="text-[12px] font-medium text-gray-900">{formatRp(shift.kasAwal)}</p>
        </div>
      </div>

      <p className="mt-2 text-[11px] text-gray-400">
        Dibuka: {fmt(shift.openedAt)}
        {shift.closedAt && <span> &mdash; Ditutup: {fmt(shift.closedAt)}</span>}
      </p>
    </div>
  );
}

function ShiftDetail({ shift, onClose }: { shift: Shift; onClose: () => void }) {
  const isActive = shift.status === "active";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[15px] font-medium text-gray-900">Detail Shift</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500"
          >
            <X size={15} />
          </button>
        </div>

        <div className="space-y-3 text-[13px]">
          <div className="flex justify-between">
            <span className="text-gray-500">Kasir</span>
            <span className="font-medium text-gray-900">{shift.kasirName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Outlet</span>
            <span className="font-medium text-gray-900 text-right max-w-[55%]">
              {shift.outletName}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Status</span>
            <span
              className="font-medium"
              style={{ color: isActive ? COLORS.brandDark : COLORS.gray600 }}
            >
              {isActive ? "Aktif" : "Selesai"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Dibuka</span>
            <span className="text-gray-900">{fmt(shift.openedAt)}</span>
          </div>
          {shift.closedAt && (
            <div className="flex justify-between">
              <span className="text-gray-500">Ditutup</span>
              <span className="text-gray-900">{fmt(shift.closedAt)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-gray-500">Durasi</span>
            <span className="text-gray-900">{dur(shift.openedAt, shift.closedAt)}</span>
          </div>

          <div className="border-t border-gray-100 pt-3 space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-500">Kas Awal</span>
              <span className="text-gray-900">{formatRp(shift.kasAwal)}</span>
            </div>
            {shift.kasAkhir !== undefined && (
              <div className="flex justify-between">
                <span className="text-gray-500">Kas Akhir</span>
                <span className="text-gray-900">{formatRp(shift.kasAkhir)}</span>
              </div>
            )}
            {shift.selisih !== undefined && (
              <div className="flex justify-between">
                <span className="text-gray-500">Selisih</span>
                <span
                  className="font-medium"
                  style={{ color: shift.selisih >= 0 ? COLORS.brandDark : ERR }}
                >
                  {shift.selisih >= 0 ? "+" : ""}
                  {formatRp(shift.selisih)}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-500">Transaksi</span>
              <span className="font-medium text-gray-900">{shift.txnCount} transaksi</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Total Omzet</span>
              <span className="font-medium" style={{ color: BRAND }}>
                {formatRp(shift.totalOmzet)}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full px-4 py-2 text-[13px] text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50"
        >
          Tutup
        </button>
      </div>
    </div>
  );
}

export function ShiftList({
  data,
  stats,
  stab,
}: {
  data: PageResponse<Shift> | null;
  stats: ShiftStats | null;
  stab: "active" | "history";
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [, startTransition] = useTransition();

  const shifts = data?.content ?? [];
  const meta = data?.metadata;
  const activeCount = stats?.activeCount ?? 0;
  const closedCount = stats?.closedCount ?? 0;

  const [detail, setDetail] = useState<Shift | null>(null);
  const [closing, setClosing] = useState<string | null>(null);

  const setTab = (t: "active" | "history") => {
    const next = new URLSearchParams();
    next.set("tab", "shift");
    if (t === "history") next.set("stab", "history");
    startTransition(() => {
      router.push(`${pathname}?${next}`);
    });
  };

  const goPage = (p1: number) => {
    const next = new URLSearchParams(params.toString());
    next.set("page", String(p1 - 1));
    startTransition(() => {
      router.push(`${pathname}?${next}`);
    });
  };

  const confirmForceClose = async () => {
    if (!closing) return;
    await forceCloseShiftAction(closing);
    setClosing(null);
    router.refresh();
  };

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-1 mb-5">
        {(["active", "history"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium rounded-lg transition"
            style={
              stab === t
                ? { background: BRAND_LIGHT, color: COLORS.brandDark }
                : { background: COLORS.gray100, color: COLORS.gray500 }
            }
          >
            {t === "active" ? <Clock size={13} /> : <History size={13} />}
            {t === "active" ? `Shift Aktif (${activeCount})` : `Riwayat (${closedCount})`}
          </button>
        ))}
      </div>

      {shifts.length === 0 ? (
        <div className="border-2 border-dashed border-gray-200 rounded-xl py-16 text-center">
          <History size={32} className="mx-auto text-gray-300 mb-3" />
          <p className="text-[14px] font-medium text-gray-600">
            {stab === "active" ? "Tidak ada shift aktif" : "Belum ada riwayat shift"}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {shifts.map((shift) => (
              <ShiftCard
                key={shift.id}
                shift={shift}
                onForceClose={(id) => setClosing(id)}
                onDetail={setDetail}
              />
            ))}
          </div>
          {meta && (
            <Pagination
              total={meta.totalElements}
              page={meta.page + 1}
              pageSize={meta.size}
              onChange={goPage}
            />
          )}
        </>
      )}

      {/* Detail modal */}
      {detail && <ShiftDetail shift={detail} onClose={() => setDetail(null)} />}

      {/* Force close confirm */}
      {closing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-5">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle size={16} style={{ color: COLORS.goldMid }} />
              <h3 className="text-[15px] font-medium text-gray-900">Force Close Shift?</h3>
            </div>
            <p className="text-[13px] text-gray-500 mb-1">
              Shift ini akan ditutup paksa. Kas akhir akan dihitung otomatis dari kas awal + omzet.
            </p>
            <p
              className="text-[12px] mb-5"
              style={{
                color: COLORS.goldFg3,
                background: WARN_BG,
                borderRadius: 6,
                padding: "6px 10px",
              }}
            >
              Gunakan hanya jika kasir lupa menutup shift sendiri.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={confirmForceClose}
                className="px-4 py-2 text-[13px] font-medium text-white rounded-lg"
                style={{ background: ERR }}
              >
                Force Close
              </button>
              <button
                type="button"
                onClick={() => setClosing(null)}
                className="px-4 py-2 text-[13px] text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
