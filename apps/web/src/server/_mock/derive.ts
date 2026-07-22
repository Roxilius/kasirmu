import "server-only";
import { COLORS } from "@/shared/lib/theme";
/**
 * derive.ts
 * All owner reporting data is derived from the live in-memory stores.
 * Dates are computed from the real current date so the mock stays "fresh"
 * every day without any code changes.
 *
 * When integrating with a real backend, replace each derivation function
 * with a fetch to the corresponding backend API endpoint.
 */

import type {
  DailyOmzetPoint,
  OutletStatusItem,
  OwnerDashboardSummary,
  OwnerLiveActivity,
  OwnerSalesTrend,
  TopProduct,
  WeeklyOmzetPoint,
} from "@/features/owner/dashboard/types";
import type { ActiveKasir } from "@/features/owner/kasir/types";
import type { LiveTransaction } from "@/features/owner/transaksi/types";
import type { StockAlertItem } from "@/features/owner/stok/types";
import { getTransactions } from "@/features/owner/transaksi/api/service";
import { getKasirs } from "@/features/owner/kasir/api/kasir-service";
import { getShifts } from "@/features/owner/kasir/api/shift-service";
import { getOutlets } from "@/features/owner/outlet/api/service";
import { getStockEntries } from "@/features/owner/stok/api/service";
import { getProducts } from "@/features/owner/produk/api/service";
import {
  OMZET_HARIAN,
  OMZET_MINGGUAN,
  OMZET_BULANAN,
} from "@/features/owner/laporan/api/_mock/laporan";
import type { LaporanData, LaporanFilter } from "@/features/owner/laporan/types";

// ── Date helpers (always computed from the real current date) ────
function isoDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

function today() {
  return isoDate(new Date());
}
function yesterday() {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - 1);
  return isoDate(d);
}
function nDaysAgo(n: number) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return isoDate(d);
}

function dateOf(iso: string) {
  return iso.slice(0, 10);
}
function hourOf(iso: string) {
  return iso.slice(11, 13);
}

/**
 * Resolve a filter into an inclusive [start, end] date window (YYYY-MM-DD).
 * `days` is the trailing day count when in periodDays mode, or `null` when an
 * explicit from/to range is used — the daily series uses it to slice the mock
 * history by count rather than by literal calendar date.
 */
function resolveWindow(filter: LaporanFilter): { start: string; end: string; days: number | null } {
  if (filter.from || filter.to) {
    return {
      start: filter.from ?? "0000-01-01",
      end: filter.to ?? today(),
      days: null,
    };
  }
  const days = filter.periodDays && filter.periodDays > 0 ? filter.periodDays : 30;
  return { start: nDaysAgo(days - 1), end: today(), days };
}

const ID_DAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

// ── Dashboard Summary ────────────────────────────────────────────

