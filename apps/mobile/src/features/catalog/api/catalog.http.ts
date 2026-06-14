import { productSchema, deltaResponseSchema } from "@kasirmu/contracts";
import { apiFetch } from "@/src/services/http/client";

const productDelta = deltaResponseSchema(productSchema);

/** Katalog granular (BE per-resource): pull delta produk. */
export const catalogApi = {
  pullProducts: (since: string | null) =>
    apiFetch(
      `/products${since ? `?since=${encodeURIComponent(since)}` : ""}`,
      productDelta,
    ),
};
