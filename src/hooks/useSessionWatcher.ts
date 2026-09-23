import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../service/auth";
import { useAuthStore } from "../store/useAuthStore";

const ACTIVITY_EVENTS = ["mousemove", "keydown", "click", "scroll", "touchstart"] as const;
const THROTTLE_MS = 60_000;
const IDLE_LIMIT_MS = 15 * 60_000;
const REFRESH_AFTER_MS = 10 * 60_000;

export function useSessionWatcher() {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const lastActivityHandledAt = useRef(0);
  const idleTimeoutId = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!isAuthenticated) return;

    const forceLogout = (reason: string) => {
      useAuthStore.getState().clearSession(reason);
      navigate("/login");
    };

    const resetIdleTimer = () => {
      window.clearTimeout(idleTimeoutId.current);
      idleTimeoutId.current = window.setTimeout(() => {
        forceLogout("Sesi berakhir karena tidak ada aktivitas selama 15 menit");
      }, IDLE_LIMIT_MS);
    };

    const maybeRefresh = () => {
      const { accessTokenIssuedAt, refreshToken } = useAuthStore.getState();
      if (!accessTokenIssuedAt || !refreshToken) return;
      if (Date.now() - accessTokenIssuedAt < REFRESH_AFTER_MS) return;

      authService
        .refresh(refreshToken)
        .then((tokens) => useAuthStore.getState().setTokens(tokens))
        .catch(() => forceLogout("Sesi Anda telah berakhir, silakan login kembali"));
    };

    const handleActivity = () => {
      const now = Date.now();
      if (now - lastActivityHandledAt.current < THROTTLE_MS) return;
      lastActivityHandledAt.current = now;

      resetIdleTimer();
      maybeRefresh();
    };

    resetIdleTimer();
    ACTIVITY_EVENTS.forEach((eventName) => window.addEventListener(eventName, handleActivity));

    return () => {
      window.clearTimeout(idleTimeoutId.current);
      ACTIVITY_EVENTS.forEach((eventName) => window.removeEventListener(eventName, handleActivity));
    };
  }, [isAuthenticated, navigate]);
}
