import { Link } from "react-router-dom";
import { Avatar, Button, Dropdown, Space } from "antd";
import type { MenuProps } from "antd";
import { LogoutOutlined, UserOutlined } from "@ant-design/icons";
import { useAuthStore } from "../../store/useAuthStore";
import { useLogout } from "../../react-query/useAuth";

export function Header() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const logout = useLogout();

  const profileMenuItems: MenuProps["items"] = [
    {
      key: "profile",
      icon: <UserOutlined />,
      label: <Link to="/settings/profile">Profile</Link>,
    },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Logout",
      danger: true,
      onClick: () => logout.mutate(),
    },
  ];

  const navLinks = isAuthenticated ? (
    <Dropdown menu={{ items: profileMenuItems }} trigger={["click"]}>
      <Button loading={logout.isPending} icon={<Avatar size="small" icon={<UserOutlined />} />}>
        {user?.name}
      </Button>
    </Dropdown>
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
      <Link to="/login" className="text-lg font-semibold">
        PanenHub
      </Link>

      {navLinks}
    </header>
  );
}
