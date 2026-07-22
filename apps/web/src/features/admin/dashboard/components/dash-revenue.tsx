"use client";

import { Calendar, TrendingUp, Users } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { KPICard } from "@/shared/ui/kpi-card";
import { COLORS, BRAND, BRAND_LIGHT, INFO_BG, WARN_BG } from "@/shared/lib/theme";
import type { DashboardSummary } from "@kasirmu/types";

export function DashRevenue({ summary }: { summary: DashboardSummary }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 mb-5">
      <div className="lg:col-span-2 bg-white border border-gray-200 rounded-lg p-5">
        <div className="text-[14px] font-medium text-gray-900 mb-1">Revenue per Bulan</div>
        <div className="text-[11px] text-gray-500 mb-3">Pembayaran subscription yang masuk</div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={summary.mrrSeries} margin={{ top: 5, right: 5, bottom: 0, left: -10 }}>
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
              contentStyle={{ fontSize: 11, borderRadius: 6 }}
              formatter={(v) => [`Rp ${v} jt`, "Revenue"]}
            />
            <Bar dataKey="mrr" fill={BRAND} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="space-y-3">
        <KPICard
          icon={TrendingUp}
          label="ARR (Annual Run Rate)"
          value="Rp 554 jt"
          change="+125%"
          changePositive
          sub="YoY"
          iconBg={BRAND_LIGHT}
          iconColor={BRAND}
        />
        <KPICard
          icon={Users}
          label="ARPU"
          value="Rp 158 rb"
          change="+8%"
          changePositive
          sub="vs Q1"
          iconBg={INFO_BG}
          iconColor={COLORS.skyBright}
        />
        <KPICard
          icon={Calendar}
          label="LTV (12 mo)"
          value="Rp 1,9 jt"
          change="+12%"
          changePositive
          sub="est."
          iconBg={WARN_BG}
          iconColor={COLORS.goldMid}
        />
      </div>
    </div>
  );
}
