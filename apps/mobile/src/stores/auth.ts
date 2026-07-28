import { create } from "zustand";
import type { AuthSession, AuthUser } from "@/src/shared/types/auth";

interface AuthState {
  user: AuthUser | null;
  /** "loading" = restore sesi cold start belum selesai (anti-flash gate). */
  status: "loading" | "idle" | "authenticated";
  setSession: (session: AuthSession) => void;
  /** Pulihkan sesi dari cache lokal saat cold start (null → idle/login). */
  hydrate: (user: AuthUser | null) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  status: "loading",
  setSession: (session) => set({ user: session.user, status: "authenticated" }),
  hydrate: (user) => set({ user, status: user ? "authenticated" : "idle" }),
  reset: () => set({ user: null, status: "idle" }),
}));
