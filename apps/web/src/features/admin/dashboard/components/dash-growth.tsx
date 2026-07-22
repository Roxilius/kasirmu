"use client";

import { Activity, Sparkles, TrendingUp, Users } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { KPICard } from "@/shared/ui/kpi-card";
import { COLORS, BRAND, BRAND_LIGHT, ERR_BG, INFO_BG, WARN_BG } from "@/shared/lib/theme";
import type { DashboardSummary } from "@kasirmu/types";

export function DashGrowth({ summary }: { summary: DashboardSummary }) {
  return (
    <div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <KPICard
          icon={Users}
          label="Signup Bulan Ini"
          value="28"
          change="+16%"
          changePositive
          sub="vs Apr"
          iconBg={BRAND_LIGHT}
          iconColor={BRAND}
        />
        <KPICard
          icon={Sparkles}
          label="Trial → Paid Conv."
          value="62%"
          change="+4%"
          changePositive
          sub="trial → starter/pro"
          iconBg={WARN_BG}
          iconColor={COLORS.goldMid}
        />
        <KPICard
          icon={Activity}
          label="Churn Bulan Ini"
          value="9"
          change="-3"
          changePositive
          sub="owner pindah/cancel"
          iconBg={ERR_BG}
          iconColor={COLORS.roseBright}
        />
        <KPICard
          icon={TrendingUp}
          label="Net Growth"
          value="+19"
          change="+22%"
          changePositive
          sub="net new"
          iconBg={INFO_BG}
          iconColor={COLORS.skyBright}
        />
      </div>
      <div className="bg-white border border-gray-200 rounded-lg p-5">
        <div className="text-[14px] font-medium text-gray-900 mb-1">Signup Baru per Bulan</div>
        <div className="text-[11px] text-gray-500 mb-3">Termasuk masa trial</div>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={summary.signupSeries} margin={{ top: 5, right: 5, bottom: 0, left: -10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={COLORS.gray100} vertical={false} />
            <XAxis
              dataKey="month"
              stroke={COLORS.gray400}
              fontSize={11}
              axisLine={false}
              tickLine={false}
            />
            <YAxis stroke={COLORS.gray400} fontSize={11} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 6 }} />
            <Bar dataKey="count" fill={COLORS.skyBright} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
