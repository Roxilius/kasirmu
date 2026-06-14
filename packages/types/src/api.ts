/**
 * Envelope respons API standar KasirMu.
 * (Diangkat dari apps/web/src/shared/api/response.ts — helper Response.json tetap di web.)
 */
import type { ISODateString } from "./primitives";

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T | null;
  errors: unknown;
  timestamp: ISODateString;
  path: string;
  status: number;
}

export interface PageMetadata {
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface PageResponse<T> {
  content: T[];
  metadata: PageMetadata;
}

/** Parameter query standar untuk listing (00-foundation §pagination). */
export interface PageQuery {
  page?: number;
  size?: number;
  sort?: string;
  q?: string;
}
