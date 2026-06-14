export type { PaymentMethodKey as TransactionMethod } from "@kasirmu/types";
import type { PaymentMethodKey as TransactionMethod } from "@kasirmu/types";

export interface LiveTransaction {
  id: string;
  outlet: string;
  kasir: string;
  itemCount: number;
  total: number;
  method: TransactionMethod;
  time: string; // e.g. "14:32"
}

export interface TransactionStats {
  count: number;
  totalOmzet: number;
  pendingCancels: number;
}
