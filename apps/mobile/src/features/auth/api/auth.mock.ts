import { uuid } from "@kasirmu/calc";
import type { LoginRequest } from "@kasirmu/contracts";
import { MOCK_USERS, MOCK_KASIRS, MOCK_OUTLETS } from "@kasirmu/mock";
import type { AuthSession } from "@/src/shared/types/auth";

/**
 * Login mock mengikuti mekanisme master/tenant (DB-SCHEMA §1.1):
 * 1. Cocokkan kredensial di registry akun terpusat (MOCK_USERS = master.accounts) — gerbang
 *    platform mobile = HANYA role "kasir" (mis. ahmad.fauzi@warungkopi.id / Ahmad@2026).
 * 2. Muat profil operasional kasir (permissions/outlet) dari "DB Owner" (MOCK_KASIRS),
 *    ditautkan via accountId → account.id.
 * Lapisan mock — saat BE aktif (API_BASE_URL terisi), auth.http yang dipakai.
 */
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function loginMock(req: LoginRequest): Promise<AuthSession> {
  await delay(400);
  const account = MOCK_USERS.find(
    (a) => a.role === "KASIR" && a.email === req.email && a.password === req.password,
  );
  if (!account) throw new Error("Email atau password salah");

  const kasir = MOCK_KASIRS.find((k) => k.accountId === account.id);
  if (!kasir) throw new Error("Profil kasir tidak ditemukan");

  return {
    user: {
      id: kasir.id,
      name: kasir.name,
      email: account.email,
      role: "KASIR",
      permissions: { ...kasir.permissions },
      outlets: MOCK_OUTLETS.filter((o) => kasir.outletIds.includes(o.id)),
    },
    accessToken: `mock-access-${uuid()}`,
    refreshToken: `mock-refresh-${uuid()}`,
  };
}
