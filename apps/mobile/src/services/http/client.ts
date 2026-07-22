/**
 * HTTP client tipis untuk backend KasirMu. Memvalidasi envelope ApiResponse<T>
 * memakai @kasirmu/contracts. Dipakai oleh lapisan *.http.ts tiap fitur.
 * Alur 401 → refresh → retry → logout (SDD-MOBILE §9.1) ditangani di sini;
 * handler-nya didaftarkan lapisan auth (lihat features/auth/session.ts) agar
 * services tidak mengimpor features.
 */
import { HEADERS } from "@kasirmu/constants";
import { z } from "zod";
import { env } from "@/src/config/env";
import { secureStorage, STORAGE_KEYS } from "@/src/services/storage";

/** Envelope dengan `data` longgar; `data` divalidasi terpisah oleh dataSchema. */
const envelopeSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  data: z.unknown(),
  errors: z.unknown(),
});

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /** UUID idempotensi untuk POST yang aman di-retry. */
  idempotencyKey?: string;
  signal?: AbortSignal;
  /** Internal: matikan alur refresh-401 (dipakai request /auth/refresh itu sendiri). */
  skipAuthRetry?: boolean;
}

interface AuthCallbacks {
  /** Coba tukar refreshToken → token baru tersimpan. `true` bila boleh retry. */
  tryRefresh: () => Promise<boolean>;
  /** Sesi benar-benar tak berlaku (refresh gagal/ditolak) → logout. */
  onUnauthorized: () => void;
}

let authCallbacks: AuthCallbacks | null = null;
let refreshInFlight: Promise<boolean> | null = null;

/** Didaftarkan lapisan auth saat bootstrap (features/auth/session.installAuthHandlers). */
export function setAuthCallbacks(cb: AuthCallbacks): void {
  authCallbacks = cb;
}

/** Single-flight: banyak request 401 bersamaan → satu panggilan refresh saja. */
async function runRefreshOnce(): Promise<boolean> {
  const cb = authCallbacks;
  if (cb === null) return false;
  refreshInFlight ??= cb.tryRefresh().catch(() => false);
  try {
    return await refreshInFlight;
  } finally {
    refreshInFlight = null;
  }
}

async function authHeader(): Promise<Record<string, string>> {
  const token = await secureStorage.get(STORAGE_KEYS.accessToken);
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * Request + validasi envelope. Mengembalikan `data` yang sudah di-narrow oleh `dataSchema`.
 */
export async function apiFetch<TSchema extends z.ZodTypeAny>(
  path: string,
  dataSchema: TSchema,
  { method = "GET", body, idempotencyKey, signal, skipAuthRetry }: RequestOptions = {},
): Promise<z.infer<TSchema>> {
  const buildHeaders = async (): Promise<Record<string, string>> => {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(await authHeader()),
    };
    if (idempotencyKey) headers[HEADERS.idempotencyKey] = idempotencyKey;
    return headers;
  };
  const send = (headers: Record<string, string>): Promise<Response> =>
    fetch(`${env.apiBaseUrl}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });

  let headers = await buildHeaders();
  let res = await send(headers);

  // 401 pada request ber-Authorization → refresh sekali lalu ulangi (§9.1).
  // Guard `Authorization`: login gagal (tanpa bearer) tidak memicu logout global.
  if (res.status === 401 && headers.Authorization && !skipAuthRetry) {
    if (await runRefreshOnce()) {
      headers = await buildHeaders(); // token baru dari secure-store
      res = await send(headers);
    }
    if (res.status === 401) authCallbacks?.onUnauthorized();
  }

  const json: unknown = await res.json().catch(() => null);
  const envParsed = envelopeSchema.safeParse(json);

  if (!envParsed.success) {
    throw new ApiError("Respons server tidak valid", res.status, envParsed.error.issues);
  }
  const envelope = envParsed.data;
  if (!envelope.success || envelope.data === null || envelope.data === undefined) {
    throw new ApiError(envelope.message || "Permintaan gagal", res.status, envelope.errors);
  }

  const dataParsed = dataSchema.safeParse(envelope.data);
  if (!dataParsed.success) {
    throw new ApiError("Bentuk data tidak sesuai", res.status, dataParsed.error.issues);
  }
  return dataParsed.data;
}
