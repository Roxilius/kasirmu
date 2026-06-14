/**
 * Tipe domain ADMIN / platform SaaS (DB master): paket, owner/tenant, langganan,
 * pembayaran, invoice, refund, pending action, dashboard platform, config gateway.
 * Dipakai web admin + @kasirmu/mock. (Mobile tidak memakai domain ini.)
 */
import type { BusinessType, OwnerStatus } from "./enums";
import type { MidtransCredentials, MidtransEnvironment } from "./domain";

// Re-export base bersama agar konsumen admin yang lama tetap bisa impor dari domain admin.
export type { MidtransEnvironment };

// ── Paket ───────────────────────────────────────────────────────────
export type PaketName = "Starter" | "Pro" | "Pro Yearly";
export type PaketTier = "starter" | "pro" | "enterprise";
export type PaketStatus = "active" | "draft" | "archived";

export interface Paket {
  id: string;
  code: string; // candidate key, mis. "PKG-PRO"
  tier: PaketTier;
  name: string;
  tagline: string;
  status: PaketStatus;
  priceMonthly: number;
  priceYearly: number;
  trialDays: number;
  maxKasir: number;
  maxOutlet: number;
  maxSku: number;
  features: string[];
  subscriberCount: number;
}

export interface FeatureDefinition {
  key: string;
  label: string;
  description: string;
  category: string;
}

export interface PaketWithMatrix {
  paket: Paket;
  features: FeatureDefinition[];
}

export interface PaketStats {
  totalPakets: number;
  totalSubscribers: number;
  mrrTotal: number;
  mostPopularId: string;
}

export type PaketUpsertInput = Omit<Paket, "id" | "subscriberCount" | "code"> & {
  id?: string;
  code?: string;
};

// ── Owner / Tenant ──────────────────────────────────────────────────
export type TokoStatus = "active" | "maintenance";

export interface Owner {
  id: string;
  name: string;
  email: string;
  business: string;
  biz_type: BusinessType;
  paket: PaketName;
  status: OwnerStatus;
  tokos: number;
  joined: string;
  avatar: string;
  city: string;
  phone: string;
  mrr: number;
  nik?: string;
  trialEnds?: string;
}

export interface Toko {
  id: string;
  name: string;
  address: string;
  kasirs: number;
  status: TokoStatus;
  sales_30d: number;
  txn_30d: number;
}

export interface UserActivityItem {
  time: string;
  event: string;
  detail: string;
  iconName: string;
  color: string;
}

export interface OwnerStats {
  total: number;
  active: number;
  trial: number;
  suspendedOrPastDue: number;
}

export interface OwnerUpsertInput {
  id?: string;
  name: string;
  email: string;
  business: string;
  biz_type: BusinessType;
  city: string;
  phone: string;
  paket: PaketName;
  status: OwnerStatus;
  nik?: string;
  trialEnds?: string;
}

// ── Subscription ────────────────────────────────────────────────────
export type SubscriptionStatus = "active" | "trial" | "past_due" | "cancelled";
export type SubscriptionCycle = "monthly" | "yearly" | "trial";
export type BillingStatus = "paid" | "failed" | "expired";
export type PaymentStatus = "paid" | "failed" | "expired" | "pending";

export interface SubscriptionHistoryItem {
  paket: PaketName;
  period: string;
  amount: number;
  status: PaymentStatus;
  date: string;
}

export interface Subscription {
  id: string;
  subNo: string; // candidate key, mis. "SUB-2026-0001"
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  ownerAvatar: string;
  business: string;
  paket: PaketName;
  status: SubscriptionStatus;
  startDate: string;
  currentPeriod: string;
  nextBilling: string;
  mrr: number;
  cycle: SubscriptionCycle;
  autoRenew: boolean;
  paymentMethod: string;
  totalPaid: number;
  monthsActive: number;
  trialEnds?: string;
  cancelledDate?: string;
  cancelReason?: string;
  yearlyDiscount?: boolean;
  pastDueAmount?: number;
}

export interface BillingHistoryItem {
  invoiceId?: string;
  invoiceNo?: string;
  period: string;
  amount: number;
  status: BillingStatus;
  date: string;
  method: string;
  failReason?: string;
}

export interface ChangeLogItem {
  event: string;
  detail: string;
  date: string;
  actor: string;
}

export interface SubscriptionStats {
  active: number;
  trial: number;
  pastDue: number;
  cancelled: number;
  mrrTotal: number;
}

// ── Payment / Invoice / Refund (platform) ───────────────────────────
export type PaymentTxStatus =
  | "succeeded"
  | "failed"
  | "refunded"
  | "pending"
  | "partially_refunded";
