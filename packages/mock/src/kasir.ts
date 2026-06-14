import type { Kasir } from "@kasirmu/types";
import {
  ID_KASIR_AHMAD,
  ID_KASIR_SITI,
  ID_KASIR_RIZKY,
  ID_KASIR_DEWI,
  ID_OUTLET_MENTENG,
  ID_OUTLET_TEBET,
} from "./ids/owner";
import {
  ID_ACC_KASIR_AHMAD,
  ID_ACC_KASIR_SITI,
  ID_ACC_KASIR_RIZKY,
  ID_ACC_KASIR_DEWI,
} from "./ids/admin";

/**
 * Entitas operasional kasir = "DB Owner" (`kasirs`), tertaut ke akun login terpusat via
 * `accountId → MOCK_USERS.id` (DB-SCHEMA §1.1). Kredensial (password) TIDAK di sini —
 * hanya di registry akun (`master.accounts` / MOCK_USERS).
 */
export type MockKasir = Kasir;

export const MOCK_KASIRS: MockKasir[] = [
  {
    id: ID_KASIR_AHMAD,
    accountId: ID_ACC_KASIR_AHMAD,
    name: "Ahmad Fauzi",
    email: "ahmad.fauzi@warungkopi.id",
    phone: "0812-3456-7890",
    outletIds: [ID_OUTLET_MENTENG, ID_OUTLET_TEBET],
    status: "active",
    permissions: {
      canCancel: true,
      canDiscount: true,
      canViewShiftReport: true,
      canViewCostPrice: false,
      canManageMembers: false,
    },
    avatar: "AF",
    avatarBg: "#D1FAE5",
    createdAt: "2026-02-01T08:00:00Z",
    updatedAt: "2026-05-10T09:00:00Z",
  },
  {
    id: ID_KASIR_SITI,
    accountId: ID_ACC_KASIR_SITI,
    name: "Siti Rahayu",
    email: "siti.rahayu@warungkopi.id",
    phone: "0856-7890-1234",
    outletIds: [ID_OUTLET_MENTENG],
    status: "active",
    permissions: {
      canCancel: false,
      canDiscount: true,
      canViewShiftReport: true,
      canViewCostPrice: false,
      canManageMembers: false,
    },
    avatar: "SR",
    avatarBg: "#FEF3C7",
    createdAt: "2026-02-15T08:00:00Z",
    updatedAt: "2026-04-20T10:00:00Z",
  },
  {
    id: ID_KASIR_RIZKY,
    accountId: ID_ACC_KASIR_RIZKY,
    name: "Rizky Pratama",
    email: "rizky.pratama@warungkopi.id",
    phone: "0821-5678-9012",
    outletIds: [ID_OUTLET_TEBET],
    status: "active",
    permissions: {
      canCancel: false,
      canDiscount: false,
      canViewShiftReport: true,
      canViewCostPrice: false,
      canManageMembers: false,
    },
    avatar: "RP",
    avatarBg: "#E0E7FF",
    createdAt: "2026-03-01T08:00:00Z",
    updatedAt: "2026-05-01T08:00:00Z",
  },
  {
    id: ID_KASIR_DEWI,
    accountId: ID_ACC_KASIR_DEWI,
    name: "Dewi Lestari",
    email: "dewi.lestari@warungkopi.id",
    phone: "0878-9012-3456",
    outletIds: [ID_OUTLET_MENTENG],
    status: "inactive",
    permissions: {
      canCancel: false,
      canDiscount: false,
      canViewShiftReport: false,
      canViewCostPrice: false,
      canManageMembers: false,
    },
    avatar: "DL",
    avatarBg: "#FCE7F3",
    createdAt: "2026-01-20T08:00:00Z",
    updatedAt: "2026-04-01T08:00:00Z",
  },
];
