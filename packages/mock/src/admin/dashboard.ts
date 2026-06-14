import type {
  DashboardSummary,
  MrrPoint,
  PaketDistribution,
  RecentActivity,
  SignupPoint,
  UserActivityItem,
} from "@kasirmu/types";

export const MRR_DATA: MrrPoint[] = [
  { month: "Jun", mrr: 8.4 },
  { month: "Jul", mrr: 10.2 },
  { month: "Agu", mrr: 12.8 },
  { month: "Sep", mrr: 15.6 },
  { month: "Okt", mrr: 18.4 },
  { month: "Nov", mrr: 22.1 },
  { month: "Des", mrr: 26.8 },
  { month: "Jan", mrr: 30.2 },
  { month: "Feb", mrr: 33.6 },
  { month: "Mar", mrr: 37.4 },
  { month: "Apr", mrr: 41.8 },
  { month: "Mei", mrr: 46.2 },
];

export const NEW_SIGNUPS: SignupPoint[] = [
  { month: "Jun", count: 14 },
  { month: "Jul", count: 19 },
  { month: "Agu", count: 24 },
  { month: "Sep", count: 26 },
  { month: "Okt", count: 24 },
  { month: "Nov", count: 29 },
  { month: "Des", count: 34 },
  { month: "Jan", count: 29 },
  { month: "Feb", count: 24 },
  { month: "Mar", count: 26 },
  { month: "Apr", count: 24 },
  { month: "Mei", count: 28 },
];

export const PAKET_DIST: PaketDistribution[] = [
  { name: "Trial", value: 84, color: "#EF9F27" },
  { name: "Starter", value: 218, color: "#1D9E75" },
  { name: "Pro", value: 74, color: "#378ADD" },
];

export const RECENT_ACTIVITY: RecentActivity[] = [
  {
    id: 1,
    owner: "Ahmad Wijaya",
    avatar: "AW",
    bg: "#E6F1FB",
    text: "#0C447C",
    action: "upgrade ke paket",
    target: "Pro",
    type: "upgrade",
    time: "2 jam lalu",
  },
  {
    id: 2,
    owner: "Lina Marlina",
    avatar: "LM",
    bg: "#FAEEDA",
    text: "#633806",
    action: "mulai",
    target: "Trial Starter",
    type: "trial",
    time: "5 jam lalu",
  },
  {
    id: 3,
    owner: "Hendra Setiawan",
    avatar: "HS",
    bg: "#E1F5EE",
    text: "#085041",
    action: "bayar invoice",
    target: "INV-2026-0584",
    type: "payment",
    time: "8 jam lalu",
  },
  {
    id: 4,
    owner: "Maya Putri",
    avatar: "MP",
    bg: "#FCEBEB",
    text: "#A32D2D",
    action: "pembayaran gagal",
    target: "past due",
    type: "fail",
    time: "2 hari lalu",
  },
  {
    id: 5,
    owner: "Rudi Hartono",
    avatar: "RH",
    bg: "#F3F4F6",
    text: "#4B5563",
    action: "akun di-suspend",
    target: "manual",
    type: "suspend",
    time: "3 hari lalu",
  },
  {
    id: 6,
    owner: "Dewi Lestari",
    avatar: "DL",
    bg: "#E1F5EE",
    text: "#085041",
    action: "tambah outlet ke-2",
    target: "Dewi Laundry Cab. 2",
    type: "outlet",
    time: "4 hari lalu",
  },
];

// Per-owner activity timeline (keyed by ownerId).
// `iconName` is a string; consumer maps it to a lucide icon component.
export const USER_ACTIVITY: UserActivityItem[] = [
  {
    time: "14 Mei 2026, 09:24",
    event: "Login",
    detail: "IP 103.45.xxx.xx Â· Jakarta",
    iconName: "Lock",
    color: "#1D9E75",
  },
  {
    time: "13 Mei 2026, 17:55",
    event: "Generate Report",
    detail: "Sales Report Mei 2026 (PDF)",
    iconName: "FileText",
    color: "#378ADD",
  },
  {
    time: "13 Mei 2026, 14:12",
    event: "Tambah Kasir",
    detail: "Rina (rina@warungbarokah.id)",
    iconName: "Users",
    color: "#1D9E75",
  },
  {
    time: "12 Mei 2026, 11:00",
    event: "Update Harga",
    detail: '8 SKU di kategori "Makanan"',
    iconName: "Package",
    color: "#EF9F27",
  },
  {
    time: "10 Mei 2026, 21:30",
    event: "Stock In",
    detail: 'Pembelian dari Supplier "Tani Maju" â€” 24 item',
    iconName: "ArrowUp",
    color: "#1D9E75",
  },
  {
    time: "08 Mei 2026, 08:45",
    event: "Setujui Pembatalan",
    detail: "Transaksi #TRX-20260508-0042 oleh kasir Sari",
    iconName: "XCircle",
    color: "#E24B4A",
  },
  {
    time: "05 Mei 2026, 19:20",
    event: "Bayar Subscription",
    detail: "Starter â€” Rp 99.000 Â· Mei 2026",
    iconName: "CreditCard",
    color: "#1D9E75",
  },
];

export const DASHBOARD_SUMMARY: DashboardSummary = {
  mrr: 46.2,
  ownersActive: 376,
  trialUsers: 84,
  churnRate: 2.3,
  mrrSeries: MRR_DATA,
  signupSeries: NEW_SIGNUPS,
  paketDistribution: PAKET_DIST,
  recentActivity: RECENT_ACTIVITY,
};
