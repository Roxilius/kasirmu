import { settingsDao } from "@/src/db/dao";
import { terminalApi } from "./api/terminal";

/**
 * Claim/refresh terminal device untuk outlet aktif → simpan `code` ke settings (dipakai
 * `nextDocCode` sbg segmen pembeda). Throw bila gagal (offline/BE) — pemanggil best-effort.
 */
export async function claimTerminal(outletId: string): Promise<void> {
  const res = await terminalApi.claim({
    outletId,
    deviceFingerprint: settingsDao.getDeviceFingerprint(),
  });
  settingsDao.setTerminalId(res.code);
}
