import "server-only";
import type { DiscountConfig, DiscountFormValues } from "../types";
import { MOCK_DISCOUNTS } from "./_mock/promo";
import { mockStore, setAll } from "@/server/mock-store";

const store = mockStore("owner:promo", () => ({ discounts: [...MOCK_DISCOUNTS] }));
const discounts = store.discounts;

export async function getDiscounts(): Promise<DiscountConfig[]> {
  return discounts;
}

export async function createDiscount(data: DiscountFormValues): Promise<DiscountConfig> {
  const discount: DiscountConfig = { ...data, id: crypto.randomUUID() };
  setAll(discounts, [...discounts, discount]);
  return discount;
}

export async function updateDiscount(
  id: string,
  data: Partial<Omit<DiscountConfig, "id">>,
): Promise<DiscountConfig | null> {
  const idx = discounts.findIndex((d) => d.id === id);
  if (idx === -1) return null;
  const updated = { ...discounts[idx], ...data };
  setAll(
    discounts,
    discounts.map((d) => (d.id === id ? updated : d)),
  );
  return updated;
}

export async function deleteDiscount(id: string): Promise<boolean> {
  const before = discounts.length;
  setAll(
    discounts,
    discounts.filter((d) => d.id !== id),
  );
  return discounts.length < before;
}
