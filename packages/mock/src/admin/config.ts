import type { PaymentConfig } from "@kasirmu/types";

/** Konfigurasi pembayaran langganan default (platform-wide; semua via Midtrans). */
export const MOCK_PAYMENT_CONFIG: PaymentConfig = {
  methods: [
    { method: "bank_transfer", label: "Virtual Account / Transfer Bank", enabled: true },
    { method: "qris",          label: "QRIS",                            enabled: true },
    { method: "ewallet",       label: "E-Wallet",                        enabled: true },
    { method: "card",          label: "Kartu Kredit/Debit",              enabled: false },
  ],
  midtrans: {
    enabled: true,
    environment: "sandbox",
    serverKey: "",
    clientKey: "",
    merchantId: "",
  },
};
