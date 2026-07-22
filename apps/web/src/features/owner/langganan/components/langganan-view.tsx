"use client";

import { FileText, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { COLORS, BRAND_DARK, BRAND_LIGHT } from "@/shared/lib/theme";
import { useUrlTab } from "@/shared/hooks/use-url-tab";
import type { OwnerPackage } from "@/features/owner/outlet/types";
import { cancelDowngradeAction, scheduleDowngradeAction, setRenewalModeAction } from "../actions";
import type { RenewalMode, SubscriptionPaymentMethod } from "../types";
import type { LanggananScreenView } from "../api/views";
import { SubscriptionTab } from "./subscription-tab";
import { BillingTab } from "./billing-tab";
import { MidtransCheckoutModal, type CheckoutIntent } from "./midtrans-checkout-modal";

const TABS = [
  { id: "subscription", label: "Paket Langganan", icon: Zap },
  { id: "billing", label: "Tagihan", icon: FileText },
] as const;

type Tab = (typeof TABS)[number]["id"];
const TAB_IDS = TABS.map((t) => t.id);

export function LanggananView({ initialData }: { initialData: LanggananScreenView }) {
  const router = useRouter();
  const [tab, setTab] = useUrlTab<Tab>(TAB_IDS, "subscription");
  const [intent, setIntent] = useState<CheckoutIntent | null>(null);

  const planPrice = (pkg: OwnerPackage) => initialData.plans.find((p) => p.id === pkg)?.price ?? 0;
  const planName = (pkg: OwnerPackage) => initialData.plans.find((p) => p.id === pkg)?.name ?? "—";

  // Upgrade → modal pembayaran custom (purpose "upgrade").
  const upgrade = (pkg: OwnerPackage) =>
    setIntent({
      kind: "charge",
      purpose: "upgrade",
      title: `Upgrade ke paket ${planName(pkg)}`,
      amount: planPrice(pkg),
      pkg,
    });

  // Bayar tagihan → modal (invoice tertentu, atau periode berjalan = harga paket aktif).
  const pay = (invoiceId?: string) => {
    const inv = invoiceId ? initialData.invoices.find((i) => i.id === invoiceId) : undefined;
    setIntent({
      kind: "charge",
      purpose: "invoice",
      title: "Bayar Tagihan Langganan",
      amount: inv?.amount ?? planPrice(initialData.activePackage),
      invoiceId,
    });
  };

  // Hubungkan akun auto-renewal → modal binding (kartu/e-wallet).
  const connect = (method: SubscriptionPaymentMethod) =>
    setIntent({
      kind: "binding",
      method: method === "card" ? "card" : "ewallet",
      title: `Hubungkan ${method === "card" ? "Kartu" : "E-Wallet"}`,
    });

  const scheduleDowngrade = async (pkg: OwnerPackage) => {
    await scheduleDowngradeAction(pkg);
    router.refresh();
  };

  const cancelDowngrade = async () => {
    await cancelDowngradeAction();
    router.refresh();
  };

  const setRenewalMode = async (mode: RenewalMode) => {
    await setRenewalModeAction(mode);
    router.refresh();
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-5">
        <h1 className="text-[20px] font-semibold text-gray-900">Langganan & Tagihan</h1>
        <p className="text-[13px] text-gray-500 mt-0.5">
          Kelola paket langganan dan lihat riwayat tagihan bisnis Anda.
        </p>
      </div>

      <div className="flex gap-1 mb-6 border-b border-gray-200">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className="flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium border-b-2 -mb-px transition whitespace-nowrap"
            style={
              tab === id
                ? {
                    borderColor: COLORS.brand,
                    color: BRAND_DARK,
                    background: BRAND_LIGHT,
                    borderRadius: "6px 6px 0 0",
                  }
                : { borderColor: "transparent", color: COLORS.gray500 }
            }
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {tab === "subscription" && (
        <SubscriptionTab
          plans={initialData.plans}
          activePackage={initialData.activePackage}
          pendingDowngrade={initialData.pendingDowngrade}
          renewDate={initialData.renewDate}
          onUpgrade={upgrade}
          onScheduleDowngrade={scheduleDowngrade}
          onCancelDowngrade={cancelDowngrade}
        />
      )}
      {tab === "billing" && (
        <BillingTab
          activePackage={initialData.activePackage}
          plans={initialData.plans}
          status={initialData.status}
          renewDate={initialData.renewDate}
          invoices={initialData.invoices}
          allowedMethods={initialData.allowedMethods}
          billingPreference={initialData.billingPreference}
          onSetRenewalMode={setRenewalMode}
          onConnect={connect}
          onPay={pay}
        />
      )}

      {intent && (
        <MidtransCheckoutModal
          intent={intent}
          allowedMethods={initialData.allowedMethods}
          onClose={() => setIntent(null)}
          onDone={() => {
            setIntent(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}
