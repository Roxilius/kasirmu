"use client";

import { Check, Clock, Loader2, X, Zap } from "lucide-react";
import { useState } from "react";
import { COLORS, BRAND, BRAND_LIGHT } from "@/shared/lib/theme";
import type { OwnerPackage } from "@/features/owner/outlet/types";
import type { SubscriptionPlan } from "../types";

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" });

/** Presentasi (branding) per paket — bukan data bisnis. Fallback netral untuk id tak dikenal. */
type PkgStyle = { color: string; bg: string; border: string };
const PKG_STYLE: Partial<Record<OwnerPackage, PkgStyle>> = {
  starter: { color: BRAND, bg: BRAND_LIGHT, border: COLORS.mint },
  pro: { color: COLORS.violet600, bg: COLORS.violet50, border: COLORS.violet300 },
};
const STYLE_FALLBACK: PkgStyle = {
  color: COLORS.gray700,
  bg: COLORS.gray50,
  border: COLORS.gray200,
};
const styleOf = (id: OwnerPackage): PkgStyle => PKG_STYLE[id] ?? STYLE_FALLBACK;

interface Props {
  plans: SubscriptionPlan[];
  activePackage: OwnerPackage;
  pendingDowngrade: OwnerPackage | null;
  renewDate: string | null;
  /** Buka modal pembayaran upgrade (UI custom, tanpa redirect Snap). */
  onUpgrade: (pkg: OwnerPackage) => void;
  onScheduleDowngrade: (pkg: OwnerPackage) => Promise<void>;
  onCancelDowngrade: () => Promise<void>;
}

