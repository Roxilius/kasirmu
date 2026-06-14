import { cookies } from "next/headers";
import { findById } from "@/features/auth/api/users";
import { SESSION_COOKIE_NAME } from "@/features/auth/api/session";
import { apiSuccess, apiUnauthorized } from "@/shared/api/response";

export async function GET(req: Request) {
  const store = await cookies();
  const userId = store.get(SESSION_COOKIE_NAME)?.value;
  if (!userId) return apiUnauthorized("Belum login.", req);
  const user = await findById(userId);
  if (!user) return apiUnauthorized("Sesi tidak valid.", req);
  return apiSuccess(user, req);
}
