import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Drawer, Menu } from "antd";
import {
  DashboardOutlined,
  MenuOutlined,
  SettingOutlined,
  TeamOutlined,
  FileAddOutlined,
  ProfileOutlined,
  HolderOutlined,
  UserOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import { useIsMobile } from "../../hooks/useIsMobile";
import { useAuthStore } from "../../store/useAuthStore";

const baseItems = [
  {
    key: "/dashboard",
    icon: <DashboardOutlined />,
    label: <NavLink to="/dashboard">Dashboard</NavLink>,
  },
  {
    key: "settings",
    icon: <SettingOutlined />,
    label: "Settings",
    children: [
      {
        key: "/settings/profile",
        icon: <UserOutlined />,
        label: <NavLink to="/settings/profile">Profile</NavLink>,
      },
      {
        key: "/settings/preference",
        icon: <HolderOutlined />,
        label: <NavLink to="/settings/preference">Preference</NavLink>,
      },
    ],
  },
  {
    key: "files",
    icon: <FileAddOutlined />,
    label: "Files",
    children: [
      {
        key: "/files/upload",
        icon: <UploadOutlined />,
        label: <NavLink to="/files/upload">Upload</NavLink>,
      },
      {
        key: "/files/files-table",
        icon: <ProfileOutlined />,
        label: <NavLink to="/files/files-table">Files</NavLink>,
      },
    ],
  },
];

const adminItems = [
  {
    key: "/users",
    icon: <TeamOutlined />,
    label: <NavLink to="/users">User Management</NavLink>,
  },
];

function findOpenKeys<T extends { key: string; children?: { key: string }[] }>(items: T[], pathname: string): string[] {
  const parent = items.find((item) => item.children?.some((child) => child.key === pathname));
  return parent ? [parent.key] : [];
}

export function Sidebar() {
  const location = useLocation();
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const role = useAuthStore((state) => state.user?.role);
  const items = role === "admin" ? [...baseItems, ...adminItems] : baseItems;

  const menu = (
    <Menu
      mode="inline"
      items={items}
      selectedKeys={[location.pathname]}
      defaultOpenKeys={findOpenKeys(items, location.pathname)}
      onClick={() => setOpen(false)}
      className="h-full"
      style={{ border: "none" }}
    />
  );

  if (isMobile) {
    return (
      <div className="border-b border-gray-200 p-2">
        <button type="button" className="flex items-center gap-2 px-2 py-1" onClick={() => setOpen(true)}>
          <MenuOutlined /> Menu
        </button>
        <Drawer open={open} onClose={() => setOpen(false)} placement="left" size={240} title="Menu" styles={{ body: { padding: 0 } }}>
          {menu}
        </Drawer>
      </div>
    );
  }

  return <div className="flex w-60 flex-col border-r border-gray-200">{menu}</div>;
}
