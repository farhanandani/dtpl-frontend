import { Outlet } from "react-router-dom";
import type { Role } from "../store/useAuthStore";
import { useAuthStore } from "../store/useAuthStore";
import { ForbiddenPage } from "../pages/error/ForbiddenPage";

interface RoleRouteProps {
  allow: Role[];
}

export function RoleRoute({ allow }: RoleRouteProps) {
  const roles = useAuthStore((state) => state.user?.roles ?? []);
  const isAllowed = roles.some((role) => allow.includes(role.name));
  if (!isAllowed) {
    return <ForbiddenPage />;
  }
  return <Outlet />;
}
