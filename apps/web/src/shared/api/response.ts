// ── Types ────────────────────────────────────────────────────────
// Envelope kini berasal dari paket bersama agar identik dengan mobile/backend.
export type { ApiResponse, PageResponse, PageMetadata } from "@kasirmu/types";
import type { ApiResponse, PageResponse } from "@kasirmu/types";

// ── Helpers ──────────────────────────────────────────────────────

export function pageOf<T>(
  content: T[],
  page: number,
  size: number,
  totalElements: number,
): PageResponse<T> {
  const totalPages = Math.ceil(totalElements / size);
  return {
    content,
    metadata: {
      page,
      size,
      totalElements,
      totalPages,
      first: page === 0,
      last: page >= totalPages - 1,
      empty: content.length === 0,
    },
  };
}

function buildPath(req?: Request): string {
  if (!req) return "";
  try {
    return new URL(req.url).pathname;
  } catch {
    return "";
  }
}

function build<T>(
  success: boolean,
  message: string,
  data: T | null,
  errors: unknown,
  status: number,
  req?: Request,
): Response {
  const body: ApiResponse<T> = {
    success,
    message,
    data,
    errors: errors ?? null,
    timestamp: new Date().toISOString(),
    path: buildPath(req),
    status,
  };
  return Response.json(body, { status });
}

// ── Success ──────────────────────────────────────────────────────

export function apiSuccess<T>(data: T, req?: Request): Response {
  return build(true, "Operation successful", data, null, 200, req);
}

export function apiCreated<T>(data: T, req?: Request): Response {
  return build(true, "Resource created successfully", data, null, 201, req);
}

/** DELETE — tetap 200 dengan envelope agar FE bisa cek success/message */
export function apiNoContent(req?: Request): Response {
  return build(true, "Resource deleted successfully", null, null, 200, req);
}

// ── Error ────────────────────────────────────────────────────────

export function apiBadRequest(message: string, req?: Request, errors?: unknown): Response {
  return build(false, message, null, errors ?? null, 400, req);
}

export function apiUnauthorized(message: string, req?: Request): Response {
  return build(false, message, null, null, 401, req);
}

export function apiForbidden(message: string, req?: Request): Response {
  return build(false, message, null, null, 403, req);
}

export function apiNotFound(message: string, req?: Request): Response {
  return build(false, message, null, null, 404, req);
}

export function apiConflict(message: string, req?: Request): Response {
  return build(false, message, null, null, 409, req);
}

export function apiError(message: string, req?: Request, errors?: unknown, status = 500): Response {
  return build(false, message, null, errors ?? null, status, req);
}
