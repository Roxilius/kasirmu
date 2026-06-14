"use client";
import {
  ArrowLeft,
  Calendar,
  ChevronDown,
  Info,
  KeyRound,
  Mail,
  MapPin,
  MessageCircle,
  Pencil,
  Phone,
} from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { PaketBadge, StatusBadge } from "@/features/admin/shared/components/badges";
import { useBreadcrumbLabel } from "@/features/admin/shared/components/breadcrumb-context";
import {
  resetOwnerPasswordAction,
  setOwnerStatusAction,
} from "@/features/admin/users/actions";
import type { OwnerDetailView } from "@/features/admin/users/api/views";
import {
  BRAND,
  BRAND_DARK,
  BRAND_LIGHT,
  ERR,
  ERR_BG,
  INFO,
  INFO_BG,
  WARN,
  WARN_BG,
  COLORS,
} from "@/shared/lib/theme";
import { fmtRp } from "@/shared/lib/format";
import type { Owner, Subscription } from "@kasirmu/types";
import { OwnerAccount } from "./owner-account";
import { OwnerActivity } from "./owner-activity";
import { OwnerOverview } from "./owner-overview";
import { OwnerPaymentHistory, type PaymentRow, OwnerSubscriptionCard } from "./owner-subscription";
import { ResetPasswordModal } from "./reset-password-modal";

