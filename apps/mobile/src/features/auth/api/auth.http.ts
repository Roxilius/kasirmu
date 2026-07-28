import { loginResponseSchema, type LoginRequest } from "@kasirmu/contracts";
import { apiFetch } from "@/src/services/http/client";
import type { AuthSession } from "@/src/shared/types/auth";

export async function loginHttp(req: LoginRequest): Promise<AuthSession> {
  return apiFetch("/auth/login", loginResponseSchema, { method: "POST", body: req });
}
