import "server-only";
import type { MidtransChargeResult, MidtransPaymentStatus, Paket } from "@kasirmu/types";
import type { OwnerPackage } from "@/features/owner/outlet/types";
import type {
  BillingPreference,
  Invoice,
  MidtransClientInfo,
  PaymentMethodOption,
  RenewalMode,
  SubscriptionChargeInput,
  SubscriptionData,
  SubscriptionPaymentMethod,
  SubscriptionPlan,
} from "../types";
import { charge, getStatus, midtransClientApiBase, midtransClientKey } from "./midtrans-gateway";
import {
  MOCK_ACTIVE_PACKAGE,
  MOCK_INVOICES,
  MOCK_RENEW_DATE,
  MOCK_STATUS,
} from "./_mock/langganan";
// Satu sumber kebenaran (mock) = @kasirmu/mock — payment config, katalog paket & fitur platform.
// Dibaca langsung (bukan lintas-feature ke admin); BE asli menyusun ini dari tabel paket yang sama.
// Saat API_BASE_URL diisi, route ini tak dipakai — BE yang menyusun allowedMethods/plans.
import { MOCK_FEATURE_CATALOGUE, MOCK_PAKETS, MOCK_PAYMENT_CONFIG } from "@kasirmu/mock";
import { mockStore } from "@/server/mock-store";

// State mock PERSIST antar-request (lihat mockStore). Default manual: mode auto baru valid
// setelah owner menghubungkan akun (instrumen) lewat gateway.
/** Intent charge tertunda (per orderId) agar status-poll tahu efek yang diterapkan saat lunas. */
interface PendingCharge {
  purpose: SubscriptionChargeInput["purpose"];
  pkg?: OwnerPackage;
  invoiceId?: string;
  applied: boolean;
}

const store = mockStore("langganan", () => ({
  activePackage: MOCK_ACTIVE_PACKAGE as OwnerPackage,
  pendingDowngrade: null as OwnerPackage | null,
  invoices: [...MOCK_INVOICES],
  billingPreference: { renewalMode: "manual", savedInstrument: null } as BillingPreference,
  pendingCharges: {} as Record<string, PendingCharge>,
}));

async function allowedMethods(): Promise<PaymentMethodOption[]> {
  return MOCK_PAYMENT_CONFIG.methods
    .filter((m) => m.enabled)
    .map((m) => ({ method: m.method, label: m.label }));
}

const capLine = (n: number, unit: string) =>
  n < 0 ? `${unit} tak terbatas` : `${n.toLocaleString("id-ID")} ${unit}`;

/**
 * Paket aktif owner (base `Paket` dari katalog BE/mock `MOCK_PAKETS`) — DATA murni; FE tak menyimpan
 * angka limit. Konvensi `-1` = unlimited. Dipakai layar Outlet & Kasir untuk banner kuota.
 */
export async function getActivePaket(): Promise<Paket | null> {
  return MOCK_PAKETS.find((p) => p.tier === store.activePackage) ?? null;
}

/**
 * Katalog paket owner diturunkan dari katalog admin paket (satu sumber kebenaran):
 * nama & harga dari paket; fitur owner-facing dari kapasitas (outlet/kasir/produk) +
 * label fitur (FEATURE_CATALOGUE). BE asli menyusun ini dari tabel paket yang sama.
 */
async function subscriptionPlans(): Promise<SubscriptionPlan[]> {
  const pakets = MOCK_PAKETS;
  const features = MOCK_FEATURE_CATALOGUE;
  const labelOf = (key: string) => features.find((f) => f.key === key)?.label ?? key;
  // Tier yang ditawarkan ke owner = paket berstatus "active" (DATA, bukan subset hardcode FE).
  // BE/produk mengatur ketersediaan lewat status paket (mis. enterprise di-draft bila jalur sales).
  return pakets
    .filter((p) => p.status === "active")
    .sort((a, b) => a.priceMonthly - b.priceMonthly)
    .map((p) => ({
      id: p.tier as OwnerPackage,
      name: p.name,
      price: p.priceMonthly,
      features: [
        capLine(p.maxOutlet, "outlet"),
        capLine(p.maxKasir, "kasir aktif"),
        capLine(p.maxSku, "produk"),
        ...p.features.map(labelOf),
      ],
    }));
}

export async function getSubscription(): Promise<SubscriptionData> {
  return {
    activePackage: store.activePackage,
    status: MOCK_STATUS,
    renewDate: MOCK_RENEW_DATE,
    plans: await subscriptionPlans(),
    pendingDowngrade: store.pendingDowngrade,
    invoices: store.invoices,
    allowedMethods: await allowedMethods(),
    billingPreference: store.billingPreference,
  };
}

/** Aktifkan paket (dipanggil callback gateway setelah upgrade dibayar). Batalkan downgrade tertunda. */
export async function changePackage(pkg: OwnerPackage): Promise<SubscriptionData> {
  store.activePackage = pkg;
  store.pendingDowngrade = null;
  return getSubscription();
}

/** Jadwalkan downgrade berlaku akhir periode (tanpa tagihan). Set null untuk membatalkan. */
export async function scheduleDowngrade(pkg: OwnerPackage | null): Promise<SubscriptionData> {
  store.pendingDowngrade = pkg;
  return getSubscription();
}

