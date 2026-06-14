/**
 * Konfigurasi runtime mobile. Saat backend belum siap, biarkan API_BASE_URL kosong →
 * app memakai mock. Isi EXPO_PUBLIC_API_BASE_URL di .env untuk beralih ke HTTP.
 */
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL?.trim() ?? "";

export const env = {
  apiBaseUrl: API_BASE_URL,
  /** true bila tidak ada backend → pakai mock data. */
  useMock: API_BASE_URL.length === 0,
} as const;

export type Env = typeof env;
