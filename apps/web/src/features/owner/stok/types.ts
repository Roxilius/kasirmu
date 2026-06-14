import type { StockOutReason } from "@kasirmu/types";

export type StockAlertLevel = "low" | "critical";

export interface StockInItem {
  productId: string;
  productName: string;
  variantId: string;
  variantName: string;
  qty: number;
  hargaBeli: number;
  qtyDisplay?: number;
  unitDisplay?: string;
}

export interface StockOutItem {
  productId: string;
  productName: string;
  variantId: string;
  variantName: string;
  qty: number;
  reason: StockOutReason;
}



export interface StockAlertItem {
  id: string;
  product: string;
  variant?: string;
  outlet: string;
  currentStock: number;
  minStock: number;
  unit: string;
  level: StockAlertLevel;
}