export function SubscriptionTab({
  plans,
  activePackage,
  pendingDowngrade,
  renewDate,
  onUpgrade,
  onScheduleDowngrade,
  onCancelDowngrade,
}: Props) {
  const [confirm, setConfirm] = useState<OwnerPackage | null>(null);
  const [saving, setSaving] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [done, setDone] = useState(false);

  const currentPkg = plans.find((p) => p.id === activePackage);

  const targetPkg = confirm ? plans.find((p) => p.id === confirm) : null;
  const isUpgrade = confirm
    ? plans.findIndex((p) => p.id === confirm) > plans.findIndex((p) => p.id === activePackage)
    : false;

  async function handleConfirm() {
    if (!confirm) return;
    if (isUpgrade) {
      // Upgrade WAJIB bayar dulu → buka modal pembayaran custom (tanpa redirect Snap).
      const pkg = confirm;
      setConfirm(null);
      onUpgrade(pkg);
      return;
    }
    setSaving(true);
    try {
      // Downgrade = tanpa tagihan, dijadwalkan berlaku akhir periode.
      await onScheduleDowngrade(confirm);
      setConfirm(null);
      setDone(true);
      setTimeout(() => setDone(false), 2500);
    } finally {
      setSaving(false);
    }
  }

  const pendingPkg = pendingDowngrade ? plans.find((p) => p.id === pendingDowngrade) : null;

  if (plans.length === 0) {
    return (
      <div className="max-w-2xl border border-dashed border-gray-200 rounded-xl p-6 text-[13px] text-gray-400">
        Katalog paket belum tersedia. Coba muat ulang halaman.
      </div>
    );
  }

  const currentStyle = currentPkg ? styleOf(currentPkg.id) : STYLE_FALLBACK;

  return (
    <div className="max-w-2xl">
      {/* Current badge */}
      {currentPkg && (
        <div
          className="flex items-center gap-3 px-4 py-3 rounded-lg mb-6 border"
          style={{ background: currentStyle.bg, borderColor: currentStyle.border }}
        >
          <Zap size={15} style={{ color: currentStyle.color }} className="shrink-0" />
          <div className="flex-1">
            <p className="text-[13px] font-medium" style={{ color: currentStyle.color }}>
              Paket aktif Anda: <strong>{currentPkg.name}</strong>
              {currentPkg.price > 0 && (
                <span className="font-normal ml-1 text-[11px] opacity-70">
                  — Rp {currentPkg.price.toLocaleString("id-ID")}/bln
                </span>
              )}
            </p>
          </div>
          {done && (
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-green-100 text-green-700">
              Downgrade dijadwalkan!
            </span>
          )}
        </div>
      )}

      {/* Banner: downgrade dijadwalkan (tanpa tagihan, berlaku akhir periode) */}
      {pendingPkg && (
        <div className="flex items-start gap-3 px-4 py-3 rounded-lg mb-6 border bg-amber-50 border-amber-200">
          <Clock size={15} className="shrink-0 mt-0.5 text-amber-600" />
          <div className="flex-1">
            <p className="text-[13px] font-medium text-amber-800">
              Downgrade ke <strong>{pendingPkg.name}</strong> dijadwalkan
              {renewDate ? (
                <>
                  {" "}
                  berlaku <strong>{fmtDate(renewDate)}</strong>
                </>
              ) : null}
              .
            </p>
            <p className="text-[11px] text-amber-700 mt-0.5">
              Paket {currentPkg?.name} tetap aktif sampai akhir periode berjalan.
            </p>
          </div>
          <button
            type="button"
            disabled={cancelling}
            onClick={async () => {
              setCancelling(true);
              try {
                await onCancelDowngrade();
              } finally {
                setCancelling(false);
              }
            }}
            className="shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-md border border-amber-300 text-amber-800 hover:bg-amber-100 disabled:opacity-60 flex items-center gap-1"
          >
            <X size={11} /> Batalkan
          </button>
        </div>
      )}

      {/* Package cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {plans.map((pkg) => {
          const isActive = pkg.id === activePackage;
          const st = styleOf(pkg.id);
          return (
            <div
              key={pkg.id}
              className="border rounded-xl p-4 flex flex-col"
              style={{
                borderColor: isActive ? st.border : COLORS.gray200,
                background: isActive ? st.bg : "white",
                borderWidth: isActive ? 2 : 1,
              }}
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-[14px] font-semibold" style={{ color: st.color }}>
                  {pkg.name}
                </p>
                {isActive && (
                  <span
                    className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                    style={{ background: st.color, color: "white" }}
                  >
                    Aktif
                  </span>
                )}
              </div>

              <p className="text-[18px] font-bold text-gray-900 mb-0.5">
                {pkg.price === 0 ? "Gratis" : `Rp ${pkg.price.toLocaleString("id-ID")}`}
              </p>
              {pkg.price > 0 && <p className="text-[11px] text-gray-400 mb-3">/bulan</p>}
              {pkg.price === 0 && <div className="mb-3" />}

              <ul className="space-y-1.5 mb-4 flex-1">
                {pkg.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-[12px] text-gray-600">
                    <Check size={12} style={{ color: st.color }} className="shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>

              {isActive ? (
                <div
                  className="w-full py-2 text-[12px] font-medium rounded-lg text-center"
                  style={{ background: st.bg, color: st.color, border: `1px solid ${st.border}` }}
                >
                  Paket Saat Ini
                </div>
              ) : pkg.id === pendingDowngrade ? (
                <div className="w-full py-2 text-[12px] font-medium rounded-lg text-center bg-amber-50 text-amber-700 border border-amber-200">
                  Downgrade dijadwalkan
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!!pendingDowngrade}
                  onClick={() => setConfirm(pkg.id)}
                  className="w-full py-2 text-[12px] font-medium rounded-lg border transition hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{ background: st.color, color: "white", borderColor: st.color }}
                >
                  {plans.findIndex((p) => p.id === pkg.id) <
                  plans.findIndex((p) => p.id === activePackage)
                    ? `Downgrade ke ${pkg.name}`
                    : `Upgrade ke ${pkg.name}`}
                </button>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-[11px] text-gray-400 mt-4">
        Harga belum termasuk PPN. Pembayaran dilakukan secara bulanan. Untuk pertanyaan billing,
        hubungi support@kasirmu.id
      </p>

      {/* Confirm modal */}
      {confirm && targetPkg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm mx-4">
            <h3 className="text-[15px] font-semibold text-gray-900 mb-1">
              {isUpgrade ? "Konfirmasi Upgrade" : "Konfirmasi Downgrade"}
            </h3>
            <p className="text-[13px] text-gray-500 mb-4">
              {isUpgrade
                ? `Upgrade dari paket ${currentPkg?.name ?? "saat ini"} ke paket ${targetPkg.name} (Rp ${targetPkg.price.toLocaleString("id-ID")}/bln). Anda akan diarahkan ke pembayaran gateway; paket aktif setelah pembayaran berhasil.`
                : `Downgrade dari paket ${currentPkg?.name ?? "saat ini"} ke paket ${targetPkg.name} dijadwalkan berlaku di akhir periode berjalan${renewDate ? ` (${fmtDate(renewDate)})` : ""}. Tanpa tagihan; fitur ${currentPkg?.name ?? "saat ini"} tetap sampai saat itu.`}
            </p>

            {!isUpgrade && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-4">
                <p className="text-[12px] text-amber-700">
                  Perhatian: Jika outlet/kasir aktif melebihi batas paket baru, sebagian akan
                  dinonaktifkan otomatis.
                </p>
              </div>
            )}

            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setConfirm(null)}
                disabled={saving}
                className="px-4 py-2 text-[13px] border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={saving}
                className="px-4 py-2 text-[13px] font-medium rounded-lg text-white flex items-center gap-1.5"
                style={{ background: isUpgrade ? BRAND : COLORS.red500 }}
              >
                {saving && <Loader2 size={13} className="animate-spin" />}
                {isUpgrade ? "Lanjut ke Pembayaran" : "Ya, Jadwalkan Downgrade"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
