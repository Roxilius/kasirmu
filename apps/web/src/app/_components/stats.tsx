const STATS: { value: string; label: string }[] = [
  { value: "376+", label: "Owner aktif" },
  { value: "560+", label: "Outlet terdaftar" },
  { value: "1.2 jt", label: "Transaksi/bulan" },
  { value: "4.9★", label: "Rating pengguna" },
];

export function Stats() {
  return (
    <section className="border-y border-gray-100 bg-gray-50/50">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label} className="text-center">
            <div className="text-3xl font-semibold tracking-tight text-gray-900 sm:text-4xl">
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
