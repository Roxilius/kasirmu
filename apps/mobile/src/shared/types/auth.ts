import type { KasirPermissions } from "@kasirmu/constants";
import type { Outlet, Role } from "@kasirmu/types";

/**
 * Profil sesi perangkat. Tinggal di `shared/types` (lapisan terbawah) karena
 * dipakai lintas lapisan: `stores/auth` (state sesi), `features/auth` (login),
 * dan `stores/restore` (cold start). Lihat docs/domain-layering.md.
 *
 * `role` sengaja dipersempit ke `KASIR`: backend memvalidasi role × platform dan
 * membalas 403 bila role lain login di mobile (API_CONTRACT §Auth) — `permissions`
 * & `outlets` pun hanya ada untuk role kasir. Tetap diturunkan dari `Role`
 * (@kasirmu/types) agar putus keras bila enum kontraknya berubah.
 */
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Extract<Role, "KASIR">;
  permissions: KasirPermissions;
  outlets: Outlet[];
}

export interface AuthSession {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}
