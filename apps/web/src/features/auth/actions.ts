"use server";

import { clearSession, setSession } from "./api/session";
import { createOwnerUser, findByEmail, verifyCredentials } from "./api/users";
import type { LoginInput, PublicPaket, RegisterInput, Role, WebSession } from "./types";
import { serverApiGet, serverApiSend } from "@/server/server-client";

const REQUIRED_FIELDS: (keyof RegisterInput)[] = [
  "name",
  "email",
  "password",
  "phone",
  "business",
  "biz_type",
  "city",
];

/** True bila tersambung ke backend Spring Boot (bukan mock self-host). */
const isBackend = (): boolean => Boolean(process.env.API_BASE_URL);

export async function loginAction(
  input: LoginInput,
): Promise<{ ok: true; role: Role } | { ok: false; error: string }> {
  const email = input.email?.trim();
  const password = input.password;
  if (!email || !password) return { ok: false, error: "Email dan password wajib diisi." };

  if (isBackend()) {
    // BE membuat sesi & membalas session id opaque (Opsi B); BFF set cookie + teruskan sbg Bearer.
    // `platform: "web"` → BE menolak role non-web (mis. kasir) dengan 403.
    const res = await serverApiSend<WebSession>("/api/auth/login", "POST", {
      email,
      password,
      platform: "web",
    });
    if (!res.success || !res.data) {
      return { ok: false, error: res.message || "Email atau password salah." };
    }
    await setSession(res.data.sessionId, res.data.expiresIn);
    return { ok: true, role: res.data.role };
  }

  const user = await verifyCredentials(email, password);
  if (!user) return { ok: false, error: "Email atau password salah." };
  await setSession(user.id);
  return { ok: true, role: user.role };
}

export async function registerAction(
  input: RegisterInput,
): Promise<{ ok: true } | { ok: false; error?: string; fieldErrors?: Record<string, string> }> {
  const errors: Record<string, string> = {};
  for (const field of REQUIRED_FIELDS) {
    const value = input[field];
    if (!value || (typeof value === "string" && !value.trim())) errors[field] = "Wajib diisi";
  }
  if (input.password && input.password.length < 6) errors.password = "Password minimal 6 karakter";
  if (Object.keys(errors).length > 0) return { ok: false, fieldErrors: errors };

  const email = input.email.trim().toLowerCase();
  const payload = {
    name: input.name.trim(),
    email,
    password: input.password,
    phone: input.phone.trim(),
    business: input.business.trim(),
    biz_type: input.biz_type,
    city: input.city.trim(),
  };

  if (isBackend()) {
    // BE buat owner + sesi (auto-login). Konflik email → 409 dgn `errors` per-field.
    const res = await serverApiSend<WebSession>("/api/auth/register", "POST", payload);
    if (!res.success || !res.data) {
      const fieldErrors =
        res.errors && typeof res.errors === "object"
          ? (res.errors as Record<string, string>)
          : undefined;
      return {
        ok: false,
        error: fieldErrors ? undefined : res.message || "Registrasi gagal.",
        fieldErrors,
      };
    }
    await setSession(res.data.sessionId, res.data.expiresIn);
    return { ok: true };
  }

  if (await findByEmail(email))
    return { ok: false, fieldErrors: { email: "Email sudah terdaftar." } };
  const user = await createOwnerUser(payload);
  await setSession(user.id);
  return { ok: true };
}

export async function logoutAction(): Promise<void> {
  // BE: invalidasi sesi server-side (best-effort) sebelum cookie dihapus.
  if (isBackend()) {
    try {
      await serverApiSend("/api/auth/logout", "POST");
    } catch {
      /* abaikan kegagalan jaringan — cookie tetap dihapus di bawah */
    }
  }
  await clearSession();
}

export async function fetchPublicPaketsAction(): Promise<PublicPaket[]> {
  return (await serverApiGet<PublicPaket[]>("/api/public/paket")) ?? [];
}
