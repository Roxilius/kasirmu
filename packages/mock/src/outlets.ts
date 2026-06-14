import type { Outlet } from "@kasirmu/types";
import {
  ID_OUTLET_MENTENG,
  ID_OUTLET_TEBET,
  ID_OUTLET_SUDIRMAN,
} from "./ids";

export const MOCK_OUTLETS: Outlet[] = [
  {
    id: ID_OUTLET_MENTENG,
    name: "Outlet Pusat - Menteng",
    address: "Jl. Menteng Raya No. 12, Menteng, Jakarta Pusat 10310",
    phone: "021-3145678",
    openTime: "07:00",
    closeTime: "22:00",
    imageUrl: undefined,
    status: "open",
    createdAt: "2026-01-15T08:00:00Z",
    updatedAt: "2026-05-20T09:00:00Z",
  },
  {
    id: ID_OUTLET_TEBET,
    name: "Outlet Cabang - Tebet",
    address: "Jl. Dr. Saharjo No. 45, Tebet, Jakarta Selatan 12850",
    phone: "021-8307890",
    openTime: "08:00",
    closeTime: "21:00",
    imageUrl: undefined,
    status: "open",
    createdAt: "2026-02-10T08:00:00Z",
    updatedAt: "2026-05-18T11:00:00Z",
  },
  {
    id: ID_OUTLET_SUDIRMAN,
    name: "Outlet Cabang - Sudirman",
    address: "Jl. Jend. Sudirman Kav. 52, Senayan, Jakarta Selatan 12930",
    phone: "021-5724321",
    openTime: "09:00",
    closeTime: "20:00",
    imageUrl: undefined,
    // Dikunci karena downgrade paket dari Pro â†’ Starter (limit 3 â†’ 2 outlet aktif)
    status: "locked",
    createdAt: "2026-03-01T08:00:00Z",
    updatedAt: "2026-05-24T00:00:00Z",
  },
];
