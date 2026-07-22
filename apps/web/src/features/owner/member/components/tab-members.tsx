"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { COLORS } from "@/shared/lib/theme";
import { useCallback, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Pagination } from "@/shared/ui/pagination";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import type { MemberFilter } from "@/features/owner/member/api/views";
import type { Member, MemberType } from "@kasirmu/types";
import type { MemberFormValues } from "@/features/owner/member/types";
import type { PageResponse } from "@/shared/api/response";
import { MemberForm } from "./member-form";

const IDR = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  minimumFractionDigits: 0,
});

interface Props {
  data: PageResponse<Member> | null;
  memberTypes: MemberType[];
  filter: MemberFilter;
  onCreate: (v: MemberFormValues) => Promise<void>;
  onUpdate: (id: string, v: MemberFormValues) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function TabMembers({ data, memberTypes, filter, onCreate, onUpdate, onDelete }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [, startTransition] = useTransition();

  const members = data?.content ?? [];
  const meta = data?.metadata;
  const hasFilter = Boolean(filter.type || filter.status);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);
  const [deleting, setDeleting] = useState<Member | null>(null);
  const [deleteErr, setDeleteErr] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const setParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const next = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === undefined || v === "") next.delete(k);
        else next.set(k, v);
      }
      if (!("page" in updates)) next.delete("page");
      startTransition(() => {
        router.push(next.toString() ? `${pathname}?${next}` : pathname);
      });
    },
    [params, pathname, router],
  );

  function openCreate() {
    setEditing(null);
    setShowModal(true);
  }
  function openEdit(m: Member) {
    setEditing(m);
    setShowModal(true);
  }

  async function handleSubmit(v: MemberFormValues) {
    if (editing) await onUpdate(editing.id, v);
    else await onCreate(v);
  }

  async function handleDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    setDeleteErr(null);
    try {
      await onDelete(deleting.id);
      setDeleting(null);
    } catch (e) {
      setDeleteErr((e as Error).message);
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <>
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <SearchableSelect
          className="min-w-36"
          value={filter.type ?? "all"}
          onChange={(v) => setParams({ type: v === "all" ? undefined : v })}
          options={[
            { value: "all", label: "Semua Tipe" },
            ...memberTypes.map((t) => ({ value: t.id, label: t.name })),
          ]}
        />
        <SearchableSelect
          className="min-w-36"
          value={filter.status ?? "all"}
          onChange={(v) => setParams({ status: v === "all" ? undefined : v })}
          options={[
            { value: "all", label: "Semua Status" },
            { value: "active", label: "Aktif" },
            { value: "inactive", label: "Tidak Aktif" },
          ]}
        />
        <div className="flex-1" />
        <button
          type="button"
          onClick={openCreate}
          className="flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium text-white rounded-lg transition"
          style={{ background: COLORS.brand }}
        >
          <Plus size={14} />
          Tambah Member
        </button>
      </div>

      <div className="border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="bg-gray-50 text-gray-600 text-[11px] uppercase tracking-wide">
            <tr>
              <th className="text-left px-4 py-3">Nama</th>
              <th className="text-left px-4 py-3">Tipe</th>
              <th className="text-left px-4 py-3">Telepon</th>
              <th className="text-right px-4 py-3">Total Piutang</th>
              <th className="text-center px-4 py-3">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {members.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-12 text-gray-400 text-[13px]">
                  {hasFilter
                    ? "Tidak ada member yang sesuai filter."
                    : 'Belum ada member. Klik "Tambah Member" untuk mulai.'}
                </td>
              </tr>
            )}
            {members.map((m) => (
              <tr key={m.id} className="hover:bg-gray-50 transition">
                <td className="px-4 py-3">
                  <div className="font-medium text-gray-900">{m.name}</div>
                  {m.email && <div className="text-[11px] text-gray-400">{m.email}</div>}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="text-gray-700">{m.memberTypeName}</span>
                    {m.canCredit && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-50 text-blue-600">
                        kredit
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-600">{m.phone}</td>
                <td className="px-4 py-3 text-right">
                  {m.totalDebt > 0 ? (
                    <span className="font-medium text-orange-600">{IDR.format(m.totalDebt)}</span>
                  ) : (
                    <span className="text-gray-400">-</span>
                  )}
                </td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                      m.status === "active"
                        ? "bg-green-50 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {m.status === "active" ? "Aktif" : "Tidak Aktif"}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(m)}
                      className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500 transition"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleting(m);
                        setDeleteErr(null);
                      }}
                      className="p-1.5 rounded-md hover:bg-red-50 text-red-400 transition"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {meta && (
          <Pagination
            total={meta.totalElements}
            page={meta.page + 1}
            pageSize={meta.size}
            onChange={(p1) => setParams({ page: String(p1 - 1) })}
          />
        )}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">
            <h2 className="text-[15px] font-semibold text-gray-900 mb-4">
              {editing ? "Edit Member" : "Tambah Member"}
            </h2>
            <MemberForm
              key={editing?.id ?? "new"}
              initial={editing}
              memberTypes={memberTypes}
              onSubmit={handleSubmit}
              onClose={() => setShowModal(false)}
            />
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">
            <h2 className="text-[15px] font-semibold text-gray-900 mb-2">Hapus Member?</h2>
            <p className="text-[13px] text-gray-600 mb-4">
              Member <strong>{deleting.name}</strong> akan dihapus. Member yang masih memiliki
              piutang tidak dapat dihapus.
            </p>
            {deleteErr && <p className="text-[12px] text-red-500 mb-3">{deleteErr}</p>}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDeleting(null)}
                className="flex-1 px-4 py-2 text-[13px] border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleteBusy}
                className="flex-1 px-4 py-2 text-[13px] rounded-lg text-white font-medium bg-red-500 hover:bg-red-600 disabled:opacity-60"
              >
                {deleteBusy ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
