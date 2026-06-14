import type { KasirPermissions } from "@kasirmu/types";

/**
 * Permission key per-kasir (override flag) — lihat docs/20-role-kasir.md.
 * Owner mengaktifkan/menonaktifkan kemampuan ini per kasir.
 */
export const KASIR_PERMISSIONS = {
  canCancel: "canCancel",
  canDiscount: "canDiscount",
  canViewShiftReport: "canViewShiftReport",
  canViewCostPrice: "canViewCostPrice",
  canManageMembers: "canManageMembers",
} as const;

export type KasirPermissionKey =
  (typeof KASIR_PERMISSIONS)[keyof typeof KASIR_PERMISSIONS];

export const KASIR_PERMISSION_KEYS = Object.values(
  KASIR_PERMISSIONS,
) as KasirPermissionKey[];

/** Map flag permission seorang kasir (sumber tunggal: @kasirmu/types). */
export type { KasirPermissions };

export const DEFAULT_KASIR_PERMISSIONS: KasirPermissions = {
  canCancel: false,
  canDiscount: false,
  canViewShiftReport: false,
  canViewCostPrice: false,
  canManageMembers: false,
};