export type PaymentMethodType = "auto_debit" | "card" | "bank_transfer" | "qris" | "ewallet";
export type RefundStatus = "approved" | "pending" | "rejected";
export type FailureReason =
  | "insufficient_funds"
  | "card_declined"
  | "card_expired"
  | "bank_error"
  | "fraud_suspected"
  | "user_cancelled";

export interface PaymentTransaction {
  id: string;
  payNo: string; // candidate key, mis. "PAY-2026-0588"
  invoiceId: string;
  invoiceNo: string;
  subId: string;
  ownerId: string;
  ownerName: string;
  ownerAvatar: string;
  business: string;
  paket: PaketName;
  amount: number;
  status: PaymentTxStatus;
  method: PaymentMethodType;
  methodLabel: string;
  createdAt: string;
  settledAt?: string;
  failureReason?: FailureReason;
  failureMessage?: string;
  attempts: number;
  cycle: SubscriptionCycle;
  refundedAmount?: number;
}

/** Invoice langganan platform (master). Beda dari invoice operasional owner. */
export interface PlatformInvoice {
  id: string;
  invoiceNo: string; // candidate key, mis. "INV-2026-0598"
  ownerId: string;
  subId: string;
  subNo: string;
  ownerName: string;
  ownerEmail: string;
  business: string;
  paket: PaketName;
  amount: number;
  tax: number;
  total: number;
  period: string;
  issuedAt: string;
  dueAt: string;
  status: "paid" | "unpaid" | "overdue" | "refunded" | "partially_refunded";
  paymentMethod: string;
}

export interface Refund {
  id: string;
  refundNo: string; // candidate key, mis. "RFD-2026-0011"
  paymentId: string;
  invoiceId: string;
  amount: number;
  reason: string;
  status: RefundStatus;
  requestedBy: string;
  requestedAt: string;
  processedAt?: string;
}

export interface PaymentStats {
  totalTx: number;
  succeededCount: number;
  failedCount: number;
  refundedCount: number;
  pendingCount: number;
  netRevenue: number;
  failedAmount: number;
  refundedAmount: number;
}

// ── Pending Action ──────────────────────────────────────────────────
export type PriorityLevel = "high" | "medium" | "low";
export type PendingActionType =
  | "failed_payment"
  | "manual_upgrade"
  | "refund_request"
  | "downgrade_request"
  | "dispute";

export interface PendingAction {
  id: string;
  actionNo: string; // candidate key, mis. "PA-2026-0041"
  type: PendingActionType;
  subId: string;
  subNo: string;
  ownerId?: string;
  ownerName: string;
  ownerAvatar: string;
  business: string;
  paket: PaketName;
  reason: string;
  requestedAt: string;
  age: string;
  priority: PriorityLevel;
  amount?: number;
  attempts?: number;
  targetPaket?: PaketName;
  currentPaket?: PaketName;
  proofUrl?: string;
  paidDate?: string;
  disputeId?: string;
}

export interface PendingActionStats {
  total: number;
  highPriority: number;
  avgAgeDays: number;
  outstandingAmount: number;
}

// ── Dashboard platform ──────────────────────────────────────────────
export interface MrrPoint {
  month: string;
  mrr: number;
}

export interface SignupPoint {
  month: string;
  count: number;
}

export interface PaketDistribution {
  name: PaketName | "Trial";
  value: number;
  color: string;
}

export type ActivityType = "upgrade" | "trial" | "payment" | "fail" | "suspend" | "outlet";

export interface RecentActivity {
  id: number;
  owner: string;
  avatar: string;
  bg: string;
  text: string;
  action: string;
  target: string;
  type: ActivityType;
  time: string;
}

export interface DashboardSummary {
  mrr: number;
  ownersActive: number;
  trialUsers: number;
  churnRate: number;
  mrrSeries: MrrPoint[];
  signupSeries: SignupPoint[];
  paketDistribution: PaketDistribution[];
  recentActivity: RecentActivity[];
}

// ── Config gateway pembayaran langganan (platform) ──────────────────
export type SubscriptionPaymentMethod = "bank_transfer" | "qris" | "ewallet" | "card";

export interface PaymentMethodOption {
  method: SubscriptionPaymentMethod;
  label: string;
  enabled: boolean;
}

/** Gateway Midtrans PLATFORM (langganan SaaS; DB master `payment_gateway_config`) = base + serverKeySet. */
export interface MidtransGatewayConfig extends MidtransCredentials {
  serverKeySet?: boolean;
}

export interface PaymentConfig {
  methods: PaymentMethodOption[];
  midtrans: MidtransGatewayConfig;
}

export interface PaymentConfigInput {
  methods: PaymentMethodOption[];
  midtrans: Omit<MidtransGatewayConfig, "serverKeySet">;
}
