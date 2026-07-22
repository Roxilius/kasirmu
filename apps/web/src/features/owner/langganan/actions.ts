"use server";

import { revalidatePath } from "next/cache";
import type { MidtransChargeResult, MidtransPaymentStatus } from "@kasirmu/types";
import type { OwnerPackage } from "@/features/owner/outlet/types";
import type {
  MidtransClientInfo,
  RenewalMode,
  SubscriptionChargeInput,
  SubscriptionPaymentMethod,
} from "./types";
import { serverApiGet, serverApiGetFile, serverApiSend } from "@/server/server-client";

const SCREEN_PATH = "/owner/langganan";

/**
 * Mulai pembayaran langganan (upgrade/invoice) via UI custom Midtrans — balik instruksi bayar
 * (VA/QR/3DS), BUKAN redirect Snap. Nominal & orderId ditentukan server.
 */
export async function chargeSubscriptionAction(
  input: SubscriptionChargeInput,
): Promise<MidtransChargeResult> {
  const resp = await serverApiSend<MidtransChargeResult>(
    "/api/subscription/checkout",
    "POST",
    input,
  );
  if (!resp.success || !resp.data) throw new Error(resp.message || "Gagal memulai pembayaran.");
  return resp.data;
}

/** Poll status pembayaran. Saat lunas, server menerapkan efek (paket aktif/invoice lunas). */
export async function pollSubscriptionStatusAction(
  orderId: string,
): Promise<MidtransPaymentStatus> {
  const data = await serverApiGet<{ status: MidtransPaymentStatus }>(
    `/api/subscription/payment-status?orderId=${encodeURIComponent(orderId)}`,
  );
  if (!data) throw new Error("Gagal memeriksa status pembayaran.");
  // Saat lunas, refresh data layar (paket/invoice ter-update di server).
  revalidatePath(SCREEN_PATH);
  return data.status;
}

/** clientKey publik untuk tokenisasi kartu di browser. */
export async function getMidtransClientInfoAction(): Promise<MidtransClientInfo> {
  const data = await serverApiGet<MidtransClientInfo>("/api/subscription/client-key");
  if (!data) throw new Error("Gagal memuat konfigurasi pembayaran.");
  return data;
}

/**
 * Unduh PDF invoice — file DIBUAT server (mock BFF sekarang; BE asli via
 * `GET /subscription/invoices/{invoiceNo}/pdf` saat env diisi). FE hanya menerima
 * bytes (base64) lalu menyimpannya sebagai file.
 */
export async function downloadInvoicePdfAction(
  invoiceNo: string,
): Promise<{ base64: string; contentType: string }> {
  const file = await serverApiGetFile(
    `/api/subscription/invoices/${encodeURIComponent(invoiceNo)}/pdf`,
  );
  if (!file) throw new Error("Gagal mengunduh invoice.");
  return file;
}

/** Jadwalkan DOWNGRADE (tanpa tagihan) — berlaku akhir periode. */
export async function scheduleDowngradeAction(pkg: OwnerPackage): Promise<void> {
  const resp = await serverApiSend("/api/subscription/downgrade", "POST", { pkg });
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

/** Batalkan downgrade terjadwal. */
export async function cancelDowngradeAction(): Promise<void> {
  const resp = await serverApiSend("/api/subscription/downgrade", "DELETE");
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

export async function setRenewalModeAction(mode: RenewalMode): Promise<void> {
  const resp = await serverApiSend("/api/subscription/billing-preference", "PUT", { mode });
  if (!resp.success) throw new Error(resp.message);
  revalidatePath(SCREEN_PATH);
}

/**
 * Hubungkan akun auto-renewal (kartu/e-wallet) via UI custom (tanpa redirect Snap). Kartu sudah
 * ditokenisasi client-side; server menyimpan instrumen ter-mask via confirmBinding.
 */
export async function connectAutoRenewalAction(method: SubscriptionPaymentMethod): Promise<void> {
  const resp = await serverApiSend("/api/subscription/payment-method", "POST", { method });
  if (!resp.success) throw new Error(resp.message || "Gagal menghubungkan akun.");
  revalidatePath(SCREEN_PATH);
}
