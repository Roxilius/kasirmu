import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import type { PublicUser } from "@/features/auth/types";
import { serverApiGet } from "@/server/server-client";
import { SESSION_COOKIE_NAME as COOKIE_NAME } from "./constants";

/**
 * Set cookie sesi httpOnly.
 * @param maxAgeSeconds umur cookie dari BACKEND (TTL refresh token, dari `expiry` response
 *   /auth/login & /auth/refresh). Tanpa argumen → cookie sesi (umur browser) untuk mode mock —
 *   TTL tidak di-hardcode di FE.
 */
export async function setSession(token: string, maxAgeSeconds?: number): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(maxAgeSeconds ? { maxAge: maxAgeSeconds } : {}),
  });
}

export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

/**
 * Resolusi user sesi, ter-dedup per request via React `cache()` — dipanggil di layout,
 * page (`requireRolePage`), dan tiap route data (`requireRole`), tapi cukup dieksekusi
 * sekali per render.
 *
 * - Mode BE (`API_BASE_URL` terisi): lewat HTTP `/api/auth/me` (backend resolve session→user).
 * - Mode mock (default): baca `userId` dari cookie & lookup lokal — TANPA self-fetch HTTP,
 *   menghapus round-trip auth berulang di tiap render/route. Cabang mock memakai dynamic
 *   import agar graph mode-BE bebas dependensi mock (aman saat mock dihapus).
 */
export const getSessionUser = cache(async (): Promise<PublicUser | null> => {
  if (process.env.API_BASE_URL) {
    return serverApiGet<PublicUser>("/api/auth/me");
  }
  const userId = (await cookies()).get(COOKIE_NAME)?.value;
  if (!userId) return null;
  const { findById } = await import("@/features/auth/api/users");
  return findById(userId);
});

export { SESSION_COOKIE_NAME } from "./constants";
