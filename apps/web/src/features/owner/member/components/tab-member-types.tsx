"use client";

import { CreditCard, Pencil, Plus, Trash2 } from "lucide-react";
import { COLORS } from "@/shared/lib/theme";
import { useState } from "react";
import type { MemberType } from "@kasirmu/types";
import type { MemberTypeFormValues } from "@/features/owner/member/types";
import { MemberTypeForm } from "./member-type-form";

interface Props {
  data: MemberType[];
  onCreate: (v: MemberTypeFormValues) => Promise<void>;
  onUpdate: (id: string, v: MemberTypeFormValues) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function TabMemberTypes({ data, onCreate, onUpdate, onDelete }: Props) {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<MemberType | null>(null);
  const [deleting, setDeleting] = useState<MemberType | null>(null);
  const [deleteErr, setDeleteErr] = useState<string | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  function openCreate() {
    setEditing(null);
    setShowModal(true);
  }
  function openEdit(t: MemberType) {
    setEditing(t);
    setShowModal(true);
  }

  async function handleSubmit(v: MemberTypeFormValues) {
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
      <div className="flex items-center justify-between mb-4">
        <p className="text-[13px] text-gray-500">
          Tipe member menentukan apakah pelanggan boleh berbelanja dengan kredit/utang.
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium text-white rounded-lg transition"
          style={{ background: COLORS.brand }}
        >
          <Plus size={14} />
          Tambah Tipe
        </button>
      </div>

      <div className="border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="bg-gray-50 text-gray-600 text-[11px] uppercase tracking-wide">
            <tr>
              <th className="text-left px-4 py-3">Nama Tipe</th>
              <th className="text-left px-4 py-3">Deskripsi</th>
              <th className="text-center px-4 py-3">Kredit</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.length === 0 && (
              <tr>
                <td colSpan={4} className="text-center py-12 text-gray-400 text-[13px]">
                  Belum ada tipe member. Klik &ldquo;Tambah Tipe&rdquo; untuk mulai.
                </td>
              </tr>
            )}
            {data.map((t) => (
              <tr key={t.id} className="hover:bg-gray-50 transition">
                <td className="px-4 py-3 font-medium text-gray-900">{t.name}</td>
                <td className="px-4 py-3 text-gray-500">{t.description ?? "-"}</td>
                <td className="px-4 py-3 text-center">
                  {t.canCredit ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-green-50 text-green-700">
                      <CreditCard size={11} />
                      Boleh
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-gray-100 text-gray-500">
                      Tunai saja
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(t)}
                      className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500 transition"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleting(t);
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
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-[15px] font-semibold text-gray-900 mb-4">
              {editing ? "Edit Tipe Member" : "Tambah Tipe Member"}
            </h2>
            <MemberTypeForm
              key={editing?.id ?? "new"}
              initial={editing}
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
            <h2 className="text-[15px] font-semibold text-gray-900 mb-2">Hapus Tipe Member?</h2>
            <p className="text-[13px] text-gray-600 mb-4">
              Tipe <strong>{deleting.name}</strong> akan dihapus. Tipe yang masih digunakan tidak
              dapat dihapus.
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
