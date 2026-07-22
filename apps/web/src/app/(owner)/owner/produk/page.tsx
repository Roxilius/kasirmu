import { requireRolePage } from "@/features/auth/api/guard";
import {
  getProdukScreen,
  type ProdukFilter,
  type ProdukTab,
  type StokView,
} from "@/features/owner/produk/api/views";
import { ProdukView } from "@/features/owner/produk";

const TABS: ProdukTab[] = ["produk", "kategori", "uom", "stok"];

export default async function ProdukPage({
  searchParams,
}: {
  searchParams: Promise<{ [k: string]: string | string[] | undefined }>;
}) {
  await requireRolePage("OWNER");
  const sp = await searchParams;
  const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

  const tab = (TABS.includes(str(sp.tab) as ProdukTab) ? str(sp.tab) : "produk") as ProdukTab;
  const view = (str(sp.view) === "riwayat" ? "riwayat" : "stok") as StokView;

  const filter: ProdukFilter = {
    tab,
    view,
    size: tab === "stok" ? 15 : 10,
    page: Math.max(0, Number(str(sp.page) ?? 0)),
    q: str(sp.q),
    cat: str(sp.cat),
    status: str(sp.status),
    outlet: str(sp.outlet),
  };

  const data = await getProdukScreen(filter);

  return (
    <div>
      <div className="mb-1">
        <h1 className="text-[22px] font-medium text-gray-900">Produk & Stok</h1>
        <p className="text-[13px] text-gray-500">
          Kelola produk, kategori, satuan, dan stok semua outlet
        </p>
      </div>
      <ProdukView initialData={data} />
    </div>
  );
}
