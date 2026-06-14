import type { Transaction } from "@kasirmu/types";

/**
 * View-type transaksi sisi DEVICE (mobile POS). Base `Transaction` (@kasirmu/types) = shape
 * kanonik/server; di sini ditambah field device-local (offline & tampilan POS) TANPA mencemari
 * tipe kanonik. Selaras domain-layering.md #3 (device-local = mobile view, bukan augmentasi global).
 *
 * Item transaksi memakai base `TransactionItem` langsung (termasuk `note` snapshot) — tidak ada
 * field item device-local lagi (`image` produk tidak disnapshot ke transaksi).
 */
export type PosTransaction = Transaction & {
  clientTxnId?: string;
  cashReceived?: number;
  change?: number;
  cashier?: string;
  credit?: boolean;
  synced?: boolean;
  /** Referensi pembayaran Midtrans (bila metode pakai UI custom Midtrans). */
  midtransOrderId?: string;
  midtransTransactionId?: string;
  midtransStatus?: string;
};

/** Hasil charge Midtrans yang sudah lunas, diteruskan ke processPayment sebagai snapshot. */
export interface MidtransPaymentRef {
  orderId: string;
  transactionId: string;
  status: string;
}