export async function deriveDashboardSummary(): Promise<OwnerDashboardSummary> {
  const [allTxns, kasirs, shifts, outlets, stock] = await Promise.all([
    getTransactions(),
    getKasirs(),
    getShifts(),
    getOutlets(),
    getStockEntries(),
  ]);

  const T = today();
  const Y = yesterday();
  const completed = allTxns.filter((t) => t.status !== "cancelled");

  const todayTxns = completed.filter((t) => dateOf(t.createdAt) === T);
  const yesterdayTxns = completed.filter((t) => dateOf(t.createdAt) === Y);
  const omzetToday = todayTxns.reduce((s, t) => s + t.total, 0);
  const omzetYesterday = yesterdayTxns.reduce((s, t) => s + t.total, 0);

  // Hourly omzet — today's transactions binned by hour (07:00–18:00)
  const hourBins = new Map<string, number>();
  for (const t of todayTxns) {
    const h = `${hourOf(t.createdAt)}:00`;
    hourBins.set(h, (hourBins.get(h) ?? 0) + t.total);
  }
  const omzetHourly: DailyOmzetPoint[] = Array.from({ length: 12 }, (_, i) => {
    const hour = `${String(i + 7).padStart(2, "0")}:00`;
    return { hour, omzet: hourBins.get(hour) ?? 0 };
  });

  // Top products — last 7 days, aggregated by productId
  const sevenDaysAgo = nDaysAgo(7);
  const last7 = completed.filter((t) => dateOf(t.createdAt) >= sevenDaysAgo);

  const prodMap = new Map<
    string,
    { name: string; qty: number; revenue: number; prevRevenue: number }
  >();
  for (const txn of last7) {
    const isYest = dateOf(txn.createdAt) === Y;
    for (const item of txn.items) {
      const cur = prodMap.get(item.productId) ?? {
        name: item.productName,
        qty: 0,
        revenue: 0,
        prevRevenue: 0,
      };
      prodMap.set(item.productId, {
        name: item.productName,
        qty: cur.qty + (isYest ? 0 : item.qty),
        revenue: cur.revenue + (isYest ? 0 : item.subtotal),
        prevRevenue: cur.prevRevenue + (isYest ? item.subtotal : 0),
      });
    }
  }
  const topProducts: TopProduct[] = [...prodMap.values()]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5)
    .map((p, i) => ({
      rank: i + 1,
      name: p.name,
      qty: p.qty,
      revenue: p.revenue,
      change:
        p.prevRevenue > 0 ? Math.round(((p.revenue - p.prevRevenue) / p.prevRevenue) * 100) : 0,
    }));

  // Active kasirs — from today's active shifts
  const activeShifts = shifts.filter((s) => s.status === "active");
  const activeKasirs: ActiveKasir[] = activeShifts.map((shift) => {
    const kasir = kasirs.find((k) => k.id === shift.kasirId);
    const shiftTxns = todayTxns.filter((t) => t.kasirId === shift.kasirId);
    return {
      id: shift.kasirId,
      name: shift.kasirName,
      outlet: shift.outletName,
      shiftStart: new Date(shift.openedAt).toISOString().slice(11, 16),
      txnCount: shiftTxns.length,
      omzet: shiftTxns.reduce((s, t) => s + t.total, 0),
      status: "active" as const,
      avatar: kasir?.avatar ?? shift.kasirName.slice(0, 2).toUpperCase(),
      avatarBg: kasir?.avatarBg ?? COLORS.gray200,
    };
  });

  // Stock alerts
  const alertStock = stock.filter((s) => s.status !== "ok");
  const stockAlerts: StockAlertItem[] = alertStock.map((s) => ({
    id: `${s.productId}-${s.variantId}-${s.outletId}`,
    product: s.productName,
    variant: s.variantName,
    outlet: s.outletName,
    currentStock: s.stokSaat,
    minStock: s.stokMinimum,
    unit: s.unit,
    level: s.status === "empty" ? "critical" : "low",
  }));

  // Outlet status
  const outletItems: OutletStatusItem[] = outlets.map((o) => {
    const oTxns = todayTxns.filter((t) => t.outletId === o.id);
    const oActiveKasirs = activeShifts.filter((s) => s.outletId === o.id).length;
    return {
      id: o.id,
      name: o.name,
      status: o.status,
      activeKasirs: oActiveKasirs,
      todayTxn: oTxns.length,
      todayOmzet: oTxns.reduce((s, t) => s + t.total, 0),
      address: o.address,
    };
  });

  return {
    omzetToday,
    omzetYesterday,
    txnToday: todayTxns.length,
    txnYesterday: yesterdayTxns.length,
    activeKasirCount: activeShifts.length,
    totalKasirCount: kasirs.length,
    stockAlertCount: alertStock.length,
    topProducts,
    activeKasirs,
    stockAlerts,
    outlets: outletItems,
    omzetHourly,
  };
}

// ── Dashboard Sales Trend ────────────────────────────────────────

export async function deriveSalesTrend(): Promise<OwnerSalesTrend> {
  const allTxns = await getTransactions();
  const completed = allTxns.filter((t) => t.status !== "cancelled");
  const T = today();

  // Last 7 days grouped by day-of-week abbreviation
  const dayMap = new Map<string, { omzet: number; txn: number }>();
  for (let i = 6; i >= 0; i--) {
    const dateStr = nDaysAgo(i);
    const dt = new Date(`${dateStr}T00:00:00Z`);
    const dayName = ID_DAYS[dt.getUTCDay()];
    const dayTxns = completed.filter((t) => dateOf(t.createdAt) === dateStr);
    dayMap.set(dayName, {
      omzet: dayTxns.reduce((s, t) => s + t.total, 0),
      txn: dayTxns.length,
    });
  }
  const daily: WeeklyOmzetPoint[] = [...dayMap.entries()].map(([day, v]) => ({
    day,
    omzet: v.omzet,
    txn: v.txn,
  }));

  // Top products — last 7 days
  const sevenDaysAgo = nDaysAgo(7);
  const prodMap = new Map<string, { name: string; qty: number; revenue: number }>();
  for (const txn of completed.filter((t) => dateOf(t.createdAt) >= sevenDaysAgo)) {
    for (const item of txn.items) {
      const cur = prodMap.get(item.productId) ?? { name: item.productName, qty: 0, revenue: 0 };
      prodMap.set(item.productId, {
        name: item.productName,
        qty: cur.qty + item.qty,
        revenue: cur.revenue + item.subtotal,
      });
    }
  }
  const topProducts: TopProduct[] = [...prodMap.values()]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5)
    .map((p, i) => ({ rank: i + 1, name: p.name, qty: p.qty, revenue: p.revenue, change: 0 }));

  void T; // used via nDaysAgo which references today() internally
  return { daily, topProducts };
}

