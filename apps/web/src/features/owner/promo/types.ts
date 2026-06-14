export type DiscountType = "percentage" | "fixed";

export type { Discount as DiscountConfig } from "@kasirmu/types";

export interface DiscountFormValues {
  name: string;
  type: DiscountType;
  value: number;
  minPurchase: number;
  isActive: boolean;
}
