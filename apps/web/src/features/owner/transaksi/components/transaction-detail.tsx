"use client";

import { X } from "lucide-react";
import { COLORS, BRAND } from "@/shared/lib/theme";
import type { Transaction } from "@kasirmu/types";

const METHOD_LABEL: Record<Transaction["method"], string> = {
  tunai: "Tunai",
  qris: "QRIS",
  transfer: "Transfer Bank",
};

const STATUS_META = {
  completed: { label: "Selesai", bg: COLORS.brandLight, color: COLORS.brandDark },
  cancel_requested: { label: "Pembatalan Diminta", bg: COLORS.goldBg, color: COLORS.goldFg2 },
  cancelled: { label: "Dibatalkan", bg: COLORS.red100, color: COLORS.roseDark },
};

function fmt(iso: string) {
  return new Date(iso).toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
function rp(n: number) {
  return "Rp " + n.toLocaleString("id-ID");
}

export function TransactionDetail({ trx, onClose }: { trx: Transaction; onClose: () => void }) {
  const meta = STATUS_META[trx.status];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-gray-100">
          <div>
            <p className="text-[11px] text-gray-400 font-mono">{trx.code}</p>
            <p className="text-[15px] font-medium text-gray-900 mt-0.5">Detail Transaksi</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-gray-100 text-gray-500 shrink-0"
          >
            <X size={15} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Info */}
          <div className="grid grid-cols-2 gap-2 text-[13px]">
            <div>
              <p className="text-gray-400 text-[11px]">Waktu</p>
              <p className="text-gray-800">{fmt(trx.createdAt)}</p>
            </div>
            <div>
              <p className="text-gray-400 text-[11px]">Status</p>
              <span
                className="inline-block text-[11px] font-medium px-2 py-0.5 rounded-full"
                style={{ background: meta.bg, color: meta.color }}
              >
                {meta.label}
              </span>
            </div>
            <div>
              <p className="text-gray-400 text-[11px]">Outlet</p>
              <p className="text-gray-800">{trx.outletName}</p>
            </div>
            <div>
              <p className="text-gray-400 text-[11px]">Kasir</p>
              <p className="text-gray-800">{trx.kasirName}</p>
            </div>
            <div>
              <p className="text-gray-400 text-[11px]">Metode Bayar</p>
              <p className="text-gray-800">{METHOD_LABEL[trx.method]}</p>
            </div>
            {trx.memberName && (
              <div>
                <p className="text-gray-400 text-[11px]">Member</p>
                <p className="text-gray-800">{trx.memberName}</p>
              </div>
            )}
          </div>

          {trx.cancelReason && (
            <div
              className="px-3 py-2 rounded-lg text-[12px]"
              style={{ background: COLORS.goldBg, color: COLORS.goldFg2 }}
            >
              <strong>Alasan pembatalan:</strong> {trx.cancelReason}
            </div>
          )}

          {/* Items */}
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-gray-400 mb-2">
              Item
            </p>
            <div className="border border-gray-100 rounded-lg overflow-hidden">
              <table className="w-full text-[12px]">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="text-left px-3 py-2 text-gray-500 font-medium">Produk</th>
                    <th className="text-right px-3 py-2 text-gray-500 font-medium">Qty</th>
                    <th className="text-right px-3 py-2 text-gray-500 font-medium">Harga</th>
                    <th className="text-right px-3 py-2 text-gray-500 font-medium">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {trx.items.map((item, i) => (
                    <tr key={i} className="border-t border-gray-100">
                      <td className="px-3 py-2 text-gray-800">
                        {item.productName}
                        {item.variantName ? (
                          <span className="text-gray-400"> · {item.variantName}</span>
                        ) : null}
                      </td>
                      <td className="px-3 py-2 text-right text-gray-600">
                        {item.qty} {item.unit}
                      </td>
                      <td className="px-3 py-2 text-right text-gray-600">{rp(item.hargaJual)}</td>
                      <td className="px-3 py-2 text-right text-gray-800">{rp(item.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals */}
          <div className="border-t border-gray-100 pt-3 space-y-1.5 text-[13px]">
            <div className="flex justify-between text-gray-500">
              <span>Subtotal</span>
              <span>{rp(trx.subtotal)}</span>
            </div>
            {trx.discount > 0 && (
              <div className="flex justify-between text-gray-500">
                <span>Diskon{trx.discountName ? ` (${trx.discountName})` : ""}</span>
                <span className="text-red-500">-{rp(trx.discount)}</span>
              </div>
            )}
            {trx.tax > 0 && (
              <div className="flex justify-between text-gray-500">
                <span>Pajak</span>
                <span>{rp(trx.tax)}</span>
              </div>
            )}
            <div className="flex justify-between font-medium text-[14px] pt-1 border-t border-gray-100">
              <span className="text-gray-900">Total</span>
              <span style={{ color: BRAND }}>{rp(trx.total)}</span>
            </div>
          </div>
        </div>

        <div className="px-5 pb-5">
          <button
            type="button"
            onClick={onClose}
            className="w-full px-4 py-2 text-[13px] text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
