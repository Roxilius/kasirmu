import type { Terminal } from "@kasirmu/types";
import {
  ID_TERMINAL_MENTENG,
  ID_TERMINAL_TEBET,
  ID_TERMINAL_SUDIRMAN,
  ID_OUTLET_MENTENG,
  ID_OUTLET_TEBET,
  ID_OUTLET_SUDIRMAN,
} from "./ids/owner";

/**
 * Satu terminal device per outlet (code "01") untuk mode mock single-device.
 * Claim mock (mobile) memetakan outletId → code di sini; saat BE aktif, code datang
 * dari `POST /terminals/claim` (urut per outlet via document_sequences).
 */
export const MOCK_TERMINALS: Terminal[] = [
  {
    id: ID_TERMINAL_MENTENG,
    outletId: ID_OUTLET_MENTENG,
    code: "01",
    deviceFingerprint: "mock-device",
    label: "Kasir 1",
  },
  {
    id: ID_TERMINAL_TEBET,
    outletId: ID_OUTLET_TEBET,
    code: "01",
    deviceFingerprint: "mock-device",
    label: "Kasir 1",
  },
  {
    id: ID_TERMINAL_SUDIRMAN,
    outletId: ID_OUTLET_SUDIRMAN,
    code: "01",
    deviceFingerprint: "mock-device",
    label: "Kasir 1",
  },
];
