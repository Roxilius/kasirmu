/**
 * Aturan password standar (dipakai form kasir & reset password).
 * - Panjang 8–64 karakter.
 * - Wajib ≥1 huruf besar, ≥1 huruf kecil, ≥1 angka, ≥1 simbol.
 * - Spasi hanya boleh di pertengahan — tidak boleh di awal atau akhir.
 */
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 64;

/** Validasi password; balikan pesan error (Bahasa Indonesia) atau `null` bila valid. */
export function validatePassword(value: string): string | null {
  if (value.length < PASSWORD_MIN) return `Password minimal ${PASSWORD_MIN} karakter`;
  if (value.length > PASSWORD_MAX) return `Password maksimal ${PASSWORD_MAX} karakter`;
  if (/^\s|\s$/.test(value)) return "Spasi tidak boleh di awal atau akhir password";
  if (!/[a-z]/.test(value)) return "Harus mengandung huruf kecil";
  if (!/[A-Z]/.test(value)) return "Harus mengandung huruf besar";
  if (!/\d/.test(value)) return "Harus mengandung angka";
  if (!/[^A-Za-z0-9\s]/.test(value)) return "Harus mengandung simbol";
  return null;
}
