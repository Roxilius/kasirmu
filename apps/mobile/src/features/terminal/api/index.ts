import { env } from "@/src/config/env";
import { claimTerminalHttp } from "./terminal.http";
// MOCK-ONLY: saat BE siap, hapus baris import ini + cabang mock di bawah, lalu hapus terminal.mock.ts.
import { claimTerminalMock } from "./terminal.mock";

/** Switch mock|http berdasarkan env (pola sama spt auth/api/index.ts; conventions §6). */
export const terminalApi = {
  claim: env.useMock ? claimTerminalMock : claimTerminalHttp,
};
