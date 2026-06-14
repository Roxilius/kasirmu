"use client";

/**
 * Input nomor telepon dengan auto-format saat mengetik.
 * - Default fokus **Indonesia** (`country="ID"`), mis. `0812-3456-7890`.
 * - Mendukung awalan `+` untuk format internasional (E.164) — disiapkan agar
 *   penambahan aturan per-negara nanti tidak perlu refactor pemanggil.
 * - Controlled (mirip {@link CurrencyInput}); nilai yang dikirim ke `onChange`
 *   adalah string ter-format — pakai via RHF `Controller`.
 */

/** Negara untuk aturan format. Tambah kode negara lain di sini saat dibutuhkan. */
export type PhoneCountry = "ID";

interface PhoneInputProps {
  value?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  name?: string;
  id?: string;
  /** Aturan format per-negara. Default `"ID"`. */
  country?: PhoneCountry;
}

/** Batas digit maksimum (E.164 = 15 digit, di luar tanda `+`). */
const MAX_DIGITS = 15;

/**
 * Kelompokkan digit per-negara. Sekarang memakai pengelompokan generik (4 digit),
 * yang cocok untuk nomor Indonesia. Tambahkan cabang `country` di sini untuk
 * aturan negara lain tanpa mengubah `formatPhone` atau pemanggilnya.
 */
function groupDigits(digits: string, country: PhoneCountry): string {
  switch (country) {
    case "ID":
    default:
      return (digits.match(/.{1,4}/g) ?? []).join("-");
  }
}

/** Format string mentah → angka berkelompok, mempertahankan awalan `+` bila ada. */
export function formatPhone(raw: string, country: PhoneCountry = "ID"): string {
  const hasPlus = raw.trimStart().startsWith("+");
  const digits = raw.replace(/\D/g, "").slice(0, MAX_DIGITS);
  if (!digits) return hasPlus ? "+" : "";
  return (hasPlus ? "+" : "") + groupDigits(digits, country);
}

export function PhoneInput({
  value = "",
  onChange,
  onBlur,
  placeholder = "0812-3456-7890",
  className = "",
  disabled,
  name,
  id,
  country = "ID",
}: PhoneInputProps) {
  return (
    <input
      id={id}
      name={name}
      type="tel"
      inputMode="tel"
      autoComplete="tel"
      value={formatPhone(value, country)}
      placeholder={placeholder}
      disabled={disabled}
      onBlur={onBlur}
      onChange={(e) => onChange?.(formatPhone(e.target.value, country))}
      className={className}
    />
  );
}
