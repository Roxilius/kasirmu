import { ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { NavLinks } from "@/app/_components/nav-links";
import { BRAND } from "@/shared/lib/theme";

const NAV_LINKS: { label: string; href: string }[] = [
  { label: "Fitur", href: "#fitur" },
  { label: "Paket", href: "#paket" },
  { label: "Testimoni", href: "#testimoni" },
  { label: "FAQ", href: "#faq" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-gray-100 bg-white/85 backdrop-blur supports-backdrop-filter:bg-white/70">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-lg"
            style={{ background: BRAND }}
          >
            <ShieldCheck size={18} className="text-white" />
          </span>
          <div className="leading-tight">
            <div className="text-[15px] font-semibold tracking-tight text-gray-900">KasirMu</div>
            <div className="-mt-0.5 text-[10px] text-gray-500">Kasir Digital UMKM</div>
          </div>
        </Link>

        <NavLinks links={NAV_LINKS} />

        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="hidden rounded-md px-3 py-1.5 text-[13px] font-medium text-gray-700 hover:bg-gray-100 sm:inline-flex"
          >
            Masuk
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[13px] font-medium text-white shadow-sm transition hover:opacity-90"
            style={{ background: BRAND }}
          >
            Coba Gratis
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </header>
  );
}
