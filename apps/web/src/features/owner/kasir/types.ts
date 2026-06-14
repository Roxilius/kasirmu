import type { AccountStatus, KasirPermissions } from "@kasirmu/types";

export type KasirStatus = "active" | "break" | "closed";
export type KasirAccountStatus = AccountStatus;

export interface ActiveKasir {
  id: string;
  name: string;
  outlet: string;
  shiftStart: string; // e.g. "08:00"
  txnCount: number;
  omzet: number;
  status: KasirStatus;
  avatar: string;   // initials, e.g. "BS"
  avatarBg: string; // hex color
}

export interface KasirFormValues {
  name: string;
  email: string;
  phone: string;
  password: string;
  outletIds: string[];
  status: KasirAccountStatus;
  permissions: KasirPermissions;
}

// Limit kasir per paket = DATA dari paket aktif (BE/mock `MOCK_PAKETS.maxKasir`), bukan konstanta FE.

// ---- Shift ----

export interface KasirStats {
  total: number;
  activeCount: number;
}

export interface KasirOption {
  id: string;
  name: string;
}

export interface ShiftStats {
  activeCount: number;
  closedCount: number;
}
