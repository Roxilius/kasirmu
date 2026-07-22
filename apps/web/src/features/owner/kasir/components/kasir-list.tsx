"use client";

import { Eye, EyeOff, MoreVertical, Plus, RefreshCw, Store, Users } from "lucide-react";
import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Pagination } from "@/shared/ui/pagination";
import { COLORS, BRAND, BRAND_LIGHT, ERR, ERR_BG } from "@/shared/lib/theme";
import { PASSWORD_MAX, validatePassword } from "@/shared/lib/password";
import { deleteKasirAction, updateKasirAction } from "@/features/owner/kasir/actions";
import type { Paket, Kasir, Outlet } from "@kasirmu/types";
import type { KasirStats } from "@/features/owner/kasir/types";
import type { PageResponse } from "@/shared/api/response";
import { KasirForm } from "./kasir-form";

const STATUS_META = {
  active: { label: "Aktif", bg: COLORS.brandLight, color: COLORS.brandDark, dot: COLORS.brand },
  inactive: { label: "Nonaktif", bg: COLORS.gray100, color: COLORS.gray600, dot: COLORS.gray400 },
};

function KasirCard({
  kasir,
  outletNames,
  onEdit,
  onDelete,
  onToggleStatus,
  onResetPassword,
}: {
  kasir: Kasir;
  outletNames: Record<string, string>;
  onEdit: (k: Kasir) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string, status: Kasir["status"]) => Promise<void>;
  onResetPassword: (id: string) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const meta = STATUS_META[kasir.status];

  return (
    <div
      className="border rounded-xl p-4 bg-white transition relative"
      style={{ borderColor: COLORS.gray200 }}
    >
      <div className="flex items-start gap-3">
        <div
          className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 text-[13px] font-medium"
          style={{ background: kasir.avatarBg, color: COLORS.gray700 }}
        >
          {kasir.avatar}
        </div>

        <div className="flex-1 min-w-0 pr-8">
          <p className="text-[14px] font-medium text-gray-900 leading-tight">{kasir.name}</p>
          <p className="text-[12px] text-gray-400 mt-0.5 truncate">{kasir.email}</p>
          <span
            className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full mt-1.5"
            style={{ background: meta.bg, color: meta.color }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: meta.dot }} />
            {meta.label}
          </span>
        </div>

        <div className="absolute top-3 right-3">
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="p-1.5 rounded-md hover:bg-gray-100 text-gray-400"
          >
            <MoreVertical size={15} />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-8 z-20 w-44 bg-white border border-gray-200 rounded-lg shadow-lg py-1 text-[13px]">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit(kasir);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-gray-50 text-gray-900"
                >
                  Edit Kasir
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onResetPassword(kasir.id);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-gray-50 text-gray-900"
                >
                  Reset Password
                </button>
                <div className="border-t border-gray-100 my-1" />
                <button
                  type="button"
                  onClick={async () => {
                    setMenuOpen(false);
                    await onToggleStatus(
                      kasir.id,
                      kasir.status === "active" ? "inactive" : "active",
                    );
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-gray-50"
                  style={{ color: kasir.status === "active" ? COLORS.goldFg3 : COLORS.brandDark }}
                >
                  {kasir.status === "active" ? "Nonaktifkan" : "Aktifkan"}
                </button>
                <div className="border-t border-gray-100 my-1" />
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete(kasir.id);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-gray-50 text-red-500"
                >
                  Hapus
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {kasir.outletIds.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {kasir.outletIds.map((oid) => (
            <span
              key={oid}
              className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md border"
              style={{ borderColor: COLORS.gray200, color: COLORS.gray500 }}
            >
              <Store size={9} />
              {outletNames[oid] ?? oid}
            </span>
          ))}
        </div>
      )}

      {kasir.phone && <p className="mt-2 text-[11px] text-gray-400">{kasir.phone}</p>}
    </div>
  );
}

