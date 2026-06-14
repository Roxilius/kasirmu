/** Nama cookie sesi httpOnly. Diisolasi di sini agar bebas dependensi (hindari impor sirkular). */
export const SESSION_COOKIE_NAME = "kasirmu-session";

// Catatan: TTL sesi TIDAK di-hardcode di FE. Ditentukan BACKEND (access 5 mnt / refresh 7 hari —
// lihat API_CONTRACT.md "Domain: Auth & Sesi"); `setSession(token, maxAge)` mengisi umur cookie dari
// `expiry` token pada response /auth/login & /auth/refresh. Mock (tanpa BE) → cookie sesi (umur browser).
