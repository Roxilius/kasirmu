"use client";

import { CreditCard, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useUrlTab } from "@/shared/hooks/use-url-tab";
import { COLORS, BRAND_LIGHT } from "@/shared/lib/theme";
import { savePaymentMethodsAction, saveBusinessSettingsAction } from "../actions";
import type { SettingScreenData } from "../api/views";
import { ProfileTab } from "./profile-tab";
import { PaymentTaxTab } from "./payment-tax-tab";

const TABS = [
  { id: "profile", label: "Profil Bisnis", icon: User },
  { id: "payment_tax", label: "Pembayaran & Pajak", icon: CreditCard },
] as const;

type Tab = (typeof TABS)[number]["id"];
const TAB_IDS = TABS.map((t) => t.id);

export function SettingView({ data }: { data: SettingScreenData }) {
  const router = useRouter();
  const [tab, setTab] = useUrlTab<Tab>(TAB_IDS, "profile");

  if (!data || !data.business) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <p className="text-[13px] text-gray-400">Gagal memuat pengaturan.</p>
      </div>
    );
  }

  const refresh = () => router.refresh();

  const saveBusinessSettings = async (patch: Partial<SettingScreenData["business"]>) => {
    await saveBusinessSettingsAction(patch!);
    refresh();
  };
  const savePaymentMethods = async (m: SettingScreenData["paymentMethods"]) => {
    await savePaymentMethodsAction(m);
    refresh();
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-5">
        <h1 className="text-[20px] font-semibold text-gray-900">Pengaturan</h1>
        <p className="text-[13px] text-gray-500 mt-0.5">
          Konfigurasi profil bisnis dan metode pembayaran
        </p>
      </div>

      <div className="flex gap-1 mb-6 border-b border-gray-200 overflow-x-auto overflow-y-hidden">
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
                    color: COLORS.brandDark,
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

      {tab === "profile" && <ProfileTab business={data.business} onSave={saveBusinessSettings} />}
      {tab === "payment_tax" && (
        <PaymentTaxTab
          business={data.business}
          paymentMethods={data.paymentMethods}
          onSavePayment={savePaymentMethods}
          onSaveBusiness={saveBusinessSettings}
        />
      )}
    </div>
  );
}
