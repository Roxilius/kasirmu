"use client";

import { Building2, Clock, Lock, MoreVertical, Phone, Plus, Store, Unlock } from "lucide-react";
import Image from "next/image";
import { useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Pagination } from "@/shared/ui/pagination";
import { COLORS, BRAND, BRAND_LIGHT, ERR, ERR_BG, WARN_BG } from "@/shared/lib/theme";
import { deleteOutletAction, updateOutletAction } from "@/features/owner/outlet/actions";
import type { Paket, Outlet } from "@kasirmu/types";
import type { OutletStats } from "@/features/owner/outlet/types";
import type { PageResponse } from "@/shared/api/response";
import { OutletForm } from "./outlet-form";

const STATUS_META: Record<
  Outlet["status"],
  { label: string; bg: string; color: string; dot: string }
> = {
  open: { label: "Buka", bg: COLORS.brandLight, color: COLORS.brandDark, dot: COLORS.brand },
  closed: { label: "Tutup", bg: COLORS.gray100, color: COLORS.gray600, dot: COLORS.gray400 },
  maintenance: { label: "Maintenance", bg: WARN_BG, color: COLORS.goldFg2, dot: COLORS.goldMid },
  locked: { label: "Terkunci", bg: ERR_BG, color: COLORS.roseDark, dot: COLORS.roseAlt },
};

const ACTIVE_STATUSES: Outlet["status"][] = ["open", "closed", "maintenance"];

function OutletCard({
  outlet,
  onEdit,
  onDelete,
  onStatusChange,
}: {
  outlet: Outlet;
  onEdit: (o: Outlet) => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: Outlet["status"]) => Promise<void>;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const meta = STATUS_META[outlet.status];
  const isLocked = outlet.status === "locked";

  const handleAction = async (status: Outlet["status"]) => {
    setMenuOpen(false);
    await onStatusChange(outlet.id, status);
  };

  return (
    <div
      className="border rounded-xl p-4 bg-white transition relative"
      style={
        isLocked
          ? { borderColor: COLORS.red300, opacity: 0.8, background: COLORS.roseBg }
          : { borderColor: COLORS.gray200 }
      }
    >
      <div className="flex items-start gap-3">
        <div
          className="w-12 h-12 rounded-lg border overflow-hidden shrink-0 flex items-center justify-center"
          style={{
            borderColor: isLocked ? COLORS.red300 : COLORS.gray100,
            background: isLocked ? COLORS.red100 : COLORS.gray50,
          }}
        >
          {outlet.imageUrl ? (
            <Image
              src={outlet.imageUrl}
              alt={outlet.name}
              width={48}
              height={48}
              className="w-full h-full object-cover"
              style={isLocked ? { filter: "grayscale(0.5)" } : undefined}
              unoptimized
            />
          ) : isLocked ? (
            <Lock size={18} className="text-red-300" />
          ) : (
            <Store size={20} className="text-gray-400" />
          )}
        </div>

        <div className="flex-1 min-w-0 pr-8">
          <p
            className={`text-[14px] font-medium leading-tight ${isLocked ? "text-gray-500" : "text-gray-900"}`}
          >
            {outlet.name}
          </p>
          <span
            className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full mt-1"
            style={{ background: meta.bg, color: meta.color }}
          >
            {isLocked && <Lock size={9} />}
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
              <div className="absolute right-0 top-8 z-20 w-52 bg-white border border-gray-200 rounded-lg shadow-lg py-1 text-[13px]">
                {isLocked ? (
                  <>
                    <p className="px-3 py-2 text-[11px] text-gray-400">
                      Outlet ini sedang terkunci.
                    </p>
                    <div className="border-t border-gray-100" />
                    <button
                      type="button"
                      onClick={() => handleAction("closed")}
                      className="w-full text-left px-3 py-2 hover:bg-gray-50 flex items-center gap-2 font-medium"
                      style={{ color: BRAND }}
                    >
                      <Unlock size={13} /> Buka Kunci Outlet
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onEdit(outlet);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-gray-50"
                    >
                      Edit Outlet
                    </button>

                    <div className="border-t border-gray-100 my-1" />
                    <p className="px-3 py-1 text-[10px] text-gray-400 uppercase tracking-wider">
                      Ubah Status
                    </p>
                    {ACTIVE_STATUSES.filter((s) => s !== outlet.status).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => handleAction(s)}
                        className="w-full text-left px-3 py-2 hover:bg-gray-50 flex items-center gap-2"
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ background: STATUS_META[s].dot }}
                        />
                        {STATUS_META[s].label}
                      </button>
                    ))}

                    <div className="border-t border-gray-100 my-1" />
                    <button
                      type="button"
                      onClick={() => handleAction("locked")}
                      className="w-full text-left px-3 py-2 hover:bg-gray-50 flex items-center gap-2"
                      style={{ color: COLORS.goldFg3 }}
                    >
                      <Lock size={13} /> Kunci Outlet
                    </button>

                    <div className="border-t border-gray-100 my-1" />
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onDelete(outlet.id);
                      }}
                      className="w-full text-left px-3 py-2 hover:bg-gray-50 text-red-500"
                    >
                      Hapus Outlet
                    </button>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <div
        className="mt-3 space-y-1.5 text-[12px]"
        style={{ color: isLocked ? COLORS.gray400 : COLORS.gray600 }}
      >
        <div className="flex items-start gap-2">
          <Building2
            size={13}
            className="mt-0.5 shrink-0"
            style={{ color: isLocked ? COLORS.red300 : COLORS.gray400 }}
          />
          <span className="leading-tight">{outlet.address}</span>
        </div>
        {outlet.phone && (
          <div className="flex items-center gap-2">
            <Phone size={13} style={{ color: isLocked ? COLORS.red300 : COLORS.gray400 }} />
            <span>{outlet.phone}</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Clock size={13} style={{ color: isLocked ? COLORS.red300 : COLORS.gray400 }} />
          <span>
            {outlet.openTime} &ndash; {outlet.closeTime}
          </span>
        </div>
      </div>

      {isLocked && (
        <p
          className="mt-3 text-[11px] px-2 py-1.5 rounded-md"
          style={{ background: ERR_BG, color: COLORS.roseDark }}
        >
          Outlet ini dikunci karena melebihi kuota paket. Buka kunci dari menu di atas setelah
          mengunci outlet lain.
        </p>
      )}
    </div>
  );
}

