import { Link } from "react-router-dom";
import { Avatar, Button, Dropdown, Space } from "antd";
import type { MenuProps } from "antd";
import { LogoutOutlined, UserOutlined } from "@ant-design/icons";
import { useAuthStore } from "../../store/useAuthStore";
import { useLogout } from "../../react-query/useAuth";
import { ROLE_LABEL } from "../../lib/labels";
import { useRole } from "../../hooks/useRole";
import { NotificationBell } from "../notification/NotificationBell";

export function Header() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const logout = useLogout();
  // Notifikasi hanya untuk pihak yang bertransaksi; Superadmin tidak punya akses pesanan.
  const { isDapurRole, isTengkulak } = useRole();
  const showNotifications = isAuthenticated && (isDapurRole || isTengkulak);

  // Halaman Profile dinonaktifkan sementara, jadi dropdown cuma berisi info akun + Logout.
  const profileMenuItems: MenuProps["items"] = [
    {
      key: "who",
      disabled: true,
      style: { cursor: "default" },
      label: (
        <div className="py-1 text-gray-800">
          <div className="font-semibold">{user?.name}</div>
          <div className="text-xs text-gray-500">{user?.email}</div>
          <div className="text-xs text-gray-500">
            {[user?.roles.map((role) => ROLE_LABEL[role.name]).join(", "), (user?.kitchens ?? []).map((kitchen) => kitchen.name).join(", ")]
              .filter(Boolean)
              .join(" · ")}
          </div>
        </div>
      ),
    },
    { type: "divider" },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Keluar",
      danger: true,
      onClick: () => logout.mutate(),
    },
  ];

  const navLinks = isAuthenticated ? (
    <Space size="middle">
      {showNotifications && <NotificationBell />}
      <Dropdown menu={{ items: profileMenuItems }} trigger={["click"]}>
        <Button loading={logout.isPending} icon={<Avatar size="small" icon={<UserOutlined />} />}>
          {user?.name}
        </Button>
      </Dropdown>
    </Space>
  ) : (
    <Space>
      <Link to="/login">
        <Button type="text">Login</Button>
      </Link>
      {/* Signup dinonaktifkan sementara, diganti tombol lupa password. */}
      {/* <Link to="/signup">
        <Button type="primary">Signup</Button>
      </Link> */}
      <Link to="/forgot-password">
        <Button type="primary">Lupa Password</Button>
      </Link>
    </Space>
  );

  return (
    <header className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
      {/* Landing page dinonaktifkan sementara, logo diarahkan ke /login. */}
      <Link to="/login" className="text-xl font-bold tracking-tight" style={{ color: "#3E6B47" }}>
        PanenHub
      </Link>

      {navLinks}
    </header>
  );
}
