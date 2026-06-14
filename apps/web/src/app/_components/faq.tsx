import { BRAND_DARK, BRAND_LIGHT } from "@/shared/lib/theme";

interface FaqItem {
  q: string;
  a: string;
}

const FAQS: FaqItem[] = [
  {
    q: "Apakah ada biaya setup atau biaya tersembunyi?",
    a: "Tidak ada. Anda hanya bayar paket bulanan/tahunan sesuai pilihan. Masa coba (trial) 14 hari pun tidak perlu input kartu kredit di awal.",
  },
  {
    q: "Bisa pindah paket kapan saja?",
    a: "Bisa. Anda dapat upgrade kapan saja dan downgrade di akhir billing period. Data tetap aman, tidak ada yang hilang.",
  },
  {
    q: "Bagaimana jika internet putus?",
    a: "POS bekerja offline-first. Transaksi tetap berjalan dan otomatis sync ke cloud begitu koneksi kembali.",
  },
  {
    q: "Hardware apa saja yang kompatibel?",
    a: "KasirMu jalan di tablet/HP Android, iPad, dan laptop. Mendukung printer thermal Bluetooth/USB dan barcode scanner standar.",
  },
  {
    q: "Apakah data bisnis saya aman?",
    a: "Semua data ter-enkripsi end-to-end, di-backup harian, dan kami patuh standar keamanan industri. Hanya Anda yang akses data Anda.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="bg-gray-50/60 py-16 lg:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="text-center">
          <span
            className="inline-block rounded-full px-3 py-1 text-[11px] font-medium uppercase tracking-wider"
            style={{ background: BRAND_LIGHT, color: BRAND_DARK }}
          >
            FAQ
          </span>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">
            Pertanyaan yang sering ditanyakan.
          </h2>
        </div>

        <div className="mt-10 space-y-3">
          {FAQS.map((f) => (
            <details
              key={f.q}
              className="group rounded-lg border border-gray-200 bg-white px-5 py-4 open:shadow-sm"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[14.5px] font-medium text-gray-900">
                <span>{f.q}</span>
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[14px] text-gray-500 transition group-open:rotate-45"
                  aria-hidden
                >
                  +
                </span>
              </summary>
              <p className="mt-3 text-[13.5px] leading-relaxed text-gray-600">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
