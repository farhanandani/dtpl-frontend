import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";

export function GuestRoute() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  // Dashboard belum dipakai, arahkan ke Dapur dulu (bisa diakses semua role, bukan cuma admin).
  return isAuthenticated ? <Navigate to="/kitchen" replace /> : <Outlet />;
}
