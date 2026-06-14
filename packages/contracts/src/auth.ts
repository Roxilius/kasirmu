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

export const authUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.enum(["KASIR", "OWNER"]),
  permissions: kasirPermissionsSchema,
  outlets: z.array(outletSchema),
});

export const loginResponseSchema = z.object({
  user: authUserSchema,
  accessToken: z.string(),
  refreshToken: z.string(),
});

export type LoginResponse = z.infer<typeof loginResponseSchema>;
