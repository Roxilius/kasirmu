import "server-only";
import { redirect } from "next/navigation";
import type { PublicUser, Role } from "@/features/auth/types";
import { getSessionUser } from "./session";
import { apiForbidden, apiUnauthorized } from "@/shared/api/response";

export type GuardResult = { user: PublicUser } | Response;

/**
 * Resolusi sesi (ter-dedup per request via `cache()` di `getSessionUser`).
 * Mock mode → baca cookie + lookup lokal (tanpa HTTP); BE mode → HTTP `/api/auth/me`.
 */
export async function readSessionUser(): Promise<PublicUser | null> {
  return getSessionUser();
}

export async function requireSession(req: Request): Promise<GuardResult> {
  const user = await readSessionUser();
  if (!user) return apiUnauthorized("Sesi habis. Silakan login ulang.", req);
  return { user };
}

export async function requireRole(req: Request, role: Role): Promise<GuardResult> {
  const result = await requireSession(req);
  if (result instanceof Response) return result;
  if (result.user.role !== role) {
    return apiForbidden("Akses ditolak untuk role ini.", req);
  }
  return result;
}

/**
 * Guard untuk Server Component / page (bukan API route).
 * Mengembalikan user bila valid, atau `redirect()` ke login/halaman lain bila gagal.
 */
export async function requireRolePage(role: Role): Promise<PublicUser> {
  const user = await readSessionUser();
  if (!user) redirect("/login");
  if (user.role !== role) redirect("/login");
  return user;
}
