import {
  COLORS,
  BRAND,
  BRAND_DARK,
  BRAND_LIGHT,
  ERR,
  ERR_BG,
  INFO,
  INFO_BG,
  WARN,
  WARN_BG,
} from "@/shared/lib/theme";

export const PRIORITY_META = {
  high: { label: "Tinggi", bg: ERR_BG, color: ERR, dot: COLORS.roseBright },
  medium: { label: "Sedang", bg: WARN_BG, color: WARN, dot: COLORS.goldMid },
  low: { label: "Rendah", bg: BRAND_LIGHT, color: BRAND_DARK, dot: BRAND },
} as const;

export const ACTION_META = {
  failed_payment: {
    label: "Payment Gagal",
    bg: ERR_BG,
    color: ERR,
    actions: ["Retry Charge", "Kontak Owner", "Mark Cancelled"] as const,
  },
  manual_upgrade: {
    label: "Upgrade Manual",
    bg: INFO_BG,
    color: INFO,
    actions: ["Lihat Bukti", "Approve & Upgrade", "Reject"] as const,
  },
  refund_request: {
    label: "Refund Request",
    bg: WARN_BG,
    color: WARN,
    actions: ["Approve Refund", "Reject", "Investigasi"] as const,
  },
  downgrade_request: {
    label: "Downgrade Request",
    bg: COLORS.gray100,
    color: COLORS.gray600,
    actions: ["Approve Downgrade", "Reject", "Hubungi Owner"] as const,
  },
  dispute: {
    label: "Dispute",
    bg: ERR_BG,
    color: ERR,
    actions: ["Lihat Dispute", "Refund", "Defend Charge"] as const,
  },
} as const;
