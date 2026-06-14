import { NextResponse } from "next/server";

// Next.js 16 menamai ulang `middleware.ts` → `proxy.ts` (runtime sama).
// Proxy ini menambahkan security headers ke seluruh response halaman & API.
// Proteksi role/sesi tetap di Server Component/route (requireRolePage/requireRole).

const SECURITY_HEADERS: Record<string, string> = {
  // Cegah MIME-sniffing.
  "X-Content-Type-Options": "nosniff",
  // Cegah clickjacking (situs ini tidak dirancang untuk di-embed).
  "X-Frame-Options": "SAMEORIGIN",
  // Jangan bocorkan path penuh sebagai referrer lintas-origin.
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-DNS-Prefetch-Control": "off",
  // Matikan API browser sensitif secara default.
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  // Paksa HTTPS (diabaikan browser saat http lokal, aktif di produksi).
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
};

export function proxy() {
  const res = NextResponse.next();
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    res.headers.set(key, value);
  }
  return res;
}

export const config = {
  // Jalankan di semua route kecuali aset statis Next & favicon.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