export function OutletList({
  initialData,
}: {
  initialData: { outlets: PageResponse<Outlet>; stats: OutletStats; activePaket: Paket | null };
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [, startTransition] = useTransition();

  const outlets = initialData.outlets.content;
  const meta = initialData.outlets.metadata;
  const { total, activeCount, lockedCount } = initialData.stats;

  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Outlet | undefined>();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const limit = initialData.activePaket?.maxOutlet ?? -1; // -1 = tak terbatas
  const pkgLabel = initialData.activePaket?.name ?? "—";
  const hasCap = limit >= 0;
  const overLimit = hasCap && activeCount > limit;
  const atLimit = hasCap && activeCount >= limit;
  const toLock = overLimit ? activeCount - limit : 0;
  const pctUsed = hasCap ? Math.min((activeCount / limit) * 100, 100) : 0;

  const goPage = (p1: number) => {
    const next = new URLSearchParams(params.toString());
    next.set("page", String(p1 - 1));
    startTransition(() => {
      router.push(`${pathname}?${next}`);
    });
  };

  const openAdd = () => {
    if (atLimit) return;
    setEditTarget(undefined);
    setFormOpen(true);
  };

  const handleStatusChange = async (id: string, status: Outlet["status"]) => {
    await updateOutletAction(id, { status });
    router.refresh();
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    await deleteOutletAction(deleteId);
    setDeleteId(null);
    router.refresh();
  };

  const handleFormSuccess = () => {
    setFormOpen(false);
    router.refresh();
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <h1 className="text-[20px] font-semibold text-gray-900">Pengaturan Outlet</h1>
          <p className="text-[13px] text-gray-500 mt-0.5">Kelola outlet dan cabang bisnis Anda</p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          disabled={atLimit}
          title={atLimit ? `Kuota outlet paket ${pkgLabel} sudah penuh` : undefined}
          className="flex items-center gap-2 px-4 py-2 text-[13px] font-medium text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          style={{ background: BRAND }}
        >
          <Plus size={15} /> Tambah Outlet
        </button>
      </div>

      {/* Over-limit banner */}
      {overLimit && (
        <div
          className="flex items-start gap-3 px-4 py-3 rounded-lg mb-4 border"
          style={{ background: ERR_BG, borderColor: COLORS.red300 }}
        >
          <Lock size={16} className="shrink-0 mt-0.5" style={{ color: ERR }} />
          <div className="flex-1">
            <p className="text-[13px] font-medium" style={{ color: ERR }}>
              Kuota terlampaui setelah downgrade paket
            </p>
            <p className="text-[12px] mt-0.5" style={{ color: COLORS.roseDark }}>
              Paket <strong>{pkgLabel}</strong> hanya mengizinkan <strong>{limit}</strong> outlet
              aktif. Anda perlu mengunci <strong>{toLock}</strong> outlet lagi. Pilih outlet yang
              ingin dikunci melalui menu <MoreVertical size={12} className="inline" /> di setiap
              kartu.
            </p>
          </div>
        </div>
      )}

      {/* Quota banner (normal) */}
      {hasCap && !overLimit && (
        <div
          className="flex items-center gap-4 px-4 py-3 rounded-lg mb-6 border"
          style={
            atLimit
              ? { background: COLORS.goldBg2, borderColor: COLORS.goldSoft2 }
              : { background: BRAND_LIGHT, borderColor: COLORS.mint }
          }
        >
          <div className="flex-1 min-w-0">
            <p
              className="text-[12px] font-medium"
              style={{ color: atLimit ? COLORS.goldFg3 : COLORS.brandDark }}
            >
              {activeCount} dari {limit} outlet aktif &mdash; Paket {pkgLabel}
              {lockedCount > 0 && (
                <span className="ml-2 font-normal text-gray-500">
                  · {lockedCount} outlet terkunci
                </span>
              )}
            </p>
            <div className="mt-1.5 h-1.5 rounded-full bg-white/60 overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${pctUsed}%`, background: atLimit ? COLORS.amber500 : BRAND }}
              />
            </div>
          </div>
          {atLimit && (
            <span className="text-[11px] font-medium shrink-0" style={{ color: COLORS.goldFg3 }}>
              Upgrade untuk outlet lebih banyak
            </span>
          )}
        </div>
      )}

      {/* Content */}
      {total === 0 ? (
        <div className="border-2 border-dashed border-gray-200 rounded-xl py-16 text-center">
          <Store size={32} className="mx-auto text-gray-300 mb-3" />
          <p className="text-[14px] font-medium text-gray-600">Belum ada outlet</p>
          <p className="text-[12px] text-gray-400 mt-1">
            Klik &ldquo;Tambah Outlet&rdquo; untuk memulai
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {outlets.map((outlet) => (
              <OutletCard
                key={outlet.id}
                outlet={outlet}
                onEdit={(o) => {
                  setEditTarget(o);
                  setFormOpen(true);
                }}
                onDelete={(id) => setDeleteId(id)}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
          <Pagination
            total={meta.totalElements}
            page={meta.page + 1}
            pageSize={meta.size}
            onChange={goPage}
          />
        </>
      )}

      {/* Form modal */}
      {formOpen && (
        <OutletForm
          key={editTarget?.id ?? "new"}
          initial={editTarget}
          onSuccess={handleFormSuccess}
          onCancel={() => setFormOpen(false)}
        />
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-5">
            <h3 className="text-[15px] font-medium text-gray-900 mb-2">Hapus Outlet?</h3>
            <p className="text-[13px] text-gray-500 mb-5">
              Outlet ini akan dihapus secara permanen. Data tidak bisa dipulihkan.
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
    </div>
  );
}