export async function setBillingMode(mode: RenewalMode): Promise<SubscriptionData> {
  store.billingPreference = { ...store.billingPreference, renewalMode: mode };
  return getSubscription();
}

/** Hanya kartu/e-wallet yang bisa di-tokenisasi gateway untuk auto-charge. */
const isTokenizable = (m: SubscriptionPaymentMethod) => m === "card" || m === "ewallet";

/**
 * Terapkan hasil penghubungan akun auto-renewal — dipanggil callback gateway (mock) SETELAH
 * owner menyetujui binding di gateway. BE asli mengisi `savedInstrument.label` dari data
 * ter-mask yang dikembalikan gateway (mis. 4 digit terakhir); mock memakai label channel
 * apa adanya — TANPA nomor instrumen palsu.
 */
export async function confirmBinding(method: SubscriptionPaymentMethod): Promise<SubscriptionData> {
  const found = (await allowedMethods()).find((m) => m.method === method);
  if (found && isTokenizable(method)) {
    store.billingPreference = {
      renewalMode: "auto",
      savedInstrument: { method: found.method, label: found.label },
    };
  }
  return getSubscription();
}

// ── Pembayaran custom Midtrans Core API (tanpa redirect Snap) ──────────────

/** Nominal tagihan untuk sebuah intent charge (paket upgrade / invoice tertunda). */
async function grossAmountFor(
  input: SubscriptionChargeInput,
): Promise<{ amount: number; invoiceId?: string }> {
  if (input.purpose === "upgrade") {
    const plans = await subscriptionPlans();
    const plan = plans.find((p) => p.id === input.pkg);
    if (!plan) throw new Error("Paket tujuan tidak ditemukan.");
    return { amount: plan.price };
  }
  // invoice: pilih invoice tertentu, atau yang belum lunas paling baru.
  const target =
    store.invoices.find((i) => i.id === input.invoiceId) ??
    store.invoices.find((i) => i.status !== "paid");
  if (!target) throw new Error("Tidak ada tagihan yang perlu dibayar.");
  return { amount: target.amount, invoiceId: target.id };
}

/**
 * Mulai charge langganan via Core API. Server yang menentukan nominal (anti-tamper), membuat
 * orderId, lalu mencatat intent agar saat status lunas efeknya diterapkan (paket aktif/invoice lunas).
 */
export async function createSubscriptionCharge(
  input: SubscriptionChargeInput,
): Promise<MidtransChargeResult> {
  const { amount, invoiceId } = await grossAmountFor(input);
  const orderId = `sub-${input.purpose}-${crypto.randomUUID()}`;
  store.pendingCharges = {
    ...store.pendingCharges,
    [orderId]: { purpose: input.purpose, pkg: input.pkg, invoiceId, applied: false },
  };
  // FE kirim `method`; gateway (server/BE) memetakan ke payment_type & memilih bank VA.
  return charge({
    orderId,
    grossAmount: amount,
    method: input.method,
    cardTokenId: input.cardTokenId,
  });
}

/** Terapkan efek intent saat pembayaran lunas (idempoten). */
function applyPaidIntent(orderId: string): void {
  const intent = store.pendingCharges[orderId];
  if (!intent || intent.applied) return;
  if (intent.purpose === "upgrade" && intent.pkg) {
    store.activePackage = intent.pkg;
    store.pendingDowngrade = null;
  } else if (intent.purpose === "invoice" && intent.invoiceId) {
    store.invoices = store.invoices.map(
      (inv): Invoice =>
        // ISO string (bukan teks terlokalisasi) — FE memformat sendiri; string lokal
        // membuat `new Date(paidAt)` = Invalid Date di tab tagihan.
        inv.id === intent.invoiceId
          ? { ...inv, status: "paid", paidAt: new Date().toISOString() }
          : inv,
    );
  }
  store.pendingCharges = { ...store.pendingCharges, [orderId]: { ...intent, applied: true } };
}

/** Poll status charge (ternormalisasi). Saat "paid", terapkan efek (paket/invoice) lalu balik status. */
export async function getSubscriptionPaymentStatus(
  orderId: string,
): Promise<MidtransPaymentStatus> {
  const status = await getStatus(orderId);
  if (status === "paid") applyPaidIntent(orderId);
  return status;
}

/**
 * Hubungkan akun auto-renewal (kartu/e-wallet) via UI custom — TANPA charge & tanpa redirect Snap.
 * Kartu: `cardTokenId` hasil tokenisasi client-side (BE asli `save_token_id`); e-wallet: account
 * linking (mock = langsung sukses). Menyimpan instrumen ter-mask via confirmBinding.
 */
export async function connectAutoRenewal(
  method: SubscriptionPaymentMethod,
): Promise<SubscriptionData> {
  return confirmBinding(method);
}

/** Cari invoice by nomor (dipakai route PDF invoice mock). */
export async function getInvoiceByNo(invoiceNo: string): Promise<Invoice | null> {
  return store.invoices.find((i) => i.invoiceNo === invoiceNo) ?? null;
}

export function getMidtransClientInfo(): MidtransClientInfo {
  // allowMockFallback: file ini hanya berjalan sebagai mock BFF (saat API_BASE_URL
  // terisi, route lokal tak pernah dilewati) → token simulasi aman diizinkan.
  return {
    clientKey: midtransClientKey(),
    apiBaseUrl: midtransClientApiBase(),
    allowMockFallback: true,
  };
}
