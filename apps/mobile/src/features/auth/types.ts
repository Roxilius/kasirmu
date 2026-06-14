import type { KasirPermissions } from "@kasirmu/constants";
import type { Outlet, Role } from "@kasirmu/types";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Extract<Role, "KASIR" | "OWNER">;
  permissions: KasirPermissions;
  outlets: Outlet[];
}

export interface AuthSession {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}
