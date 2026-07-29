import { uuid } from "@kasirmu/calc";
import type { ClockPort, IdPort } from "@/src/core/ports";

/**
 * Adapter untuk sumber non-deterministik. Kecil, tapi inilah yang membuat
 * usecase bisa diuji: test menyuntik jam beku & id berurutan.
 */

export const systemClock: ClockPort = {
  now: () => new Date(),
};

export const cryptoId: IdPort = {
  uuid,
};
