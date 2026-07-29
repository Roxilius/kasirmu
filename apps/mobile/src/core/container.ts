import {
  catalogDao,
  debtDao,
  documentSequenceDao,
  membersDao,
  shiftDao,
  transactionsDao,
} from "@/src/db/dao";
import { cryptoId, systemClock } from "@/src/adapters/system";
import { syncPort } from "@/src/adapters/sync-port";
import type { ProcessPaymentDeps } from "./usecases/process-payment";
import type { PayDebtDeps } from "./usecases/pay-debt";
import type { CloseShiftDeps } from "./usecases/close-shift";

/**
 * Composition root — SATU-SATUNYA tempat yang tahu implementasi konkret di balik
 * port. Store/hook memanggil usecase dengan deps dari sini; usecase sendiri tetap
 * buta terhadap SQLite/HTTP.
 *
 * Mengganti backing store (mis. SQLite → WatermelonDB) = ganti isian di file ini.
 */

export const processPaymentDeps: ProcessPaymentDeps = {
  catalog: catalogDao,
  transactions: transactionsDao,
  debt: debtDao,
  members: membersDao,
  docSeq: documentSequenceDao,
  sync: syncPort,
  clock: systemClock,
  id: cryptoId,
};

export const payDebtDeps: PayDebtDeps = {
  debt: debtDao,
  sync: syncPort,
};

export const closeShiftDeps: CloseShiftDeps = {
  shift: shiftDao,
  sync: syncPort,
};
