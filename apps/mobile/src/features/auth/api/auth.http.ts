import {
  loginResponseSchema,
  refreshResponseSchema,
  type LoginRequest,
  type RefreshResponse,
} from "@kasirmu/contracts";
import { apiFetch } from "@/src/services/http/client";
import type { AuthSession } from "../types";

export async function loginHttp(req: LoginRequest): Promise<AuthSession> {
  return apiFetch("/auth/login", loginResponseSchema, { method: "POST", body: req });
}

/**
 * Tukar refreshToken dengan pasangan token baru (SDD-MOBILE §9.1).
 * `skipAuthRetry`: request ini tak boleh memicu alur refresh 401 lagi (anti-rekursi).
 * Tanpa cabang mock: di mode mock apiFetch tak pernah dipakai → 401 tak mungkin terjadi.
 */
export async function refreshHttp(refreshToken: string): Promise<RefreshResponse> {
  return apiFetch("/auth/refresh", refreshResponseSchema, {
    method: "POST",
    body: { refreshToken },
    skipAuthRetry: true,
  });
}
