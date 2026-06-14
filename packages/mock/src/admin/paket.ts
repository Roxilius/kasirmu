import type { FeatureDefinition, Paket } from "@kasirmu/types";
import {
  CODE_PKG_ENT,
  CODE_PKG_PRO,
  CODE_PKG_STARTER,
  ID_PKG_ENT,
  ID_PKG_PRO,
  ID_PKG_STARTER,
} from "../ids";

export const MOCK_FEATURE_CATALOGUE: FeatureDefinition[] = [
  // Core POS
  {
    key: "pos_basic",
    label: "POS Basic",
    description: "Transaksi penjualan dasar, cetak struk, kasir tunggal.",
    category: "Core POS",
  },
  {
    key: "pos_split_bill",
    label: "Split Bill",
    description: "Pisah tagihan per pelanggan / per item.",
    category: "Core POS",
  },
  {
    key: "pos_cancel_refund",
    label: "Batal & Refund",
    description: "Batal transaksi & refund dengan approval supervisor.",
    category: "Core POS",
  },

  // Outlet & users
  {
    key: "multi_outlet",
    label: "Multi-Outlet",
    description: "Kelola lebih dari satu cabang/toko.",
    category: "Outlet & Pengguna",
  },
  {
    key: "multi_kasir",
    label: "Multi-Kasir",
    description: "Beberapa akun kasir per outlet dengan role berbeda.",
    category: "Outlet & Pengguna",
  },
  {
    key: "role_management",
    label: "Custom Roles",
    description: "Atur role dan permission custom selain owner/kasir.",
    category: "Outlet & Pengguna",
  },

  // Inventory
  {
    key: "inventory_basic",
    label: "Stok Dasar",
    description: "Tracking stok per outlet, stock in/out manual.",
    category: "Inventory",
  },
  {
    key: "inventory_transfer",
    label: "Transfer Antar Outlet",
    description: "Pindahkan stok antar cabang dengan audit trail.",
    category: "Inventory",
  },
  {
    key: "inventory_opname",
    label: "Stock Opname",
    description: "Sesi opname terjadwal dengan reconciliation report.",
    category: "Inventory",
  },

  // Reports
  {
    key: "reports_basic",
    label: "Laporan Harian",
    description: "Sales summary harian per outlet.",
    category: "Reports",
  },
  {
    key: "reports_advanced",
    label: "Laporan Lanjutan",
    description: "Analytics multi-dimensi, export Excel/PDF, scheduled report.",
    category: "Reports",
  },
  {
    key: "reports_api",
    label: "API Export",
    description: "Akses data melalui REST API untuk integrasi BI.",
    category: "Reports",
  },

  // Integrations
  {
    key: "integration_payment",
    label: "Payment Gateway",
    description: "QRIS, e-wallet, kartu kredit/debit.",
    category: "Integrasi",
  },
  {
    key: "integration_marketplace",
    label: "Marketplace Sync",
    description: "Sync produk & stok ke Tokopedia/Shopee.",
    category: "Integrasi",
  },
  {
    key: "integration_accounting",
    label: "Akuntansi",
    description: "Push journal entry ke Accurate/Jurnal.",
    category: "Integrasi",
  },

  // Support
  {
    key: "support_email",
    label: "Support Email",
    description: "Respon dalam 24 jam kerja.",
    category: "Support",
  },
  {
    key: "support_priority",
    label: "Priority Support",
    description: "Respon dalam 2 jam kerja + WhatsApp.",
    category: "Support",
  },
  {
    key: "support_dedicated",
    label: "Dedicated Manager",
    description: "Account manager personal & onboarding training.",
    category: "Support",
  },
];

// Tak ada paket "Free": pembelian pertama owner = TRIAL paket Starter (trialDays=14).
// Trial = state subscription (status 'trial'), bukan paket terpisah. Lihat docs/DB-SCHEMA.md Â§3.4.
export const MOCK_PAKETS: Paket[] = [
  {
    id: ID_PKG_STARTER,
    code: CODE_PKG_STARTER,
    tier: "starter",
    name: "Starter",
    tagline: "Untuk warung & bisnis 1 outlet.",
    status: "active",
    priceMonthly: 99000,
    priceYearly: 990000,
    trialDays: 14,
    maxKasir: 3,
    maxOutlet: 1,
    maxSku: 500,
    features: [
      "pos_basic",
      "pos_split_bill",
      "pos_cancel_refund",
      "multi_kasir",
      "inventory_basic",
      "reports_basic",
      "integration_payment",
      "support_email",
    ],
    subscriberCount: 218,
  },
  {
    id: ID_PKG_PRO,
    code: CODE_PKG_PRO,
    tier: "pro",
    name: "Pro",
    tagline: "Multi-outlet & laporan lanjutan.",
    status: "active",
    priceMonthly: 249000,
    priceYearly: 2390000,
    trialDays: 0,
    maxKasir: 10,
    maxOutlet: 5,
    maxSku: 5000,
    features: [
      "pos_basic",
      "pos_split_bill",
      "pos_cancel_refund",
      "multi_outlet",
      "multi_kasir",
      "role_management",
      "inventory_basic",
      "inventory_transfer",
      "inventory_opname",
      "reports_basic",
      "reports_advanced",
      "integration_payment",
      "integration_marketplace",
      "support_priority",
    ],
    subscriberCount: 74,
  },
  {
    id: ID_PKG_ENT,
    code: CODE_PKG_ENT,
    tier: "enterprise",
    name: "Enterprise",
    tagline: "Custom & dedicated account manager.",
    status: "active",
    priceMonthly: 990000,
    priceYearly: 9890000,
    trialDays: 0,
    maxKasir: -1,
    maxOutlet: -1,
    maxSku: -1,
    features: [
      "pos_basic",
      "pos_split_bill",
      "pos_cancel_refund",
      "multi_outlet",
      "multi_kasir",
      "role_management",
      "inventory_basic",
      "inventory_transfer",
      "inventory_opname",
      "reports_basic",
      "reports_advanced",
      "reports_api",
      "integration_payment",
      "integration_marketplace",
      "integration_accounting",
      "support_dedicated",
    ],
    subscriberCount: 6,
  },
];
