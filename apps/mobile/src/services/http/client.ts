/**
 * HTTP client tipis untuk backend KasirMu. Memvalidasi envelope ApiResponse<T>
 * memakai @kasirmu/contracts. Dipakai oleh lapisan *.http.ts tiap fitur.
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
  { method = "GET", body, idempotencyKey, signal }: RequestOptions = {},
): Promise<z.infer<TSchema>> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(await authHeader()),
  };
  if (idempotencyKey) headers[HEADERS.idempotencyKey] = idempotencyKey;

  const res = await fetch(`${env.apiBaseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  });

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
