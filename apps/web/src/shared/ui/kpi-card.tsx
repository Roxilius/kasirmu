import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { BRAND_DARK, BRAND_LIGHT, ERR, ERR_BG } from "@/shared/lib/theme";

export interface KPICardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string;
  change?: string;
  changePositive?: boolean;
  iconBg: string;
  iconColor: string;
}

export function KPICard({
  icon: Icon,
  label,
  value,
  sub,
  change,
  changePositive,
  iconBg,
  iconColor,
}: KPICardProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center"
          style={{ background: iconBg }}
        >
          <Icon size={17} style={{ color: iconColor }} />
        </div>
        {change && (
          <span
            className="inline-flex items-center gap-0.5 text-[11px] font-medium px-1.5 py-0.5 rounded"
            style={{
              background: changePositive ? BRAND_LIGHT : ERR_BG,
              color: changePositive ? BRAND_DARK : ERR,
            }}
          >
            {changePositive ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
            {change}
          </span>
        )}
      </div>
      <div className="text-[11px] text-gray-500 mb-0.5">{label}</div>
      <div className="text-[20px] font-medium text-gray-900 leading-tight">{value}</div>
      {sub && <div className="text-[11px] text-gray-400 mt-1">{sub}</div>}
    </div>
  );
}

export function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10.5px] text-gray-400 uppercase tracking-wider mb-0.5">{label}</div>
      <div className="text-[13px] text-gray-900">{value}</div>
    </div>
  );
}
