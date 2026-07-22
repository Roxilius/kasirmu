// Fakta produk (bukan klaim angka) — netral sampai ada metrik nyata dari BE.
const STATS: { value: string; label: string }[] = [
  { value: "Multi-outlet", label: "Kelola banyak cabang" },
  { value: "Offline-first", label: "Kasir jalan tanpa internet" },
  { value: "Realtime", label: "Laporan & stok terpusat" },
  { value: "Gratis mulai", label: "Tanpa kartu kredit" },
];

export function Stats() {
  return (
    <section className="border-y border-gray-100 bg-gray-50/50">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label} className="text-center">
            <div className="text-2xl font-semibold tracking-tight text-gray-900 sm:text-3xl">
              {s.value}
            </div>
            <div className="mt-1 text-[12px] uppercase tracking-wider text-gray-500">
              {s.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
