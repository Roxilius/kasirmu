import { Mail, Phone, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { BRAND } from "@/shared/lib/theme";

export function Footer() {
  return (
    <footer className="border-t border-gray-100 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-9 w-9 items-center justify-center rounded-lg"
                style={{ background: BRAND }}
              >
                <ShieldCheck size={18} className="text-white" />
              </span>
              <div className="leading-tight">
                <div className="text-[15px] font-semibold tracking-tight text-gray-900">
                  KasirMu
                </div>
                <div className="-mt-0.5 text-[10px] text-gray-500">Kasir Digital UMKM</div>
              </div>
            </div>
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-gray-500">
              Platform POS modern untuk warung, toko, dan F&B di Indonesia.
            </p>
          </div>

          <FooterCol
            title="Produk"
            links={[
              { label: "Fitur", href: "#fitur" },
              { label: "Paket", href: "#paket" },
              { label: "Coba Gratis", href: "/register" },
              { label: "Masuk", href: "/login" },
            ]}
          />
          <FooterCol
            title="Perusahaan"
            links={[
              { label: "Tentang Kami", href: "#" },
              { label: "Blog", href: "#" },
              { label: "Karir", href: "#" },
              { label: "Kontak", href: "#" },
            ]}
          />
          <div>
            <div className="text-[12px] font-semibold uppercase tracking-wider text-gray-900">
              Hubungi Kami
            </div>
            <ul className="mt-4 space-y-2 text-[13px] text-gray-600">
              <li className="flex items-center gap-2">
                <Mail size={13} className="text-gray-400" />
                <a href="mailto:halo@KasirMu.id" className="hover:text-gray-900">
                  halo@KasirMu.id
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone size={13} className="text-gray-400" />
                <a href="tel:+622112345678" className="hover:text-gray-900">
                  +62 21 1234 5678
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-gray-100 pt-6 text-[12px] text-gray-500 sm:flex-row">
          <div>© {new Date().getFullYear()} KasirMu. Hak cipta dilindungi.</div>
          <div className="flex items-center gap-5">
            <a href="#" className="hover:text-gray-900">
              Kebijakan Privasi
            </a>
            <a href="#" className="hover:text-gray-900">
              Syarat & Ketentuan
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string; disabled?: boolean }[];
}) {
  return (
    <div>
      <div className="text-[12px] font-semibold uppercase tracking-wider text-gray-900">
        {title}
      </div>
      <ul className="mt-4 space-y-2 text-[13px] text-gray-600">
        {links.map((l) => (
          <li key={l.label}>
            {l.disabled ? (
              <span
                aria-disabled="true"
                title="Sementara tidak tersedia"
                className="opacity-60 cursor-not-allowed select-none"
              >
                {l.label}
              </span>
            ) : (
              <Link href={l.href} className="hover:text-gray-900">
                {l.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
