import type { ProdukScreenView } from "../api/views";
import { ProdukTabs } from "./produk-tabs";

export function ProdukView({ initialData }: { initialData: ProdukScreenView }) {
  return (
    <div>
      <ProdukTabs data={initialData} />
    </div>
  );
}
