"use client";

import {
  AlertTriangle,
  ArrowUpRight,
  BarChart2,
  CheckCircle2,
  ShoppingBag,
  Users,
  Wrench,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { KPICard } from "@/shared/ui/kpi-card";
import {
  BRAND,
  BRAND_DARK,
  BRAND_LIGHT,
  ERR,
  ERR_BG,
  INFO,
  INFO_BG,
  WARN,
  WARN_BG,
  COLORS,
} from "@/shared/lib/theme";
import { fmtRp } from "@/shared/lib/format";
import type { OutletStatus } from "@kasirmu/types";
import type { OwnerDashboardSummary } from "@/features/owner/dashboard/types";

function pctChange(today: number, yesterday: number): { label: string; positive: boolean } {
  if (yesterday === 0) return { label: "+100%", positive: true };
  const pct = ((today - yesterday) / yesterday) * 100;
  return {
    label: `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%`,
    positive: pct >= 0,
  };
}

const OUTLET_STATUS_META: Record<
  OutletStatus,
  { label: string; bg: string; color: string; icon: typeof CheckCircle2 }
> = {
  open: { label: "Buka", bg: BRAND_LIGHT, color: BRAND_DARK, icon: CheckCircle2 },
  closed: { label: "Tutup", bg: ERR_BG, color: ERR, icon: BarChart2 },
  maintenance: { label: "Maintenance", bg: WARN_BG, color: WARN, icon: Wrench },
  locked: { label: "Terkunci", bg: COLORS.gray100, color: COLORS.gray500, icon: Wrench },
};

export function OverviewKPI({ data }: { data: OwnerDashboardSummary }) {
  const omzetChange = pctChange(data.omzetToday, data.omzetYesterday);
  const txnChange = pctChange(data.txnToday, data.txnYesterday);

  return (
    <div>
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <KPICard
          icon={ShoppingBag}
          label="Omzet Hari Ini"
          value={fmtRp(data.omzetToday)}
          change={omzetChange.label}
          changePositive={omzetChange.positive}
          sub="vs kemarin"
          iconBg={BRAND_LIGHT}
          iconColor={BRAND}
        />
        <KPICard
          icon={BarChart2}
          label="Jumlah Transaksi"
          value={String(data.txnToday)}
          change={txnChange.label}
          changePositive={txnChange.positive}
          sub="vs kemarin"
          iconBg={INFO_BG}
          iconColor={INFO}
        />
        <KPICard
          icon={Users}
          label="Kasir Aktif"
          value={`${data.activeKasirCount} / ${data.totalKasirCount}`}
          sub="shift berjalan"
          iconBg={WARN_BG}
          iconColor={COLORS.goldMid}
        />
        <KPICard
          icon={AlertTriangle}
          label="Alert Stok"
          value={String(data.stockAlertCount)}
          sub="produk perlu restock"
          iconBg={ERR_BG}
          iconColor={ERR}
        />
      </div>

      {/* Hourly Chart + Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-5">
        {/* Hourly omzet area chart */}
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-lg p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <div className="text-[14px] font-medium text-gray-900">Omzet per Jam</div>
              <div className="text-[11px] text-gray-500">
                Total hari ini: {fmtRp(data.omzetToday)}
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={data.omzetHourly} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="omzet-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={BRAND} stopOpacity={0.25} />
                  <stop offset="100%" stopColor={BRAND} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.gray100} vertical={false} />
              <XAxis
                dataKey="hour"
                stroke={COLORS.gray400}
                fontSize={11}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                stroke={COLORS.gray400}
                fontSize={11}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}rb`}
                width={42}
              />
              <Tooltip
                contentStyle={{
                  fontSize: 11,
                  borderRadius: 6,
                  border: `1px solid ${COLORS.gray200}`,
                }}
                formatter={(v) => [fmtRp(Number(v)), "Omzet"]}
              />
              <Area
                type="monotone"
                dataKey="omzet"
                stroke={BRAND}
                strokeWidth={2}
                fill="url(#omzet-grad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Top Products */}
        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <div className="text-[14px] font-medium text-gray-900 mb-1">Top Produk</div>
          <div className="text-[11px] text-gray-500 mb-3">Berdasarkan revenue hari ini</div>
          <div className="space-y-2.5">
            {data.topProducts.map((p) => (
              <div key={p.rank} className="flex items-center gap-2.5">
                <span
                  className="w-5 h-5 rounded text-[10px] font-medium flex items-center justify-center shrink-0"
                  style={{
                    background: p.rank === 1 ? BRAND_LIGHT : COLORS.gray100,
                    color: p.rank === 1 ? BRAND_DARK : COLORS.gray500,
                  }}
                >
                  {p.rank}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-[12px] text-gray-800 truncate font-medium">{p.name}</div>
                  <div className="text-[11px] text-gray-400">
                    {p.qty} terjual · {fmtRp(p.revenue)}
                  </div>
                </div>
                <span
                  className="inline-flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded shrink-0"
                  style={{
                    background: p.change >= 0 ? BRAND_LIGHT : ERR_BG,
                    color: p.change >= 0 ? BRAND_DARK : ERR,
                  }}
                >
                  {p.change >= 0 ? <ArrowUpRight size={10} /> : null}
                  {p.change >= 0 ? `+${p.change}%` : `${p.change}%`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Outlet Status */}
      <div className="bg-white border border-gray-200 rounded-lg p-5 mb-3">
        <div className="text-[14px] font-medium text-gray-900 mb-1">Status Outlet</div>
        <div className="text-[11px] text-gray-500 mb-3">{data.outlets.length} outlet terdaftar</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {data.outlets.map((outlet) => {
            const meta = OUTLET_STATUS_META[outlet.status];
            const StatusIcon = meta.icon;
            return (
              <div key={outlet.id} className="border border-gray-100 rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-gray-900 truncate">
                      {outlet.name}
                    </div>
                    <div className="text-[11px] text-gray-400 truncate">{outlet.address}</div>
                  </div>
                  <span
                    className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full shrink-0 ml-2"
                    style={{ background: meta.bg, color: meta.color }}
                  >
                    <StatusIcon size={10} />
                    {meta.label}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100">
                  <div>
                    <div className="text-[10px] text-gray-400 mb-0.5">Kasir Aktif</div>
                    <div className="text-[13px] font-medium text-gray-900">
                      {outlet.activeKasirs}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-400 mb-0.5">Transaksi</div>
                    <div className="text-[13px] font-medium text-gray-900">{outlet.todayTxn}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-gray-400 mb-0.5">Omzet</div>
                    <div className="text-[13px] font-medium text-gray-900">
                      {fmtRp(outlet.todayOmzet)}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stock Alerts */}
      {data.stockAlerts.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={15} style={{ color: ERR }} />
            <div className="text-[14px] font-medium text-gray-900">Alert Stok Menipis</div>
          </div>
          <div className="space-y-2">
            {data.stockAlerts.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between py-2 px-3 rounded-lg"
                style={{ background: a.level === "critical" ? ERR_BG : WARN_BG }}
              >
                <div className="min-w-0">
                  <div className="text-[12px] font-medium text-gray-900">
                    {a.product}
                    {a.variant && a.variant.toLowerCase() !== "default" && (
                      <span className="text-gray-400 font-normal"> · {a.variant}</span>
                    )}
                  </div>
                  <div className="text-[11px] text-gray-500">{a.outlet}</div>
                </div>
                <div className="text-right shrink-0 ml-3">
                  <div
                    className="text-[12px] font-medium"
                    style={{ color: a.level === "critical" ? ERR : WARN }}
                  >
                    {a.currentStock} {a.unit}
                  </div>
                  <div className="text-[10px] text-gray-400">
                    min {a.minStock} {a.unit}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
