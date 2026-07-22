import type { BusinessSettings, PaymentMethodConfig } from "@kasirmu/types";

/** Konfig metode bayar per tenant (owner setting) — sumber BERSAMA web & mobile.
 *  Semua metode diproses manual: tunai, QRIS statis, dan transfer bank manual. */
export const MOCK_PAYMENT_METHODS: PaymentMethodConfig[] = [
  { method: "tunai", label: "Tunai (Cash)", isEnabled: true },
  { method: "qris", label: "QRIS", isEnabled: true },
  {
    method: "transfer",
    label: "Transfer Bank",
    isEnabled: true,
    transferAccounts: [
      { bankName: "BCA", accountNumber: "1234567890", accountHolder: "Warung Kopi Budi" },
      { bankName: "Mandiri", accountNumber: "0987654321", accountHolder: "Warung Kopi Budi" },
    ],
  },
];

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
