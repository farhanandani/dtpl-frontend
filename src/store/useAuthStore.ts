import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Role = "admin" | "tengkulak" | "akuntan_dapur" | "kepala_dapur";

export interface AuthRole {
  id: string;
  name: Role;
  createdAt: string;
  updatedAt: string;
}

export interface AuthKitchen {
  id: string;
  name: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  // User bisa punya lebih dari satu role (many-to-many di backend).
  roles: AuthRole[];
  // Dapur tempat user ditugaskan. Kepala/Akuntan Dapur maks. 1, Tengkulak bisa banyak, Superadmin kosong.
  kitchens: AuthKitchen[];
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
