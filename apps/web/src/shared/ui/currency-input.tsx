"use client";

interface CurrencyInputProps {
  value?: number;
  onChange?: (value: number) => void;
  onBlur?: () => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  name?: string;
}

function fmt(n: number): string {
  return n > 0 ? n.toLocaleString("id-ID") : "";
}

function parse(s: string): number {
  const digits = s.replace(/\D/g, "");
  return digits === "" ? 0 : Number(digits);
}

export function CurrencyInput({
  value = 0,
  onChange,
  onBlur,
  placeholder = "0",
  className = "",
  disabled,
  name,
}: CurrencyInputProps) {
  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[12px] text-gray-400 pointer-events-none select-none">
        Rp
      </span>
      <input
        name={name}
        type="text"
        inputMode="numeric"
        value={fmt(value)}
        placeholder={placeholder}
        disabled={disabled}
        onBlur={onBlur}
        onChange={(e) => onChange?.(parse(e.target.value))}
        className={`pl-8 ${className}`}
      />
    </div>
  );
}
