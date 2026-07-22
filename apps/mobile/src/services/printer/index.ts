/**
 * Kerangka layanan printer struk (device feature — bukan urusan API_BASE_URL).
 * Pemanggil (ReceiptModal, layar pengaturan printer nanti) hanya bicara ke
 * `printerService`; implementasi ditukar lewat `setPrinterDriver` sehingga
 * driver Bluetooth ESC/POS nyata bisa dipasang TANPA menyentuh pemanggil.
 */
import { nonePrinterDriver } from "./drivers/none";
import type { PosTransaction } from "@/src/shared/types/transaction";
import type { PrinterDriver, PrinterStatus, PrintResult } from "./types";

let driver: PrinterDriver = nonePrinterDriver;

/** Titik pasang driver nyata nanti (mis. Bluetooth ESC/POS) — dipanggil layar pairing. */
export function setPrinterDriver(d: PrinterDriver): void {
  driver = d;
}

export const printerService = {
  getStatus: (): PrinterStatus => driver.getStatus(),
  connect: (): Promise<PrintResult> => driver.connect(),
  disconnect: (): Promise<void> => driver.disconnect(),
  printReceipt: (tx: PosTransaction): Promise<PrintResult> => driver.printReceipt(tx),
};

export { nonePrinterDriver } from "./drivers/none";
export type { PrinterDriver, PrinterStatus, PrintResult } from "./types";