export function KasirList({
  data,
  stats,
  outlets,
  activePaket,
}: {
  data: PageResponse<Kasir> | null;
  stats: KasirStats | null;
  outlets: Outlet[];
  activePaket: Paket | null;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [, startTransition] = useTransition();

  const kasirs = data?.content ?? [];
  const meta = data?.metadata;
  const total = stats?.total ?? 0;
  const activeCount = stats?.activeCount ?? 0;

  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Kasir | undefined>();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  // Target reset password (diisi manual oleh owner di modal).
  const [resetTarget, setResetTarget] = useState<{ id: string; name: string } | null>(null);

  const limit = activePaket?.maxKasir ?? -1; // -1 = tak terbatas
  const pkgLabel = activePaket?.name ?? "—";
  const hasCap = limit >= 0;
  const atLimit = hasCap && activeCount >= limit;
  const overLimit = hasCap && activeCount > limit;
  const pctUsed = hasCap ? Math.min((activeCount / limit) * 100, 100) : 0;

  const outletNames: Record<string, string> = {};
  for (const o of outlets) outletNames[o.id] = o.name;

  const goPage = (p1: number) => {
    const next = new URLSearchParams(params.toString());
    next.set("page", String(p1 - 1));
    startTransition(() => {
      router.push(`${pathname}?${next}`);
    });
  };

  const handleToggleStatus = async (id: string, status: Kasir["status"]) => {
    await updateKasirAction(id, { status });
    router.refresh();
  };

  const handleResetPassword = (id: string) => {
    const kasir = kasirs.find((k) => k.id === id);
    if (!kasir) return;
    setResetTarget({ id: kasir.id, name: kasir.name });
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    await deleteKasirAction(deleteId);
    setDeleteId(null);
    router.refresh();
  };

  const handleFormSuccess = () => {
    setFormOpen(false);
    router.refresh();
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-5">
        <div />
        <button
          type="button"
          onClick={() => {
            if (!atLimit) {
              setEditTarget(undefined);
              setFormOpen(true);
            }
          }}
          disabled={atLimit}
          title={atLimit ? `Kuota kasir paket ${pkgLabel} sudah penuh` : undefined}
          className="flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          style={{ background: BRAND }}
        >
          <Plus size={15} /> Tambah Kasir
        </button>
      </div>

      {/* Quota banner */}
      {hasCap && (
        <div
          className="flex items-center gap-4 px-4 py-3 rounded-lg mb-6 border"
          style={
            overLimit
              ? { background: ERR_BG, borderColor: COLORS.red300 }
              : atLimit
                ? { background: COLORS.goldBg2, borderColor: COLORS.goldSoft2 }
                : { background: BRAND_LIGHT, borderColor: COLORS.mint }
          }
        >
          <div className="flex-1 min-w-0">
            <p
              className="text-[12px] font-medium"
              style={{ color: overLimit ? ERR : atLimit ? COLORS.goldFg3 : COLORS.brandDark }}
            >
              {activeCount} dari {limit} kasir aktif &mdash; Paket {pkgLabel}
            </p>
            <div className="mt-1.5 h-1.5 rounded-full bg-white/60 overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${pctUsed}%`,
                  background: overLimit ? ERR : atLimit ? COLORS.amber500 : BRAND,
                }}
              />
            </div>
          </div>
          {atLimit && !overLimit && (
            <span className="text-[11px] font-medium shrink-0" style={{ color: COLORS.goldFg3 }}>
              Upgrade untuk kasir lebih banyak
            </span>
          )}
        </div>
      )}

      {/* Content */}
      {total === 0 ? (
        <div className="border-2 border-dashed border-gray-200 rounded-xl py-16 text-center">
          <Users size={32} className="mx-auto text-gray-300 mb-3" />
          <p className="text-[14px] font-medium text-gray-600">Belum ada kasir</p>
          <p className="text-[12px] text-gray-400 mt-1">
            Klik &ldquo;Tambah Kasir&rdquo; untuk memulai
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {kasirs.map((kasir) => (
              <KasirCard
                key={kasir.id}
                kasir={kasir}
                outletNames={outletNames}
                onEdit={(k) => {
                  setEditTarget(k);
                  setFormOpen(true);
                }}
                onDelete={(id) => setDeleteId(id)}
                onToggleStatus={handleToggleStatus}
                onResetPassword={handleResetPassword}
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

      {/* Form modal */}
      {formOpen && (
        <KasirForm
          initial={editTarget}
          outlets={outlets}
          onSuccess={handleFormSuccess}
          onCancel={() => setFormOpen(false)}
        />
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-5">
            <h3 className="text-[15px] font-medium text-gray-900 mb-2">Hapus Kasir?</h3>
            <p className="text-[13px] text-gray-500 mb-5">
              Akun kasir ini akan dihapus secara permanen.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={confirmDelete}
                className="px-4 py-2 text-[13px] font-medium text-white rounded-lg"
                style={{ background: ERR }}
              >
                Hapus
              </button>
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 text-[13px] text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset password (owner mengisi password baru secara manual) */}
      {resetTarget && (
        <ResetPasswordModal
          target={resetTarget}
          onClose={() => setResetTarget(null)}
          onSubmit={async (password) => {
            await updateKasirAction(resetTarget.id, { password });
            setResetTarget(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

/** Modal reset password kasir — owner mengetik password baru sendiri. */
function ResetPasswordModal({
  target,
  onClose,
  onSubmit,
}: {
  target: { id: string; name: string };
  onClose: () => void;
  onSubmit: (password: string) => Promise<void>;
}) {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    const invalid = validatePassword(password);
    if (invalid) {
      setError(invalid);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSubmit(password);
    } catch {
      setError("Gagal mereset password. Coba lagi.");
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-5">
        <div className="flex items-center gap-2 mb-3">
          <RefreshCw size={16} style={{ color: BRAND }} />
          <h3 className="text-[15px] font-medium text-gray-900">Reset Password</h3>
        </div>
        <p className="text-[13px] text-gray-500 mb-3">
          Masukkan password baru untuk <strong>{target.name}</strong>.
        </p>
        <div className="relative mb-1">
          <input
            type={show ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min. 8 karakter, ada huruf besar/kecil, angka, simbol"
            autoFocus
            autoComplete="new-password"
            maxLength={PASSWORD_MAX}
            className="w-full px-3 py-2 pr-10 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {show ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        </div>
        {error && (
          <p className="text-[11px] mb-2" style={{ color: ERR }}>
            {error}
          </p>
        )}
        <p className="text-[11px] text-gray-400 mb-4">
          Sampaikan password ini ke kasir secara aman.
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="px-4 py-2 text-[13px] font-medium text-white rounded-lg disabled:opacity-60"
            style={{ background: BRAND }}
          >
            {saving ? "Menyimpan..." : "Simpan Password"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-[13px] text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  );
}
