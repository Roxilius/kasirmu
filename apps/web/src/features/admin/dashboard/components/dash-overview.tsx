"use client";

import { useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Gift,
  Plus,
  Sparkles,
  TrendingUp,
  Users,
  XCircle,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { KPICard } from "@/shared/ui/kpi-card";
import { SearchableSelect } from "@/shared/ui/searchable-select";
import { COLORS, BRAND, BRAND_LIGHT, ERR_BG, INFO_BG, WARN_BG } from "@/shared/lib/theme";
import type { DashboardSummary } from "@kasirmu/types";

export function DashOverview({ summary }: { summary: DashboardSummary }) {
  const [mrrRange, setMrrRange] = useState("12");
  return (
    <div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <KPICard
          icon={TrendingUp}
          label="MRR (Monthly Recurring)"
          value={`Rp ${summary.mrr.toLocaleString("id-ID")} jt`}
          change="+10.5%"
          changePositive
          sub="vs bulan lalu"
          iconBg={BRAND_LIGHT}
          iconColor={BRAND}
        />
        <KPICard
          icon={Users}
          label="Owner Aktif"
          value={String(summary.ownersActive)}
          change="+28"
          changePositive
          sub="bulan ini"
          iconBg={INFO_BG}
          iconColor={COLORS.skyBright}
        />
        <KPICard
          icon={Sparkles}
          label="Trial Users"
          value={String(summary.trialUsers)}
          change="+12"
          changePositive
          sub="minggu ini"
          iconBg={WARN_BG}
          iconColor={COLORS.goldMid}
        />
        <KPICard
          icon={Activity}
          label="Churn Rate"
          value={`${summary.churnRate}%`}
          change="-0,4%"
          changePositive
          sub="vs bulan lalu"
          iconBg={ERR_BG}
          iconColor={COLORS.roseBright}
        />
      </div>

      <div className="bg-white border border-gray-200 rounded-lg p-5 mb-3">
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="text-[14px] font-medium text-gray-900">MRR Growth — 12 Bulan</div>
            <div className="text-[11px] text-gray-500">
              Total: Rp {summary.mrr.toLocaleString("id-ID")} jt · YoY +450%
            </div>
          </div>
          <SearchableSelect
            className="text-[11px]"
            value={mrrRange}
            onChange={setMrrRange}
            options={[
              { value: "12", label: "12 Bulan" },
              { value: "6", label: "6 Bulan" },
              { value: "3", label: "3 Bulan" },
            ]}
          />
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={summary.mrrSeries} margin={{ top: 5, right: 5, bottom: 0, left: -10 }}>
            <defs>
              <linearGradient id="mrr-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={BRAND} stopOpacity={0.25} />
                <stop offset="100%" stopColor={BRAND} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={COLORS.gray100} vertical={false} />
            <XAxis
              dataKey="month"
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
              tickFormatter={(v) => `${v}jt`}
            />
            <Tooltip
              contentStyle={{
                fontSize: 11,
                borderRadius: 6,
                border: `1px solid ${COLORS.gray200}`,
              }}
              formatter={(v) => [`Rp ${v} jt`, "MRR"]}
            />
            <Area
              type="monotone"
              dataKey="mrr"
              stroke={BRAND}
              strokeWidth={2}
              fill="url(#mrr-grad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-lg p-5">
          <div className="text-[14px] font-medium text-gray-900 mb-1">Distribusi Paket</div>
          <div className="text-[11px] text-gray-500 mb-3">{summary.ownersActive} Owner aktif</div>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={summary.paketDistribution}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={65}
                dataKey="value"
              >
                {summary.paketDistribution.map((p, i) => (
                  <Cell key={`cell-${i}`} fill={p.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 6 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {summary.paketDistribution.map((p) => (
              <div key={p.name} className="flex items-center justify-between text-[12px]">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-sm" style={{ background: p.color }} />
                  <span className="text-gray-700">{p.name}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="font-medium text-gray-900">{p.value}</span>
                  <span className="text-gray-400 text-[11px]">
                    ({Math.round((p.value / summary.ownersActive) * 100)}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 bg-white border border-gray-200 rounded-lg p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className="text-[14px] font-medium text-gray-900">Aktivitas Terbaru</div>
              <div className="text-[11px] text-gray-500">Update real-time dari platform</div>
            </div>
            <button type="button" className="text-[11px] font-medium" style={{ color: BRAND }}>
              Lihat semua
            </button>
          </div>
          <div className="space-y-2.5">
            {summary.recentActivity.map((a) => (
              <div key={a.id} className="flex items-start gap-3 py-1.5">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-medium shrink-0"
                  style={{ background: a.bg, color: a.text }}
                >
                  {a.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[12px] text-gray-700 leading-tight">
                    <span className="font-medium text-gray-900">{a.owner}</span> {a.action}{" "}
                    <span className="font-medium text-gray-900">{a.target}</span>
                  </div>
                  <div className="text-[11px] text-gray-400 mt-0.5">{a.time}</div>
                </div>
                {a.type === "fail" && (
                  <AlertCircle size={14} style={{ color: COLORS.roseBright }} />
                )}
                {a.type === "upgrade" && <ArrowUpRight size={14} style={{ color: BRAND }} />}
                {a.type === "payment" && <CheckCircle2 size={14} style={{ color: BRAND }} />}
                {a.type === "suspend" && <XCircle size={14} className="text-gray-400" />}
                {a.type === "trial" && <Gift size={14} style={{ color: COLORS.goldMid }} />}
                {a.type === "outlet" && <Plus size={14} style={{ color: BRAND }} />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
