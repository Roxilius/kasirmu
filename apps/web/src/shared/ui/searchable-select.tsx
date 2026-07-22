"use client";

import { Check, ChevronDown, Search } from "lucide-react";
import { COLORS } from "@/shared/lib/theme";
import { useEffect, useRef, useState } from "react";

export interface SelectOption {
  value: string;
  label: string;
}

interface SearchableSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  /** Tampilkan kotak cari bila jumlah opsi melebihi ambang ini. Default 6. */
  searchThreshold?: number;
}

/**
 * Dropdown pengganti `<select>`. Otomatis menambahkan kotak pencarian
 * saat jumlah opsi melebihi `searchThreshold` (default 15).
 */
export function SearchableSelect({
  value,
  onChange,
  options,
  placeholder = "Pilih...",
  className = "",
  disabled = false,
  searchThreshold = 6,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const showSearch = options.length > searchThreshold;
  const selected = options.find((o) => o.value === value);

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  useEffect(() => {
    if (open && showSearch) inputRef.current?.focus();
  }, [open, showSearch]);

  const filtered =
    showSearch && query.trim()
      ? options.filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase()))
      : options;

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => (open ? close() : setOpen(true))}
        className={`flex items-center justify-between gap-2 bg-white border border-gray-300 rounded-md px-3 py-1.5 text-[12px] text-gray-700 text-left cursor-pointer hover:border-gray-400 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      >
        <span className={`truncate ${selected ? "" : "text-gray-400"}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown size={15} className="shrink-0 text-gray-500" />
      </button>

      {open && (
        <div className="absolute z-30 mt-1 left-0 w-max min-w-full max-w-[calc(100vw-2rem)] bg-white border border-gray-200 rounded-lg shadow-lg overflow-hidden">
          {showSearch && (
            <div className="p-2 border-b border-gray-100">
              <div className="relative">
                <Search
                  size={13}
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari..."
                  className="w-full pl-8 pr-2 py-1.5 text-[12px] border border-gray-200 rounded-md focus:outline-none focus:border-gray-400"
                />
              </div>
            </div>
          )}
          <div className="max-h-60 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <div className="px-3 py-2 text-[12px] text-gray-400">Tidak ada hasil</div>
            ) : (
              filtered.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  onClick={() => {
                    onChange(o.value);
                    close();
                  }}
                  className="w-full text-left px-3 py-2 text-[12px] text-gray-700 hover:bg-gray-100 flex items-center justify-between gap-2 whitespace-nowrap"
                  style={
                    o.value === value
                      ? { background: COLORS.brandBg, color: COLORS.brandDark }
                      : undefined
                  }
                >
                  <span className="truncate">{o.label}</span>
                  {o.value === value && (
                    <Check size={13} className="shrink-0" style={{ color: COLORS.brand }} />
                  )}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
