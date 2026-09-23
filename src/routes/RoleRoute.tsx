import { Outlet } from "react-router-dom";
import type { Role } from "../store/useAuthStore";
import { useAuthStore } from "../store/useAuthStore";
import { ForbiddenPage } from "../pages/error/ForbiddenPage";

interface RoleRouteProps {
  allow: Role[];
}

export function RoleRoute({ allow }: RoleRouteProps) {
  const role = useAuthStore((state) => state.user?.role);
  if (!role || !allow.includes(role)) {
    return <ForbiddenPage />;
  }
  return <Outlet />;
}
