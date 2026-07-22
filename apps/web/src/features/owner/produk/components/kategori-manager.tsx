"use client";

import { Check, Edit2, Plus, Tag, Trash2, X } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { BRAND, BRAND_LIGHT, ERR } from "@/shared/lib/theme";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/features/owner/produk/actions";
import type { Category } from "@kasirmu/types";

export function KategoriManager({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const data = categories;
  const [newName, setNewName] = useState("");
  const [adding, setAdding] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const handleAdd = async () => {
    const name = newName.trim();
    if (!name) return;
    setAdding(true);
    await createCategoryAction(name);
    setNewName("");
    setAdding(false);
    router.refresh();
  };

  const handleUpdate = async (id: string) => {
    const name = editName.trim();
    if (!name) return;
    await updateCategoryAction(id, name);
    setEditId(null);
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    await deleteCategoryAction(id);
    setConfirmDelete(null);
    router.refresh();
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      {/* Add row */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          placeholder="Nama kategori baru..."
          className="flex-1 px-3 py-2 text-[13px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={adding || !newName.trim()}
          className="flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium text-white rounded-md disabled:opacity-50"
          style={{ background: BRAND }}
        >
          <Plus size={13} />
          Tambah
        </button>
      </div>

      {/* List */}
      {data.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Tag size={28} className="text-gray-300 mb-2" />
          <div className="text-[13px] text-gray-500">Belum ada kategori</div>
        </div>
      ) : (
        <div>
          {data.map((cat, i) => (
            <div
              key={cat.id}
              className={`flex items-center gap-3 px-4 py-3 ${i < data.length - 1 ? "border-b border-gray-50" : ""}`}
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: BRAND_LIGHT }}
              >
                <Tag size={14} style={{ color: BRAND }} />
              </div>

              {editId === cat.id ? (
                <div className="flex-1 flex items-center gap-2">
                  <input
                    autoFocus
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleUpdate(cat.id);
                      if (e.key === "Escape") setEditId(null);
                    }}
                    className="flex-1 px-2.5 py-1.5 text-[13px] border border-gray-300 rounded-md focus:outline-none focus:border-gray-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleUpdate(cat.id)}
                    className="p-1.5 rounded hover:bg-gray-100"
                    style={{ color: BRAND }}
                  >
                    <Check size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditId(null)}
                    className="p-1.5 rounded hover:bg-gray-100 text-gray-400"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-medium text-gray-900">{cat.name}</div>
                  <div className="text-[11px] text-gray-400">{cat.productCount} produk</div>
                </div>
              )}

              {editId !== cat.id && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditId(cat.id);
                      setEditName(cat.name);
                    }}
                    className="p-1.5 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600"
                  >
                    <Edit2 size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(cat.id)}
                    className="p-1.5 rounded hover:bg-red-50 text-gray-400 hover:text-red-500"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Delete confirm */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl p-6 w-80 shadow-xl">
            <div className="text-[15px] font-medium text-gray-900 mb-2">Hapus Kategori?</div>
            <p className="text-[13px] text-gray-500 mb-4">
              Produk yang menggunakan kategori ini tidak akan terhapus, tapi kategorinya jadi
              kosong.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleDelete(confirmDelete)}
                className="flex-1 py-2 text-[13px] font-medium text-white rounded-lg"
                style={{ background: ERR }}
              >
                Hapus
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="flex-1 py-2 text-[13px] border border-gray-200 rounded-lg hover:bg-gray-50"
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
