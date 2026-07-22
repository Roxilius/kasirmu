/**
 * Mock Midtrans = PENGGANTI BE (bukan konstanta FE). Memegang pengetahuan protokol Midtrans yang
 * di dunia nyata ada di BE: kredensial, base URL, pemetaan `method → perilaku channel`, fabrikasi
 * instruksi bayar (VA/QR/3DS), dan NORMALISASI status mentah → `pending|paid|failed`.
 * Dipakai saat mock mode (tanpa BE). Saat env BE diisi, bagian ini tak dipakai.
 *
 * KEAMANAN: `serverKey` HANYA boleh dibaca kode server-side (web API route / BE). Simulator di sini
 * TIDAK memakai serverKey (charge palsu) — nilai disimpan agar gateway server-only bisa mengambilnya.
 */
import type {
  MidtransChargeRequest,
  MidtransChargeResult,
  MidtransPaymentStatus,
} from "@kasirmu/types";

/** Client key sandbox bawaan (fallback bila env kosong) — client key memang publik. */
const SANDBOX_CLIENT_KEY = "SB-Mid-client-GXKrdiSx4Xw0qFfA";

/** Akses `process.env` aman lintas-runtime (web/node vs RN tanpa process). */
function envVar(name: string): string | undefined {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return proc?.env?.[name];
}

export const MOCK_MIDTRANS_SANDBOX = {
  environment: "sandbox" as const,
  get clientKey(): string {
    return envVar("MIDTRANS_CLIENT_KEY") ?? SANDBOX_CLIENT_KEY;
  },
  /**
   * SERVER-ONLY — jangan akses dari kode client. TANPA default tertanam (rahasia
   * tidak boleh di repo): kosong → gateway langsung memakai simulator mock;
   * isi `MIDTRANS_SERVER_KEY` untuk memanggil sandbox Midtrans sungguhan.
   */
  get serverKey(): string {
    return envVar("MIDTRANS_SERVER_KEY") ?? "";
  },
};

/** Base URL Core API Midtrans (endpoint Midtrans, bukan BE kita). Dipakai gateway server saat mock. */
export function midtransApiBase(environment: "sandbox" | "production"): string {
  return environment === "production"
    ? "https://api.midtrans.com"
    : "https://api.sandbox.midtrans.com";
}

// ── Pemetaan method domain → perilaku channel (pengetahuan BE/Midtrans) ──
type Behavior = "card" | "va" | "qr";
function behaviorOf(method: string): Behavior {
  const m = method.toLowerCase();
  if (m === "card" || m === "credit_card") return "card";
  if (m === "bank_transfer" || m === "transfer" || m === "va") return "va";
  return "qr"; // qris, ewallet, gopay, shopeepay, dll.
}

// ── Simulator status (in-memory, per-proses) ────────────────────────
/** Jeda sebelum transaksi mock berpindah pending → paid (demo polling). */
const SETTLE_DELAY_MS = 6000;
const charges = new Map<string, { settleAt: number }>();

function vaNumberFor(bank: string): string {
  // Prefix dummy per bank + 10 digit acak (bukan VA nyata). Bank tak dikenal → prefix generik.
  const prefix: Record<string, string> = {
    bca: "39010",
    bni: "98810",
    bri: "26210",
    mandiri: "89010",
    permata: "85210",
  };
  let n = "";
  for (let i = 0; i < 10; i++) n += Math.floor(Math.random() * 10);
  return (prefix[bank.toLowerCase()] ?? "88880") + n;
}

/** QR dummy yang bisa dirender <img>/<Image> (visual saja; bukan QR pembayaran nyata). */
function dummyQrUrl(orderId: string): string {
  return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=KASIRMU-MOCK-${encodeURIComponent(orderId)}`;
}

/** Simulasi charge. Card → langsung paid; VA/QR → pending lalu paid setelah jeda. */
export function mockCharge(req: MidtransChargeRequest): MidtransChargeResult {
  const behavior = behaviorOf(req.method);
  const base: MidtransChargeResult = {
    orderId: req.orderId,
    transactionId: `mock-${req.orderId}`,
    status: "pending",
    grossAmount: req.grossAmount,
    expiryTime: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
  };

  if (behavior === "card") {
    return { ...base, status: "paid" };
  }

  charges.set(req.orderId, { settleAt: Date.now() + SETTLE_DELAY_MS });

  if (behavior === "va") {
    const bank = req.bank ?? "bca";
    return { ...base, vaBank: bank, vaNumber: vaNumberFor(bank) };
  }
  // qr (qris / e-wallet)
  return { ...base, qrImageUrl: dummyQrUrl(req.orderId) };
}

/** Simulasi GET status (ternormalisasi). Settle otomatis setelah jeda agar polling demo berjalan. */
export function mockGetStatus(orderId: string): MidtransPaymentStatus {
  const rec = charges.get(orderId);
  if (!rec) return "pending";
  return Date.now() >= rec.settleAt ? "paid" : "pending";
}
