import "server-only";
import { MOCK_MIDTRANS_SANDBOX, midtransApiBase, mockCharge, mockGetStatus } from "@kasirmu/mock";
import type {
  MidtransChargeRequest,
  MidtransChargeResult,
  MidtransEnvironment,
  MidtransPaymentStatus,
} from "@kasirmu/types";
import type { SubscriptionPaymentMethod } from "../types";

/**
 * Gateway Midtrans SERVER-ONLY (pengganti BE saat mock). MEMEGANG protokol Midtrans: pemetaan
 * metode langganan → payment_type, base URL, dan NORMALISASI status mentah → pending|paid|failed.
 * Charge pakai Basic-Auth `serverKey` (TAK PERNAH dikirim ke client). Bila Core API tak terjangkau /
 * `MIDTRANS_MOCK=1`, jatuh ke simulator `@kasirmu/mock`. Saat env BE diisi, lapisan ini diganti BE.
 */

function isForcedMock(): boolean {
  return process.env.MIDTRANS_MOCK === "1";
}

function environment(): MidtransEnvironment {
  return process.env.MIDTRANS_ENV === "production"
    ? "production"
    : MOCK_MIDTRANS_SANDBOX.environment;
}

function authHeader(): string {
  const key = MOCK_MIDTRANS_SANDBOX.serverKey; // server-only getter (env → fallback sandbox)
  return "Basic " + Buffer.from(`${key}:`).toString("base64");
}

/** Metode langganan → payment_type Midtrans (pengetahuan protokol = milik server/BE). */
function paymentTypeOf(method: SubscriptionPaymentMethod): string {
  switch (method) {
    case "card":
      return "credit_card";
    case "qris":
      return "qris";
    case "bank_transfer":
      return "bank_transfer";
    case "ewallet":
      return "gopay";
  }
}

/** Normalisasi transaction_status mentah Midtrans → status FE. */
function normalizeStatus(raw: string | undefined): MidtransPaymentStatus {
  if (raw === "settlement" || raw === "capture") return "paid";
  if (raw === "deny" || raw === "cancel" || raw === "expire" || raw === "failure") return "failed";
  return "pending";
}

/** Bentuk body Core API per payment_type. */
function buildChargeBody(req: MidtransChargeRequest): Record<string, unknown> {
  const transaction_details = { order_id: req.orderId, gross_amount: req.grossAmount };
  const paymentType = paymentTypeOf(req.method as SubscriptionPaymentMethod);
  switch (paymentType) {
    case "credit_card":
      return {
        payment_type: "credit_card",
        transaction_details,
        credit_card: {
          token_id: req.cardTokenId,
          authentication: true,
          save_token_id: req.saveCard ?? false,
        },
      };
    case "bank_transfer":
      return {
        payment_type: "bank_transfer",
        transaction_details,
        bank_transfer: { bank: req.bank ?? "bca" },
      };
    case "qris":
      return { payment_type: "qris", transaction_details, qris: { acquirer: "gopay" } };
    default:
      return { payment_type: "gopay", transaction_details, gopay: { enable_callback: false } };
  }
}

interface MidtransRaw {
  transaction_id?: string;
  transaction_status?: string;
  order_id?: string;
  redirect_url?: string;
  permata_va_number?: string;
  va_numbers?: { bank: string; va_number: string }[];
  actions?: { name: string; url: string }[];
  expiry_time?: string;
}

/** Map respons mentah Core API → MidtransChargeResult (camelCase, status ternormalisasi). */
function parseCharge(req: MidtransChargeRequest, raw: MidtransRaw): MidtransChargeResult {
  const result: MidtransChargeResult = {
    orderId: raw.order_id ?? req.orderId,
    transactionId: raw.transaction_id ?? req.orderId,
    status: normalizeStatus(raw.transaction_status),
    grossAmount: req.grossAmount,
    expiryTime: raw.expiry_time,
  };
  if (raw.permata_va_number) {
    result.vaBank = "permata";
    result.vaNumber = raw.permata_va_number;
  } else if (raw.va_numbers?.length) {
    result.vaBank = raw.va_numbers[0].bank;
    result.vaNumber = raw.va_numbers[0].va_number;
  }
  if (raw.redirect_url) result.redirectUrl3ds = raw.redirect_url;
  const qr = raw.actions?.find((a) => a.name === "generate-qr-code");
  if (qr) result.qrImageUrl = qr.url;
  const deeplink = raw.actions?.find((a) => a.name === "deeplink-redirect");
  if (deeplink) result.deeplinkUrl = deeplink.url;
  return result;
}

export async function charge(req: MidtransChargeRequest): Promise<MidtransChargeResult> {
  if (isForcedMock()) return mockCharge(req);
  if (!MOCK_MIDTRANS_SANDBOX.serverKey) {
    // Tanpa MIDTRANS_SERVER_KEY (tidak lagi tertanam di repo) panggilan sandbox pasti 401 →
    // langsung simulator agar demo tetap jalan tanpa error request sia-sia.
    console.warn("[midtrans] MIDTRANS_SERVER_KEY kosong — memakai simulator mock.");
    return mockCharge(req);
  }
  try {
    const res = await fetch(`${midtransApiBase(environment())}/v2/charge`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: authHeader(),
      },
      body: JSON.stringify(buildChargeBody(req)),
    });
    const raw = (await res.json()) as MidtransRaw;
    if (!res.ok) throw new Error(`Midtrans charge ${res.status}`);
    return parseCharge(req, raw);
  } catch (err) {
    console.warn("[midtrans] charge gagal, fallback mock:", err);
    return mockCharge(req);
  }
}

export async function getStatus(orderId: string): Promise<MidtransPaymentStatus> {
  if (isForcedMock()) return mockGetStatus(orderId);
  // Tanpa server key → simulator (tanpa warn: dipanggil berulang oleh poll status).
  if (!MOCK_MIDTRANS_SANDBOX.serverKey) return mockGetStatus(orderId);
  try {
    const res = await fetch(
      `${midtransApiBase(environment())}/v2/${encodeURIComponent(orderId)}/status`,
      {
        headers: { Accept: "application/json", Authorization: authHeader() },
      },
    );
    const raw = (await res.json()) as MidtransRaw;
    if (!res.ok) throw new Error(`Midtrans status ${res.status}`);
    return normalizeStatus(raw.transaction_status);
  } catch (err) {
    console.warn("[midtrans] status gagal, fallback mock:", err);
    return mockGetStatus(orderId);
  }
}

/** clientKey publik untuk tokenisasi kartu di FE (aman dikirim ke browser). */
export function midtransClientKey(): string {
  return MOCK_MIDTRANS_SANDBOX.clientKey;
}

export function midtransEnvironment(): MidtransEnvironment {
  return environment();
}

/** Host endpoint Midtrans untuk tokenisasi kartu client-side (disediakan ke FE). */
export function midtransClientApiBase(): string {
  return midtransApiBase(environment());
}
