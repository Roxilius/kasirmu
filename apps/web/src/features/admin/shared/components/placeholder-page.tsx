import { Sparkles } from "lucide-react";
import { BRAND, BRAND_LIGHT } from "@/shared/lib/theme";

export function PlaceholderPage({ name }: { name: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div
        className="w-14 h-14 rounded-full flex items-center justify-center mb-4"
        style={{ background: BRAND_LIGHT }}
      >
        <Sparkles size={22} style={{ color: BRAND }} />
      </div>
      <h2 className="text-[18px] font-medium text-gray-900 mb-1">{name}</h2>
      <p className="text-[13px] text-gray-500 max-w-sm">
        Modul ini ada di sitemap tapi belum di-mockup di sesi ini. Lanjut ke sesi berikutnya untuk
        detail screen-nya.
      </p>
    </div>
  );
}
