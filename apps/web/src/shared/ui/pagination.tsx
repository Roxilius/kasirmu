"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { COLORS, BRAND } from "@/shared/lib/theme";

interface PaginationProps {
  total: number;
  page: number; // 1-based
  pageSize: number;
  onChange: (page: number) => void;
}

function pageRange(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, "…", total];
  if (current >= total - 3) return [1, "…", total - 4, total - 3, total - 2, total - 1, total];
  return [1, "…", current - 1, current, current + 1, "…", total];
}

export function Pagination({ total, page, pageSize, onChange }: PaginationProps) {
  const totalPages = Math.ceil(total / pageSize);
  if (totalPages <= 1) return null;

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  const btnBase = "w-7 h-7 text-[12px] rounded font-medium transition";

  return (
    <div className="flex items-center justify-between px-4 py-2.5 border-t border-gray-100">
      <span className="text-[11px] text-gray-400">
        {from}–{to} dari {total}
      </span>
      <div className="flex items-center gap-0.5">
        <button
          type="button"
          onClick={() => onChange(page - 1)}
          disabled={page === 1}
          className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronLeft size={14} className="text-gray-600" />
        </button>

        {pageRange(page, totalPages).map((p, i) =>
          p === "…" ? (
            <span key={`e${i}`} className="w-7 text-center text-[12px] text-gray-400">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onChange(p as number)}
              className={btnBase}
              style={p === page ? { background: BRAND, color: "white" } : { color: COLORS.gray500 }}
            >
              {p}
            </button>
          ),
        )}

        <button
          type="button"
          onClick={() => onChange(page + 1)}
          disabled={page === totalPages}
          className="p-1.5 rounded hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronRight size={14} className="text-gray-600" />
        </button>
      </div>
    </div>
  );
}
