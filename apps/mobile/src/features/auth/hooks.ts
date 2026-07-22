import { useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import type { LoginRequest } from "@kasirmu/contracts";
import { settingsDao, SETTINGS_KEYS } from "@/src/db/dao";
import { enablePosDraftPersistence } from "@/src/features/pos/store";
import { authApi } from "./api";
import { saveTokens, logoutSession } from "./session";
import { useAuthStore } from "./store";

/** `rememberMe` FE-only (tak dikirim ke BE — bukan bagian kontrak LoginRequest). */
type LoginVars = LoginRequest & { rememberMe: boolean };

export function useLogin() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    mutationFn: ({ rememberMe: _rememberMe, ...req }: LoginVars) => authApi.login(req),
    onSuccess: async (session, { rememberMe }) => {
      // Token sensitif → secure-store; profil → cache sesi offline di SQLite (SDD §10.2).
      await saveTokens(session.accessToken, session.refreshToken);
      settingsDao.setJSON(SETTINGS_KEYS.session, session.user);
      // "Ingat saya": kontrol apakah sesi dipulihkan saat cold start (lihat restore.ts).
      settingsDao.set(SETTINGS_KEYS.rememberMe, rememberMe ? "1" : "0");
      setSession(session);
      enablePosDraftPersistence();
    },
  });
}

/** Prefill "ingat saya": baca/simpan email terakhir tanpa screen menyentuh DAO langsung. */
export function useRememberedEmail() {
  const get = useCallback(() => settingsDao.get(SETTINGS_KEYS.rememberedEmail) ?? "", []);
  const remember = useCallback((email: string, on: boolean) => {
    if (on) settingsDao.set(SETTINGS_KEYS.rememberedEmail, email);
    else settingsDao.remove(SETTINGS_KEYS.rememberedEmail);
  }, []);
  return { get, remember };
}

export function useLogout() {
  return useCallback(() => logoutSession(), []);
}
