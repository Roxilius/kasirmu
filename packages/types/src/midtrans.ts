/**
 * Tipe wire Midtrans (UI pembayaran custom, TANPA redirect Snap) — FE↔BE. MURNI TIPE.
 *
 * Desain: FE TIDAK mengenal katalog channel Midtrans. FE mengirim `method` (kunci metode domain,
 * mis. PaymentMethodKey POS atau metode langganan) lalu BE/mock yang memetakan ke `payment_type`
 * Midtrans. FE merender berdasarkan BENTUK hasil (`vaNumber`/`qrImageUrl`/`redirectUrl3ds`) dan
 * status yang sudah DINORMALISASI (`pending|paid|failed`) — bukan status mentah Midtrans.
 */

/** Status pembayaran ternormalisasi (server/mock yang menerjemahkan dari status mentah Midtrans). */
export type MidtransPaymentStatus = "pending" | "paid" | "failed";

/**
 * Request charge (FE→server). `method` = kunci metode domain (BE memetakan ke payment_type).
 * `bank` = kode bank VA dari setting owner (opsional). `cardTokenId` = hasil tokenisasi client-side.
 * `grossAmount` = integer rupiah.
 */
export interface MidtransChargeRequest {
  orderId: string;
  grossAmount: number;
  method: string;
  bank?: string;
  cardTokenId?: string;
  saveCard?: boolean;
}

/**
 * Hasil charge (server→FE). FE merender by-shape: `vaNumber`+`vaBank` (VA), `qrImageUrl`/`deeplinkUrl`
 * (QRIS/e-wallet), atau `redirectUrl3ds` (kartu 3DS di iframe/WebView). `status` sudah ternormalisasi.
 */
export interface MidtransChargeResult {
  orderId: string;
  transactionId: string;
  status: MidtransPaymentStatus;
  grossAmount: number;
  vaNumber?: string;
  vaBank?: string;
  qrImageUrl?: string;
  deeplinkUrl?: string;
  redirectUrl3ds?: string;
  /** ISO 8601 waktu kedaluwarsa instruksi bayar (VA/QRIS). */
  expiryTime?: string;
}

/**
 * Kredensial Midtrans aman-FE (TANPA serverKey) — di-sync ke mobile / di-expose ke client web.
 * `apiBaseUrl` = endpoint Midtrans untuk tokenisasi kartu client-side, DISEDIAKAN BE/mock (FE tak
 * menurunkan URL sendiri). `clientKey` publik untuk Midtrans.js / `/v2/token`.
 */
export interface MidtransPublicConfig {
  enabled: boolean;
  apiBaseUrl: string;
  clientKey: string;
}
