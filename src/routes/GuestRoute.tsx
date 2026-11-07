import { Navigate, Outlet, useSearchParams } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { postLoginPathFor } from "../lib/labels";

export function GuestRoute() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  // Jangan pakai `?? []` di dalam selector: array baru tiap render bikin zustand re-render terus (infinite loop).
  const user = useAuthStore((state) => state.user);
  const [searchParams] = useSearchParams();
  // Halaman awal beda per role (Superadmin: Dapur, dapur & tengkulak: Dashboard), kecuali
  // datang dari landing page dengan ?next= (mis. produk yang diklik di katalog).
  const target = postLoginPathFor(user?.roles.map((role) => role.name) ?? [], searchParams.get("next"));
  return isAuthenticated ? <Navigate to={target} replace /> : <Outlet />;
}