// ── Dashboard Live Activity ──────────────────────────────────────

export async function deriveLiveActivity(): Promise<OwnerLiveActivity> {
  const [allTxns, kasirs, shifts] = await Promise.all([
    getTransactions(),
    getKasirs(),
    getShifts(),
  ]);

  const T = today();
  const completed = allTxns.filter((t) => t.status !== "cancelled");
  const todayTxns = completed.filter((t) => dateOf(t.createdAt) === T);

  const recentTransactions: LiveTransaction[] = allTxns
    .filter((t) => t.status === "completed")
    .slice(0, 8)
    .map((t) => ({
      id: t.id,
      outlet: t.outletName.split(" - ")[1] ?? t.outletName,
      kasir: t.kasirName.split(" ")[0],
      itemCount: t.items.reduce((s, i) => s + i.qty, 0),
      total: t.total,
      method: t.method,
      time: new Date(t.createdAt).toISOString().slice(11, 16),
    }));

  const activeShifts = shifts.filter((s) => s.status === "active");
  const activeKasirs: ActiveKasir[] = activeShifts.map((shift) => {
    const kasir = kasirs.find((k) => k.id === shift.kasirId);
    const shiftTxns = todayTxns.filter((t) => t.kasirId === shift.kasirId);
    return {
      id: shift.kasirId,
      name: shift.kasirName,
      outlet: shift.outletName,
      shiftStart: new Date(shift.openedAt).toISOString().slice(11, 16),
      txnCount: shiftTxns.length,
      omzet: shiftTxns.reduce((s, t) => s + t.total, 0),
      status: "active" as const,
      avatar: kasir?.avatar ?? shift.kasirName.slice(0, 2).toUpperCase(),
      avatarBg: kasir?.avatarBg ?? COLORS.gray200,
    };
  });

  return { recentTransactions, activeKasirs };
}

// ── Laporan ──────────────────────────────────────────────────────

