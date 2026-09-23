import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Role = "admin" | "user";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  accessTokenIssuedAt: number | null;
  user: AuthUser | null;
  authMessage: string | null;
  isAuthenticated: boolean;
  setSession: (tokens: AuthTokens, user: AuthUser) => void;
  setTokens: (tokens: AuthTokens) => void;
  clearSession: (reason?: string) => void;
  clearAuthMessage: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      accessTokenIssuedAt: null,
      user: null,
      authMessage: null,
      isAuthenticated: false,
      setSession: (tokens, user) =>
        set({
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          accessTokenIssuedAt: Date.now(),
          user,
          isAuthenticated: true,
        }),
      setTokens: (tokens) =>
        set({
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          accessTokenIssuedAt: Date.now(),
        }),
      clearSession: (reason) =>
        set({
          accessToken: null,
          refreshToken: null,
          accessTokenIssuedAt: null,
          user: null,
          isAuthenticated: false,
          authMessage: reason ?? null,
        }),
      clearAuthMessage: () => set({ authMessage: null }),
    }),
    { name: "auth-storage" },
  ),
);

// Sinkron antar-tab: kalau tab lain refresh token & menulis localStorage baru,
// tab ini ikut pakai token baru itu (bukan refresh sendiri pakai token lama).
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === "auth-storage") {
      void useAuthStore.persist.rehydrate();
    }
  });
}