export function UserDetailView({ initialData }: { initialData: OwnerDetailView }) {
  const { owner, tokos, subscription, billingHistory, subscriptionHistory, activity } = initialData;
  const [resetOpen, setResetOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [busy, startTransition] = useTransition();

  useBreadcrumbLabel(owner.id, owner.business);

  function handleSetStatus(status: "active" | "suspended") {
    startTransition(async () => {
      await setOwnerStatusAction(owner, status);
    });
  }

  const fallbackTokos =
    tokos.length > 0
      ? tokos
      : [
          {
            id: `${owner.id}-toko-1`,
            name: owner.business,
            address: owner.city,
            kasirs: 1,
            status: "active" as const,
            sales_30d: 0,
            txn_30d: 0,
          },
        ];

  // Riwayat pembayaran: utamakan billing history asli (punya no. invoice + metode),
  // jatuh ke subscription-history, lalu placeholder dari data owner bila keduanya kosong.
  let paymentRows: PaymentRow[];
  if (billingHistory.length > 0) {
    paymentRows = billingHistory.map((b) => ({
      date: b.date,
      invoice: b.invoiceNo,
      paket: subscription?.paket ?? owner.paket,
      amount: b.amount,
      status: b.status,
    }));
  } else if (subscriptionHistory.length > 0) {
    paymentRows = subscriptionHistory.map((h) => ({
      date: h.date,
      paket: h.paket,
      amount: h.amount,
      status: h.status,
    }));
  } else {
    paymentRows = [
      {
        date: owner.joined,
        paket: owner.paket,
        amount: owner.mrr,
        status: owner.status === "past_due" ? "failed" : "paid",
      },
    ];
  }

  const note = buildInternalNote(owner, subscription, fallbackTokos.length);

  return (
    <div>
      <Link
        href="/admin/users"
        className="flex items-center gap-1 text-[12px] text-gray-500 hover:text-gray-900 mb-3"
      >
        <ArrowLeft size={13} />
        Kembali ke daftar Owner
      </Link>

      {/* Header gradient */}
      <div
        className="rounded-xl shadow-sm p-5 mb-3 text-white"
        style={{ backgroundImage: `linear-gradient(135deg, ${BRAND}, ${BRAND_DARK})` }}
      >
        <div className="flex flex-col md:flex-row md:items-start gap-4">
          <div className="flex items-start gap-4 flex-1 min-w-0">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-[20px] font-semibold shrink-0 bg-white/15 ring-1 ring-white/25">
              {owner.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-[20px] font-semibold">{owner.name}</h2>
                <StatusBadge status={owner.status} />
                <PaketBadge paket={owner.paket} />
              </div>
              <div className="flex items-center gap-x-4 gap-y-1.5 mt-2 text-[12px] text-white/85 flex-wrap">
                <span className="flex items-center gap-1.5">
                  <Mail size={12} className="text-white/70" />
                  {owner.email}
                </span>
                <span className="flex items-center gap-1.5">
                  <Phone size={12} className="text-white/70" />
                  {owner.phone}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin size={12} className="text-white/70" />
                  {owner.city}
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar size={12} className="text-white/70" />
                  Bergabung {owner.joined}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={`mailto:${owner.email}`}
              className="flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium text-white border border-white/30 rounded-lg transition hover:bg-white/10"
            >
              <MessageCircle size={14} />
              Kontak
            </a>
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-1.5 px-3 py-2 text-[12px] font-medium rounded-lg bg-white transition hover:opacity-90"
                style={{ color: BRAND_DARK }}
              >
                Action
                <ChevronDown size={14} />
              </button>
              {menuOpen && (
                <>
                  <button
                    type="button"
                    aria-label="Tutup menu"
                    className="fixed inset-0 z-10 cursor-default"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-full mt-1 z-20 w-44 bg-white border border-gray-200 rounded-lg shadow-lg py-1 text-gray-700">
                    <Link
                      href={`/admin/users/${owner.id}/edit`}
                      className="flex items-center gap-2 px-3 py-2 text-[12.5px] hover:bg-gray-50"
                      onClick={() => setMenuOpen(false)}
                    >
                      <Pencil size={13} />
                      Edit Owner
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setResetOpen(true);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-[12.5px] text-left hover:bg-gray-50"
                    >
                      <KeyRound size={13} />
                      Reset Password
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Single-page grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div className="lg:col-span-2 space-y-3">
          <OwnerOverview owner={owner} tokos={fallbackTokos} />
          <OwnerPaymentHistory rows={paymentRows} />
        </div>

        <div className="space-y-3">
          <OwnerSubscriptionCard
            owner={owner}
            subscription={subscription}
            busy={busy}
            onSetStatus={handleSetStatus}
          />
          <div
            className="rounded-xl p-4 text-[12px] border"
            style={{ background: note.bg, color: note.color, borderColor: note.border }}
          >
            <div className="flex items-center gap-1.5 font-semibold mb-1">
              <Info size={13} />
              Catatan internal
            </div>
            <div className="text-[11.5px] leading-relaxed">{note.text}</div>
          </div>
        </div>
      </div>

      {/* Tambahan full-width */}
      <div className="grid grid-cols-1 gap-3 mt-3">
        <OwnerAccount owner={owner} />
        <OwnerActivity activity={activity} />
      </div>

      {resetOpen && (
        <ResetPasswordModal
          ownerName={owner.name}
          onConfirm={() => resetOwnerPasswordAction(owner.id)}
          onClose={() => setResetOpen(false)}
        />
      )}
    </div>
  );
}

interface InternalNote {
  bg: string;
  color: string;
  border: string;
  text: string;
}

/** Catatan internal diturunkan dari kondisi nyata owner & langganannya. */
function buildInternalNote(
  owner: Owner,
  subscription: Subscription | null,
  outletCount: number,
): InternalNote {
  if (owner.status === "past_due") {
    const amount = subscription?.pastDueAmount ?? owner.mrr;
    return {
      bg: ERR_BG,
      color: ERR,
      border: COLORS.roseSoft,
      text: `Pembayaran tertunggak${amount ? ` sebesar ${fmtRp(amount)}` : ""}. Segera tindak lanjuti penagihan sebelum akun otomatis di-suspend.`,
    };
  }

  if (owner.status === "suspended") {
    return {
      bg: COLORS.gray100,
      color: COLORS.gray600,
      border: COLORS.gray200,
      text: "Akun sedang di-suspend. Aktifkan kembali setelah konfirmasi pembayaran atau penyelesaian kendala.",
    };
  }

  if (owner.status === "trial") {
    return {
      bg: WARN_BG,
      color: WARN,
      border: COLORS.goldSoft,
      text: `Masa trial${owner.trialEnds ? ` berakhir ${owner.trialEnds}` : ""}. Dorong upgrade ke paket berbayar sebelum auto-downgrade ke mode terbatas.`,
    };
  }

  // Owner aktif dengan banyak outlet di paket entry-level → peluang upsell.
  if (owner.paket === "Starter" && outletCount >= 3) {
    return {
      bg: INFO_BG,
      color: INFO,
      border: COLORS.skySoft,
      text: `Owner punya ${outletCount} outlet di paket Starter — potensi upgrade ke Pro. Pertimbangkan follow-up sales call.`,
    };
  }

  return {
    bg: BRAND_LIGHT,
    color: BRAND_DARK,
    border: COLORS.mint,
    text: `Langganan sehat${subscription?.autoRenew ? ", auto-renew aktif" : ""}. Tidak ada tindakan yang dibutuhkan saat ini.`,
  };
}
