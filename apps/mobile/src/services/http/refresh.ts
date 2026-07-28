import { refreshResponseSchema, type RefreshResponse } from "@kasirmu/contracts";
import { apiFetch } from "./client";

/**
 * Tukar refreshToken dengan pasangan token baru (SDD-MOBILE §9.1).
 *
 * Tinggal di `services/http` — bukan di `features/auth` — karena ini bagian dari
 * daur hidup sesi HTTP: yang memicunya adalah client sendiri saat 401, dan
 * pemakainya `stores/session`. Login tetap urusan fitur (`features/auth/api`).
 *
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
