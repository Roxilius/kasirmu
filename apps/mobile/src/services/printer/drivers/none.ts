import type { PrinterDriver, PrintResult } from "../types";

const NOT_CONNECTED: PrintResult = {
  ok: false,
  reason: "not_connected",
  message: "Belum ada printer yang terhubung.",
};

/**
 * Driver default "belum ada printer": semua aksi membalas `not_connected` secara
 * jujur. Sengaja BUKAN bernama "mock" — driver ini tetap sah dipakai di mode BE
 * sampai driver Bluetooth ESC/POS nyata dibuat dan dipasang via `setPrinterDriver`.
 */
export const nonePrinterDriver: PrinterDriver = {
  kind: "none",
  connect: () => Promise.resolve(NOT_CONNECTED),
  disconnect: () => Promise.resolve(),
  getStatus: () => ({ connected: false }),
  printReceipt: () => Promise.resolve(NOT_CONNECTED),
};
