import { Alert } from "antd";
import { Outlet } from "react-router-dom";
import { useRole } from "../hooks/useRole";
import { PageHeader } from "../components/PageHeader";

// Kepala/Akuntan Dapur yang belum ditugaskan ke dapur bisa login, tapi belum bisa pakai fitur dapur.
export function KitchenAssignedRoute() {
  const { user, myKitchen, isAdmin, isDapurRole, isTengkulak } = useRole();
  if (isDapurRole && !isAdmin && !isTengkulak && !myKitchen) {
    return (
      <div>
        <PageHeader title="Belum ditugaskan ke dapur" />
        <Alert
          type="info"
          showIcon
          title={
            <span>
              Akun <b>{user?.name}</b> belum ditugaskan ke dapur mana pun. Hubungi Superadmin untuk penugasan dapur.
            </span>
          }
        />
      </div>
    );
  }
  return <Outlet />;
}
