import "server-only";
import type { DiscountConfig } from "../types";
import type { PageResponse } from "@/shared/api/response";
import { serverApiGet } from "@/server/server-client";

export interface PromoFilter {
  page: number;
  size: number;
  q?: string;
  isActive?: boolean;
}

export interface PromoScreenView {
  discounts: PageResponse<DiscountConfig>;
}

const EMPTY_PAGE: PageResponse<DiscountConfig> = {
  content: [],
  metadata: {
    page: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
    first: true,
    last: true,
    empty: true,
  },
};

export async function getPromoScreen(filter: PromoFilter): Promise<PromoScreenView> {
  const qs = new URLSearchParams({ page: String(filter.page), size: String(filter.size) });
  if (filter.q) qs.set("q", filter.q);
  if (filter.isActive !== undefined) qs.set("isActive", String(filter.isActive));
  const discounts = await serverApiGet<PageResponse<DiscountConfig>>(`/api/promo?${qs}`);
  return { discounts: discounts ?? EMPTY_PAGE };
}
