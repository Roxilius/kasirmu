import "server-only";
import { cookies, headers } from "next/headers";
import type { ApiResponse } from "@/shared/api/response";
import { SESSION_COOKIE_NAME } from "@/features/auth/api/constants";

/**
 * Server-side client untuk lapisan BFF Next.js.
 *
 * Browser → Next.js (server) → Spring Boot.
 *
 * - `API_BASE_URL` (server-only, BUKAN NEXT_PUBLIC_) menunjuk ke backend Spring Boot.
 *   Saat kosong → fallback ke host Next sendiri sehingga route `/api/*` (mock) yang
 *   melayani. ⇒ pindah ke backend asli cukup dengan mengisi env, tanpa ubah kode layar.
 * - Auth diteruskan server-side: ke backend eksternal sebagai `Authorization: Bearer`
 *   (token diambil dari cookie httpOnly), ke mock self-host sebagai header `Cookie`.
 *   JWT tidak pernah terekspos ke JavaScript browser.
 */

function externalBase(): string {
  // Hanya server-only var yang dianggap "backend eksternal".
  return process.env.API_BASE_URL ?? "";
}

async function resolveBase(): Promise<{ base: string; external: boolean }> {
  const ext = externalBase();
  if (ext) return { base: ext.replace(/\/$/, ""), external: true };
  const host = (await headers()).get("host") ?? "localhost:3000";
  const protocol = host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https";
  return { base: `${protocol}://${host}`, external: false };
}

async function authHeaders(external: boolean): Promise<Record<string, string>> {
  const store = await cookies();
  if (external) {
    // Pola opaque session (Opsi B): cookie httpOnly hanya berisi SESSION ID, bukan JWT.
    // BFF meneruskan session id apa adanya sebagai Bearer; BE yang me-resolve session→JWT
    // (mapping di Redis-nya) lalu mengotorisasi. JWT TIDAK pernah sampai ke web/BFF.
    const sessionId = store.get(SESSION_COOKIE_NAME)?.value;
    return sessionId ? { Authorization: `Bearer ${sessionId}` } : {};
  }
  // Mock self-host: route `/api/*` membaca sesi dari cookie, jadi teruskan apa adanya.
  const cookieStr = store.toString();
  return cookieStr ? { Cookie: cookieStr } : {};
}

export interface ServerFetchOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
}

export async function serverApiFetch(
  path: string,
  options: ServerFetchOptions = {},
): Promise<Response> {
  const { body, headers: extraHeaders, ...init } = options;
  const { base, external } = await resolveBase();
  const auth = await authHeaders(external);

  const headersInit: HeadersInit = {
    ...(extraHeaders ?? {}),
    ...auth,
    ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
  };

  // Mock self-host melayani route `/api/*`. Backend Spring Boot memakai path kontrak TANPA
  // prefix `/api` (lihat API_CONTRACT.md) → strip prefix saat mode eksternal. Context-path BE
  // (bila ada) cukup disertakan di `API_BASE_URL`.
  const url = external ? `${base}${path.replace(/^\/api(?=\/)/, "")}` : `${base}${path}`;

  return fetch(url, {
    cache: "no-store",
    ...init,
    headers: headersInit,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

/**
 * Validator struktural (dipenuhi oleh skema zod `@kasirmu/contracts`) — diketik lokal agar
 * lapisan server tak butuh dependency `zod`. Boundary memvalidasi data dari BE sebelum dipercaya.
 */
export interface ResponseValidator<T> {
  safeParse: (
    data: unknown,
  ) => { success: true; data: T } | { success: false; error: { issues: unknown } };
}

/**
 * GET → kembalikan `data` (atau null bila gagal). Cocok untuk komposisi di Server Component.
 * Opsional: lewatkan skema `@kasirmu/contracts` untuk memvalidasi bentuk respons dari BE.
 * Saat BE asli aktif, bentuk yang tak sesuai kontrak terdeteksi di sini (bukan `undefined` di UI).
 */
export async function serverApiGet<T>(
  path: string,
  schema?: ResponseValidator<T>,
): Promise<T | null> {
  const res = await serverApiFetch(path);
  if (!res.ok) return null;
  const json = (await res.json()) as ApiResponse<unknown>;
  if (!json.success) return null;
  if (schema) {
    const parsed = schema.safeParse(json.data);
    if (!parsed.success) {
      console.error(`[serverApiGet] respons tak sesuai kontrak di ${path}`, parsed.error.issues);
      return null;
    }
    return parsed.data;
  }
  return json.data as T;
}

/** Mutasi (POST/PUT/PATCH/DELETE) → kembalikan envelope penuh agar bisa cek success/message. */
export async function serverApiSend<T>(
  path: string,
  method: "POST" | "PUT" | "PATCH" | "DELETE",
  body?: unknown,
): Promise<ApiResponse<T>> {
  const res = await serverApiFetch(path, { method, body });
  return (await res.json()) as ApiResponse<T>;
}

/**
 * GET file biner (mis. PDF invoice) → base64 + contentType, atau null bila gagal.
 * Ikut saklar yang sama dengan serverApiGet: mock BFF melayani sekarang, BE asli
 * otomatis saat `API_BASE_URL` diisi. Base64 dipakai karena hasil dikirim ke
 * client lewat server action (bukan stream).
 */
export async function serverApiGetFile(
  path: string,
): Promise<{ base64: string; contentType: string } | null> {
  const res = await serverApiFetch(path);
  if (!res.ok) return null;
  const buf = Buffer.from(await res.arrayBuffer());
  return {
    base64: buf.toString("base64"),
    contentType: res.headers.get("content-type") ?? "application/octet-stream",
  };
}
