"use client";

import { ArrowUpCircle, CalendarRange, Loader2, MinusCircle, TrendingUp } from "lucide-react";
import { useCallback, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { useUrlTab } from "@/shared/hooks/use-url-tab";
import { COLORS, BRAND_DARK, BRAND_LIGHT } from "@/shared/lib/theme";
import {
  createExpenseAction,
  createIncomeAction,
  deleteExpenseAction,
  deleteIncomeAction,
  updateExpenseAction,
  updateIncomeAction,
} from "../actions";
import type { KeuanganScreenView } from "../api/views";
import type { ExpenseFormValues, OtherIncomeFormValues } from "@/features/owner/keuangan/types";
import { TabExpense } from "./tab-expense";
import { TabIncome } from "./tab-income";
import { TabPL } from "./tab-pl";

const TABS = [
  { id: "expense", label: "Pengeluaran", icon: MinusCircle },
  { id: "income", label: "Pendapatan Lain", icon: ArrowUpCircle },
  { id: "pl", label: "Laba Rugi", icon: TrendingUp },
] as const;

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

type Tab = (typeof TABS)[number]["id"];
const TAB_IDS = TABS.map((t) => t.id);

export function KeuanganView({ initialData }: { initialData: KeuanganScreenView }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const { filter, data } = initialData;
  const [tab, setTab] = useUrlTab<Tab>(TAB_IDS, "expense");

  const now = new Date();
  const mode = filter.mode;
  const year = filter.year ?? now.getFullYear();
  const month = filter.month ?? now.getMonth() + 1;
  const dateFrom = filter.from ?? "";
  const dateTo = filter.to ?? "";

  const yearOptions = [year, ...Array.from({ length: 5 }, (_, i) => now.getFullYear() - i)]
    .filter((v, i, a) => a.indexOf(v) === i)
    .sort((a, b) => b - a);

  const setParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      // Baca URL live (termasuk ?tab= yang ditulis useUrlTab via replaceState) agar tab terjaga.
      const next = new URLSearchParams(window.location.search);
      for (const [k, v] of Object.entries(updates)) {
        if (v === undefined || v === "") next.delete(k);
        else next.set(k, v);
      }
      startTransition(() => {
        router.push(next.toString() ? `${pathname}?${next}` : pathname);
      });
    },
    [pathname, router],
  );

  const handlePrevMonth = () => {
    const m = month === 1 ? 12 : month - 1;
    const y = month === 1 ? year - 1 : year;
    setParams({ month: String(m), year: String(y) });
  };

  const refresh = () => router.refresh();
  const createExpense = async (v: ExpenseFormValues) => {
    await createExpenseAction(v);
    refresh();
  };
  const updateExpense = async (id: string, v: Partial<ExpenseFormValues>) => {
    await updateExpenseAction(id, v);
    refresh();
  };
  const deleteExpense = async (id: string) => {
    await deleteExpenseAction(id);
    refresh();
  };
  const createIncome = async (v: OtherIncomeFormValues) => {
    await createIncomeAction(v);
    refresh();
  };
  const updateIncome = async (id: string, v: Partial<OtherIncomeFormValues>) => {
    await updateIncomeAction(id, v);
    refresh();
  };
  const deleteIncome = async (id: string) => {
    await deleteIncomeAction(id);
    refresh();
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-start justify-between mb-5 flex-wrap gap-3">
        <div>
          <h1 className="text-[20px] font-semibold text-gray-900">Keuangan</h1>
          <p className="text-[13px] text-gray-500 mt-0.5">
            Catat pengeluaran, pendapatan lain, dan lihat laporan laba rugi otomatis
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Mode toggle */}
          <div className="flex border border-gray-200 rounded-lg overflow-hidden text-[12px] h-fit">
            {(["month", "range"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setParams({ mode: m === "month" ? undefined : "range" })}
                className="px-3 py-1.5 font-medium transition flex items-center gap-1"
                style={
                  mode === m
                    ? { background: COLORS.brand, color: "white" }
                    : { color: COLORS.gray500 }
                }
              >
                {m === "range" && <CalendarRange size={12} />}
                {m === "month" ? "Bulanan" : "Range"}
              </button>
            ))}
          </div>

          {mode === "month" ? (
            <>
              <SearchableSelect
                className="min-w-36"
                value={String(month)}
                onChange={(v) => setParams({ month: v })}
                options={MONTH_NAMES.map((name, i) => ({ value: String(i + 1), label: name }))}
              />
              <SearchableSelect
                className="min-w-24"
                value={String(year)}
                onChange={(v) => setParams({ year: v })}
                options={yearOptions.map((y) => ({ value: String(y), label: String(y) }))}
              />
              <button
                type="button"
                onClick={handlePrevMonth}
                className="px-3 py-1.5 text-[12px] font-medium border border-gray-200 rounded-md hover:bg-gray-50 text-gray-700"
              >
                Bulan Lalu
              </button>
            </>
          ) : (
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-gray-500">Dari</span>
              <input
                type="date"
                value={dateFrom}
                max={dateTo || undefined}
                onChange={(e) => setParams({ from: e.target.value || undefined })}
                className="px-2.5 py-1.5 text-[12px] border border-gray-200 rounded-md focus:outline-none bg-white text-gray-700"
              />
              <span className="text-[11px] text-gray-500">Sampai</span>
              <input
                type="date"
                value={dateTo}
                min={dateFrom || undefined}
                onChange={(e) => setParams({ to: e.target.value || undefined })}
                className="px-2.5 py-1.5 text-[12px] border border-gray-200 rounded-md focus:outline-none bg-white text-gray-700"
              />
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-1 mb-6 border-b border-gray-200 overflow-x-auto overflow-y-hidden">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className="flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium border-b-2 -mb-px transition whitespace-nowrap"
            style={
              tab === id
                ? {
                    borderColor: COLORS.brand,
                    color: BRAND_DARK,
                    background: BRAND_LIGHT,
                    borderRadius: "6px 6px 0 0",
                  }
                : { borderColor: "transparent", color: COLORS.gray500 }
            }
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {isPending ? (
        <div className="flex items-center justify-center py-24 gap-2 text-gray-400">
          <Loader2 size={16} className="animate-spin" />
          <span className="text-[13px]">Memuat data keuangan...</span>
        </div>
      ) : (
        <>
          {tab === "expense" && (
            <TabExpense
              data={data.expenses}
              onCreate={createExpense}
              onUpdate={updateExpense}
              onDelete={deleteExpense}
            />
          )}
          {tab === "income" && (
            <TabIncome
              data={data.incomes}
              onCreate={createIncome}
              onUpdate={updateIncome}
              onDelete={deleteIncome}
            />
          )}
          {tab === "pl" && <TabPL data={data.pl} />}
        </>
      )}
    </div>
  );
}
