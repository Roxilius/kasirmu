import type { OwnerPackage } from "@/features/owner/outlet/types";
import type { Invoice, SubscriptionStatus } from "../../types";

export const MOCK_ACTIVE_PACKAGE: OwnerPackage = "starter";

/** Status & jadwal periode berjalan (BE: diturunkan dari pembayaran terakhir). */
export const MOCK_STATUS: SubscriptionStatus = "active";
export const MOCK_RENEW_DATE: string = "2026-06-24";

// Katalog paket TIDAK didefinisikan di sini — diturunkan dari katalog admin paket
// (satu sumber kebenaran). Lihat service.ts → subscriptionPlans().

// Riwayat tagihan = paket aktif Starter @ priceMonthly 99.000 (selaras katalog admin).
export const MOCK_INVOICES: Invoice[] = [
  {
    id: "inv-006",
    period: "Mei 2026",
    paidAt: "2026-05-24",
    amount: 99_000,
    status: "paid",
    invoiceNo: "INV-2026-0006",
  },
  {
    id: "inv-005",
    period: "April 2026",
    paidAt: "2026-04-24",
    amount: 99_000,
    status: "paid",
    invoiceNo: "INV-2026-0005",
  },
  {
    id: "inv-004",
    period: "Maret 2026",
    paidAt: "2026-03-24",
    amount: 99_000,
    status: "paid",
    invoiceNo: "INV-2026-0004",
  },
  {
    id: "inv-003",
    period: "Februari 2026",
    paidAt: null,
    amount: 99_000,
    status: "failed",
    invoiceNo: "INV-2026-0003",
  },
  {
    id: "inv-002",
    period: "Januari 2026",
    paidAt: "2026-01-24",
    amount: 99_000,
    status: "paid",
    invoiceNo: "INV-2026-0002",
  },
  {
    id: "inv-001",
    period: "Desember 2025",
    paidAt: "2025-12-24",
    amount: 99_000,
    status: "paid",
    invoiceNo: "INV-2025-0001",
  },
];
