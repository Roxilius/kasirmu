import { useWindowDimensions } from "react-native";

/** Breakpoint sederhana untuk adaptasi layar (HP kecil → tablet → landscape). */
export function useResponsive() {
  const { width, height } = useWindowDimensions();
  const isTablet = width >= 680;
  /** Jumlah kolom grid produk POS. */
  const gridColumns = width >= 1024 ? 4 : width >= 680 ? 3 : 2;
  return { width, height, isTablet, gridColumns };
}
