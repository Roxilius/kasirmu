import { ShieldCheck } from "lucide-react";
import { COLORS } from "@/shared/lib/theme";

/**
 * Halaman gateway pembayaran TIRUAN (mock Snap/Midtrans). Mensimulasikan layar consent
 * tempat owner menyetujui pembayaran/penghubungan akun. Tombol "Setujui" mengarah ke
 * `next` (callback BE mock yang menerapkan perubahan); "Batal" kembali ke `cancel`.
 *
 * Saat API_BASE_URL diisi, halaman ini tak dipakai — gateway asli (Midtrans) yang tampil.
 */
export default async function MockGatewayPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const str = (v: string | string[] | undefined, fallback = "") =>
    (Array.isArray(v) ? v[0] : v) ?? fallback;

  const intent = str(sp.intent, "pay");
  const title = str(sp.title, "Konfirmasi Pembayaran");
  const desc = str(sp.desc);
  const amount = str(sp.amount);
  const next = str(sp.next, "/owner/langganan");
  const cancel = str(sp.cancel, "/owner/langganan");
  const cta = intent === "bind" ? "Setujui & Hubungkan" : "Setujui & Bayar";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden">
        <div
          className="text-white px-5 py-3 text-[13px] font-medium tracking-wide"
          style={{ background: COLORS.skyDarkest }}
        >
          Payment Gateway <span className="opacity-50">· Sandbox (mock)</span>
        </div>
        <div className="p-6 text-center">
          <ShieldCheck size={40} className="mx-auto mb-3 text-emerald-600" />
          <h1 className="text-[16px] font-semibold text-gray-900">{title}</h1>
          {desc && <p className="text-[12px] text-gray-500 mt-1">{desc}</p>}
          {amount && <p className="text-[22px] font-bold text-gray-900 mt-3">{amount}</p>}
          <p className="text-[11px] text-gray-400 mt-3">
            Halaman ini tiruan. Verifikasi nyata dijalankan gateway &amp; webhook backend.
          </p>

          <a
            href={next}
            className="block w-full mt-5 px-4 py-2.5 text-[13px] font-medium text-white rounded-lg bg-emerald-600 hover:bg-emerald-700"
          >
            {cta}
          </a>
          <a
            href={cancel}
            className="block w-full mt-2 px-4 py-2.5 text-[13px] text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            Batal
          </a>
        </div>
      </div>
    </div>
  );
}
