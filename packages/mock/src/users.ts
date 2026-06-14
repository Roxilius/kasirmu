import type { BusinessType, Role } from "@kasirmu/types";
import {
  ID_ACC_SUPERADMIN,
  ID_ACC_OWNER_DEMO,
  ID_ACC_KASIR_AHMAD,
  ID_ACC_KASIR_SITI,
  ID_ACC_KASIR_RIZKY,
  ID_ACC_KASIR_DEWI,
} from "./ids/admin";

/**
 * Registry akun login terpusat — analog `master.accounts` (DB-SCHEMA §1.1): SATU titik lookup
 * untuk SEMUA role (super_admin, owner, kasir) yang sekaligus membawa routing tenant (`ownerId`).
 *
 * - `password` = mock-only (master.password_hash; BE tak pernah kirim ke FE).
 * - `id` kasir = `accounts.id` yang ditautkan oleh `MOCK_KASIRS.accountId` (entitas operasional di
 *   "DB Owner" — permissions/outlet). Login mobile: cocokkan kredensial di sini → muat entitas via accountId.
 * - Gerbang platform (di consumer, bukan data): web hanya super_admin|owner, mobile hanya kasir.
 * Saat API_BASE_URL diisi, data ini tak dipakai (auth diverifikasi server-side).
 */
export interface MockUser {
  id: string;
  name: string;
  email: string;
  /** Kasir boleh login via no. HP (master.accounts.phone). */
  phone?: string;
  password: string;
  role: Role;
  /** Routing tenant: owner pemilik (NULL utk super_admin). Analog accounts.owner_id. */
  ownerId?: string;
  /** Profil owner (terisi hanya utk role owner; di BE ada di master.owners). */
  business?: string;
  biz_type?: BusinessType;
  city?: string;
  createdAt: string;
}

export const MOCK_USERS: MockUser[] = [
  {
    id: ID_ACC_SUPERADMIN,
    name: "Admin KasirMu",
    email: "admin@kasirmu.id",
    password: "admin123",
    role: "SUPER_ADMIN",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: ID_ACC_OWNER_DEMO,
    name: "Demo Owner",
    email: "owner@kasirmu.id",
    phone: "+62 812-3456-7890",
    password: "owner123",
    role: "OWNER",
    business: "Warung Demo",
    biz_type: "warung",
    city: "Jakarta",
    createdAt: "2026-01-15T00:00:00.000Z",
  },
  // Kasir = akun login (kredensial); entitas operasional di MOCK_KASIRS via accountId. ownerId = tenant Demo Owner.
  {
    id: ID_ACC_KASIR_AHMAD,
    name: "Ahmad Fauzi",
    email: "ahmad.fauzi@warungkopi.id",
    phone: "0812-3456-7890",
    password: "Ahmad@2026",
    role: "KASIR",
    ownerId: ID_ACC_OWNER_DEMO,
    createdAt: "2026-02-01T08:00:00.000Z",
  },
  {
    id: ID_ACC_KASIR_SITI,
    name: "Siti Rahayu",
    email: "siti.rahayu@warungkopi.id",
    phone: "0856-7890-1234",
    password: "Siti#Toko9",
    role: "KASIR",
    ownerId: ID_ACC_OWNER_DEMO,
    createdAt: "2026-02-15T08:00:00.000Z",
  },
  {
    id: ID_ACC_KASIR_RIZKY,
    name: "Rizky Pratama",
    email: "rizky.pratama@warungkopi.id",
    phone: "0821-5678-9012",
    password: "Rizky$2026",
    role: "KASIR",
    ownerId: ID_ACC_OWNER_DEMO,
    createdAt: "2026-03-01T08:00:00.000Z",
  },
  {
    id: ID_ACC_KASIR_DEWI,
    name: "Dewi Lestari",
    email: "dewi.lestari@warungkopi.id",
    phone: "0878-9012-3456",
    password: "Dewi!Kopi7",
    role: "KASIR",
    ownerId: ID_ACC_OWNER_DEMO,
    createdAt: "2026-01-20T08:00:00.000Z",
  },
];