export async function deriveLaporan(filter: LaporanFilter = {}): Promise<LaporanData> {
  const [allTxns, kasirs, shifts, stock, products] = await Promise.all([
    getTransactions(),
    getKasirs(),
    getShifts(),
    getStockEntries(),
    getProducts(),
  ]);

  // Resolve the requested reporting window and scope every transaction-derived
  // aggregate to it. `omzetHarian`, `topProducts`, and `kasirPerformance` all
  // honour the period; `stockReport` is a point-in-time snapshot (not scoped)
  // and the weekly/monthly series are long-range trend context shown via the
  // view's own granularity toggle (not narrowed by the day filter).
  const { start, end, days } = resolveWindow(filter);
  const inWindow = (iso: string) => {
    const d = dateOf(iso);
    return d >= start && d <= end;
  };

  const completed = allTxns.filter((t) => t.status !== "cancelled");
  const completedInWindow = completed.filter((t) => inWindow(t.createdAt));

  // Build productId → { sku, category } lookup from live product store.
  // SKU kini di varian → pakai SKU varian pertama sebagai representatif (laporan grup per-produk).
  const productMeta = new Map(
    products.map((p) => [p.id, { sku: p.variants[0]?.sku ?? "N/A", category: p.categoryName }]),
  );

  // ── Daily: pick the slice of the mock history matching the period, then
  // overlay real per-date data for any dates inside it. For periodDays we take
  // the trailing `days` entries by count (the mock history is a fixed 30-day
  // series, decoupled from the literal calendar); for an explicit range we
  // filter the mock by date. ──
  const realByDate = new Map<string, { omzet: number; txn: number }>();
  for (const t of completedInWindow) {
    const d = dateOf(t.createdAt);
    const cur = realByDate.get(d);
    realByDate.set(d, { omzet: (cur?.omzet ?? 0) + t.total, txn: (cur?.txn ?? 0) + 1 });
  }
  const harianBase =
    days === null
      ? OMZET_HARIAN.filter((p) => p.date >= start && p.date <= end)
      : OMZET_HARIAN.slice(Math.max(0, OMZET_HARIAN.length - days));
  const omzetHarian = harianBase.map((point) => {
    const real = realByDate.get(point.date);
    return real ? { ...point, omzet: real.omzet, txn: real.txn } : point;
  });

  // ── Weekly: find which mock week label corresponds to the current week, override it ──
  const currentWeekMonday = (() => {
    const d = new Date();
    const dow = d.getUTCDay(); // 0=Sun
    const diff = dow === 0 ? -6 : 1 - dow;
    d.setUTCDate(d.getUTCDate() + diff);
    return isoDate(d);
  })();
  const currentWeekSunday = (() => {
    const d = new Date(currentWeekMonday);
    d.setUTCDate(d.getUTCDate() + 6);
    return isoDate(d);
  })();
  const currentWeekTxns = completed.filter(
    (t) => dateOf(t.createdAt) >= currentWeekMonday && dateOf(t.createdAt) <= currentWeekSunday,
  );
  // Override the last entry in the weekly mock (most recent week)
  const omzetMingguan = OMZET_MINGGUAN.map((point, idx, arr) =>
    idx === arr.length - 1
      ? {
          ...point,
          omzet: currentWeekTxns.reduce((s, t) => s + t.total, 0),
          txn: currentWeekTxns.length,
        }
      : point,
  );

  // ── Monthly: override the last entry with the current calendar month ──
  const currentMonthPrefix = today().slice(0, 7); // "YYYY-MM"
  const currentMonthTxns = completed.filter((t) =>
    dateOf(t.createdAt).startsWith(currentMonthPrefix),
  );
  const omzetBulanan = OMZET_BULANAN.map((point, idx, arr) =>
    idx === arr.length - 1
      ? {
          ...point,
          omzet: currentMonthTxns.reduce((s, t) => s + t.total, 0),
          txn: currentMonthTxns.length,
        }
      : point,
  );

  // ── Top products: aggregate by productId from completed transactions in window ──
  const prodMap = new Map<string, { name: string; qty: number; revenue: number }>();
  for (const txn of completedInWindow) {
    for (const item of txn.items) {
      const cur = prodMap.get(item.productId) ?? { name: item.productName, qty: 0, revenue: 0 };
      prodMap.set(item.productId, {
        name: item.productName,
        qty: cur.qty + item.qty,
        revenue: cur.revenue + item.subtotal,
      });
    }
  }
  const topProducts = [...prodMap.entries()]
    .sort((a, b) => b[1].revenue - a[1].revenue)
    .map(([productId, p], i) => {
      const meta = productMeta.get(productId) ?? { sku: "N/A", category: "Lainnya" };
      return {
        rank: i + 1,
        name: p.name,
        sku: meta.sku,
        category: meta.category,
        qtySold: p.qty,
        revenue: p.revenue,
        avgPrice: p.qty > 0 ? Math.round(p.revenue / p.qty) : 0,
      };
    });

  // ── Kasir performance ──
  type KasirAgg = {
    name: string;
    outletNames: Set<string>;
    txnCount: number;
    omzet: number;
    cancelCount: number;
    shiftIds: Set<string>;
  };
  const kasirMap = new Map<string, KasirAgg>();

  for (const txn of allTxns) {
    if (!inWindow(txn.createdAt)) continue;
    const isCancel = txn.status === "cancelled" || txn.status === "cancel_requested";
    const cur: KasirAgg = kasirMap.get(txn.kasirId) ?? {
      name: txn.kasirName,
      outletNames: new Set(),
      txnCount: 0,
      omzet: 0,
      cancelCount: 0,
      shiftIds: new Set(),
    };
    if (isCancel) {
      cur.cancelCount++;
    } else {
      cur.txnCount++;
      cur.omzet += txn.total;
      cur.outletNames.add(txn.outletName.split(" - ")[1] ?? txn.outletName);
      cur.shiftIds.add(txn.shiftId);
    }
    kasirMap.set(txn.kasirId, cur);
  }

  const kasirPerformance = [...kasirMap.entries()]
    .map(([kasirId, data]) => {
      const kasir = kasirs.find((k) => k.id === kasirId);
      const kasirShifts = shifts.filter((s) => s.kasirId === kasirId);
      return {
        kasirId,
        name: data.name,
        avatar: kasir?.avatar ?? data.name.slice(0, 2).toUpperCase(),
        avatarBg: kasir?.avatarBg ?? COLORS.gray200,
        outlet: [...data.outletNames].join(" & "),
        txnCount: data.txnCount,
        omzet: data.omzet,
        avgPerTxn: data.txnCount > 0 ? Math.round(data.omzet / data.txnCount) : 0,
        shiftCount: kasirShifts.length,
        cancelCount: data.cancelCount,
      };
    })
    .sort((a, b) => b.omzet - a.omzet);

  return {
    omzetHarian,
    omzetMingguan,
    omzetBulanan,
    topProducts,
    stockReport: stock,
    kasirPerformance,
  };
}
