import type { PosTransaction } from "@/src/shared/types/transaction";

export interface PrinterStatus {
  connected: boolean;
  /** Nama perangkat saat terhubung (mis. "RPP02N"). */
  deviceName?: string;
}

export type PrintResult =
  | { ok: true }
  | { ok: false; reason: "not_connected" | "error"; message: string };

/**
 * Kontrak driver printer struk. Struk = snapshot `PosTransaction` — semua angka
 * sudah dihitung `@kasirmu/calc` saat checkout; driver TIDAK menghitung ulang.
 * Implementasi nyata (Bluetooth ESC/POS) dipasang nanti via `setPrinterDriver`
 * tanpa menyentuh pemanggil (ReceiptModal, layar pengaturan printer).
 */
export interface PrinterDriver {
  readonly kind: "none" | "bluetooth-escpos";
  connect(): Promise<PrintResult>;
  disconnect(): Promise<void>;
  getStatus(): PrinterStatus;
  printReceipt(tx: PosTransaction): Promise<PrintResult>;
}
