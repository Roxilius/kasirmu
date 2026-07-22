import type { OwnerPackage } from "@/features/owner/outlet/types";

export type InvoiceStatus = "paid" | "failed" | "pending";

export interface Invoice {
  id: string;
  period: string;
  paidAt: string | null;
  amount: number;
  status: InvoiceStatus;
  invoiceNo: string;
}

// ── Pembayaran langganan (semua via payment gateway / Midtrans milik admin) ──
export type SubscriptionPaymentMethod = "bank_transfer" | "qris" | "ewallet" | "card";
/** "auto" = akun terhubung ditagih otomatis tiap periode; "manual" = bayar tiap periode. */
export type RenewalMode = "auto" | "manual";

export interface PaymentMethodOption {
  method: SubscriptionPaymentMethod;
  label: string;
}

/** Instrumen terhubung untuk auto-renewal (ringkasan ter-mask; token disimpan BE). */
export interface SavedInstrument {
  method: SubscriptionPaymentMethod;
  label: string;
}

export interface BillingPreference {
  renewalMode: RenewalMode;
  savedInstrument: SavedInstrument | null;
}

/** Status langganan periode berjalan. past_due = pembayaran/auto-charge gagal, belum diperpanjang. */
export type SubscriptionStatus = "active" | "past_due";

/** Detail paket (dari BE; FE tak hardcode nama/harga/fitur). */
export interface SubscriptionPlan {
  id: OwnerPackage;
  name: string;
  price: number; // per bulan
  features: string[];
}

export interface SubscriptionData {
  activePackage: OwnerPackage;
  /** Diturunkan BE: paket hanya "active" bila pembayaran periode berjalan sukses. */
  status: SubscriptionStatus;
  /** Tanggal perpanjangan (auto) / jatuh tempo (manual) periode berjalan. Maju hanya saat bayar sukses. */
  renewDate: string | null;
  /** Katalog paket (untuk tampilan & upgrade/downgrade). */
  plans: SubscriptionPlan[];
  /** Paket tujuan downgrade yang dijadwalkan berlaku di akhir periode (null = tak ada). */
  pendingDowngrade: OwnerPackage | null;
  invoices: Invoice[];
  /** Metode yang diaktifkan admin (channel di gateway). Owner tak perlu akun gateway. */
  allowedMethods: PaymentMethodOption[];
  billingPreference: BillingPreference;
}

/** Tujuan charge langganan custom (UI in-app, tanpa redirect Snap). */
export type SubscriptionChargePurpose = "upgrade" | "invoice";

/**
 * Input charge langganan dari UI → server action. FE kirim `method` (metode langganan); server yang
 * memetakan ke payment_type Midtrans & menentukan `grossAmount` (paket/invoice) + bank VA.
 */
export interface SubscriptionChargeInput {
  purpose: SubscriptionChargePurpose;
  method: SubscriptionPaymentMethod;
  /** Paket tujuan (purpose "upgrade"). */
  pkg?: OwnerPackage;
  /** Invoice yang dibayar (purpose "invoice"); kosong = invoice tertunda paling baru. */
  invoiceId?: string;
  /** Token kartu hasil tokenisasi client-side (metode card). */
  cardTokenId?: string;
}

/** Kredensial publik Midtrans untuk tokenisasi kartu di browser (host endpoint dari BE/mock). */
export interface MidtransClientInfo {
  clientKey: string;
  apiBaseUrl: string;
  /**
   * true bila dilayani mock BFF: fallback token simulasi ("mock-card-token")
   * diizinkan saat Midtrans.js gagal dimuat (demo offline). BE asli TIDAK
   * mengirim field ini → undefined → fallback terlarang (lempar error).
   */
  allowMockFallback?: boolean;
}
