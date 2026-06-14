import type { BusinessSettings, MidtransCredentials, PaymentMethodConfig } from "@kasirmu/types";
import { MOCK_MIDTRANS_SANDBOX } from "./midtrans";

/** Konfig metode bayar per tenant (owner setting) — sumber BERSAMA web & mobile.
 *  Demo: qris/kartu/transfer mode "midtrans" → mobile & web menampilkan UI pembayaran custom. */
export const MOCK_PAYMENT_METHODS: PaymentMethodConfig[] = [
  { method: "tunai", label: "Tunai (Cash)", isEnabled: true, mode: "manual" },
  { method: "qris", label: "QRIS", isEnabled: true, mode: "midtrans" },
  { method: "kartu", label: "Kartu Debit / Kredit", isEnabled: true, mode: "midtrans" },
  {
    method: "transfer",
    label: "Transfer Bank",
    isEnabled: true,
    mode: "midtrans",
    transferInfo: { bankName: "", accountNumber: "", accountHolder: "" },
    midtransVaBanks: ["bca", "bni", "bri", "mandiri", "permata"],
  },
];

/** Kredensial Midtrans owner (mock). serverKey dipakai HANYA server-side; clientKey aman ke FE. */
export const MOCK_MIDTRANS: MidtransCredentials = {
  enabled: true,
  environment: MOCK_MIDTRANS_SANDBOX.environment,
  serverKey: MOCK_MIDTRANS_SANDBOX.serverKey,
  clientKey: MOCK_MIDTRANS_SANDBOX.clientKey,
  merchantId: "",
};

export const MOCK_BUSINESS_SETTINGS: BusinessSettings = {
  businessName: "Warung Kopi Budi",
  ownerName: "Budi Santoso",
  email: "budi@warungkopi.id",
  phone: "0812-9876-5432",
  address: "Jl. Menteng Raya No. 12, Menteng, Jakarta Pusat 10310",
  logoUrl: undefined,
  npwp: "12.345.678.9-012.345",
  ppnEnabled: true,
  ppnMode: "percentage",
  ppnRate: 11,
  ppnAmount: 0,
  ppnIncluded: false,
};
