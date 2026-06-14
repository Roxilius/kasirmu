import type { Discount } from "@kasirmu/types";
import { ID_DISC_BULK, ID_DISC_HAPPY, ID_DISC_MEMBER } from "./ids/owner";

export const MOCK_DISCOUNTS: Discount[] = [
  {
    id: ID_DISC_MEMBER,
    name: "Diskon Member",
    type: "percentage",
    value: 10,
    minPurchase: 0,
    isActive: true,
  },
  {
    id: ID_DISC_HAPPY,
    name: "Promo Happy Hour",
    type: "percentage",
    value: 15,
    minPurchase: 50_000,
    isActive: false,
  },
  {
    id: ID_DISC_BULK,
    name: "Diskon Pembelian Besar",
    type: "fixed",
    value: 10_000,
    minPurchase: 100_000,
    isActive: true,
  },
];
