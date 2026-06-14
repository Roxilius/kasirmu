import type { BusinessType } from "@kasirmu/types";

export type Role = "SUPER_ADMIN" | "OWNER";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  phone?: string;
  business?: string;
  biz_type?: BusinessType;
  city?: string;
  createdAt: string;
}

export type PublicUser = Omit<User, "password">;

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  phone: string;
  business: string;
  biz_type: BusinessType;
  city: string;
}

/**
 * Respons web untuk `POST /auth/login` & `POST /auth/register` (model sesi opaque, Opsi B).
 * BE membuat sesi server-side (mapping session→JWT di Redis-nya) dan membalas **session id**
 * opaque — JWT tidak pernah dikirim ke web/BFF. Lihat API_CONTRACT.md "Domain: Auth & Sesi".
 */
export interface WebSession {
  /** Session id opaque; disimpan BFF di cookie httpOnly & diteruskan ke BE sebagai Bearer. */
  sessionId: string;
  role: Role;
  /** TTL sesi dalam **detik** (untuk umur cookie). */
  expiresIn: number;
}

export interface PublicPaket {
  id: string;
  tier: "starter" | "pro" | "enterprise";
  name: string;
  tagline: string;
  priceMonthly: number;
  priceYearly: number;
  trialDays: number;
  maxKasir: number;
  maxOutlet: number;
  maxSku: number;
}
