import type { OutletStatus, PaketTier } from "@kasirmu/types";

/**
 * Tier paket aktif owner = kosakata tier kanonik (kontrak enum `PaketTier`), BUKAN nilai bisnis.
 * Limit/kapasitas paket (maxOutlet/maxKasir/maxSku) & tier mana yang ditawarkan datang dari DATA
 * paket (BE/mock `MOCK_PAKETS`) saat runtime — tidak dikonstankan/di-subset di FE.
 */
export type OwnerPackage = PaketTier;

export interface OutletFormValues {
  name: string;
  address: string;
  phone: string;
  openTime: string;
  closeTime: string;
  imageUrl?: string;
  status: OutletStatus;
}

export interface OutletStats {
  total: number;
  activeCount: number;
  lockedCount: number;
}
