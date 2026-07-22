import { Crown, Rocket } from "lucide-react";
import { PRIORITY_META } from "@/features/admin/pending-actions/constants";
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
import type { PaketName, PriorityLevel } from "@kasirmu/types";

const STATUS_MAP = {
  active: { label: "Active", bg: BRAND_LIGHT, color: BRAND_DARK, dot: BRAND },
  trial: { label: "Trial", bg: WARN_BG, color: WARN, dot: COLORS.goldMid },
  suspended: { label: "Suspended", bg: COLORS.gray100, color: COLORS.gray600, dot: COLORS.gray400 },
  past_due: { label: "Past Due", bg: ERR_BG, color: ERR, dot: COLORS.roseBright },
  cancelled: { label: "Cancelled", bg: COLORS.gray100, color: COLORS.gray600, dot: COLORS.gray400 },
  expired: { label: "Expired", bg: COLORS.gray100, color: COLORS.gray500, dot: COLORS.gray400 },
  maintenance: { label: "Maintenance", bg: WARN_BG, color: WARN, dot: COLORS.goldMid },
} as const;

export type StatusKey = keyof typeof STATUS_MAP;

export function StatusBadge({ status }: { status: string }) {
  const s =
    (STATUS_MAP as Record<string, (typeof STATUS_MAP)[StatusKey]>)[status] ?? STATUS_MAP.active;
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium"
      style={{ background: s.bg, color: s.color }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.dot }} />
      {s.label}
    </span>
  );
}

const PAKET_MAP = {
  Starter: { bg: BRAND_LIGHT, color: BRAND_DARK, icon: Rocket },
  Pro: { bg: INFO_BG, color: INFO, icon: Crown },
  "Pro Yearly": { bg: INFO_BG, color: INFO, icon: Crown },
} as const;

export function PaketBadge({ paket }: { paket: PaketName }) {
  const s = PAKET_MAP[paket] ?? PAKET_MAP.Starter;
  const Icon = s.icon;
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium"
      style={{ background: s.bg, color: s.color }}
    >
      <Icon size={11} />
      {paket}
    </span>
  );
}

export function PriorityDot({ priority }: { priority: PriorityLevel }) {
  const p = PRIORITY_META[priority];
  return (
    <span
      className="inline-flex items-center gap-1 text-[10.5px] font-medium uppercase tracking-wider"
      style={{ color: p.color }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: p.dot }} />
      {p.label}
    </span>
  );
}
