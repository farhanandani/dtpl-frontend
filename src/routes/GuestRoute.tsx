import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { homePathFor } from "../lib/labels";

export function GuestRoute() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  // Jangan pakai `?? []` di dalam selector: array baru tiap render bikin zustand re-render terus (infinite loop).
  const user = useAuthStore((state) => state.user);
  // Halaman awal beda per role (Superadmin: Dapur, dapur: Katalog, tengkulak: Produk Saya).
  return isAuthenticated ? <Navigate to={homePathFor(user?.roles.map((role) => role.name) ?? [])} replace /> : <Outlet />;
}
