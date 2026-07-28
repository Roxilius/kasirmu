import { z } from "zod";
import { outletSchema } from "./domain";

export const platformSchema = z.enum(["web", "mobile"]);

export const loginRequestSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
  platform: platformSchema,
});

export type LoginRequest = z.infer<typeof loginRequestSchema>;

export const kasirPermissionsSchema = z.object({
  canCancel: z.boolean(),
  canDiscount: z.boolean(),
  canViewShiftReport: z.boolean(),
  canViewCostPrice: z.boolean(),
  canManageMembers: z.boolean(),
});

/**
 * Sesi hasil `POST /auth/login` dengan `platform="mobile"` — **mobile-only**
 * (web memakai Server Action + sesi opaque, lihat API_CONTRACT §Auth).
 *
 * `role` dikunci ke `KASIR`: backend memvalidasi role × platform dan membalas
 * 403 untuk role lain di mobile, dan `permissions`/`outlets` memang hanya ada
 * untuk kasir. Mengunci di boundary = respons menyimpang gagal parse, bukan
 * lolos diam-diam ke state aplikasi.
 */
export const authUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.literal("KASIR"),
  permissions: kasirPermissionsSchema,
  outlets: z.array(outletSchema),
});

export const loginResponseSchema = z.object({
  user: authUserSchema,
  accessToken: z.string(),
  refreshToken: z.string(),
});

export type LoginResponse = z.infer<typeof loginResponseSchema>;

/**
 * Refresh sesi (mobile-only, SDD-MOBILE §9.1): tukar refreshToken dengan access
 * token baru saat 401. Web TIDAK memakai ini (pola opaque session — sesi diurus BE).
 */
export const refreshRequestSchema = z.object({
  refreshToken: z.string().min(1, "Refresh token wajib diisi"),
});

export type RefreshRequest = z.infer<typeof refreshRequestSchema>;

/**
 * Sesuai API_CONTRACT.md "POST /auth/refresh": refresh token DIROTASI; `*ExpiresIn`
 * dalam detik (opsional di sisi klien — mobile belum menjadwalkan refresh proaktif).
 */
export const refreshResponseSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  accessTokenExpiresIn: z.number().optional(),
  refreshTokenExpiresIn: z.number().optional(),
});

export type RefreshResponse = z.infer<typeof refreshResponseSchema>;
