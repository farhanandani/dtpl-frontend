import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Badge, Drawer, Menu, type MenuProps } from "antd";
import {
  DashboardOutlined,
  // Ikon menu Settings/Files disembunyikan sementara bareng item-itemnya di bawah.
  MenuOutlined,
  // SettingOutlined,
  TeamOutlined,
  ShopOutlined,
  DatabaseOutlined,
  ColumnWidthOutlined,
  TagsOutlined,
  TagOutlined,
  ShoppingCartOutlined,
  FileTextOutlined,
  TruckOutlined,
  InboxOutlined,
  StockOutlined,
  BellOutlined,
  IdcardOutlined,
  BarChartOutlined,
  AuditOutlined,
  AlertOutlined,
  // FileAddOutlined,
  // ProfileOutlined,
  // HolderOutlined,
  // UserOutlined,
  // UploadOutlined,
} from "@ant-design/icons";
import { useIsMobile } from "../../hooks/useIsMobile";
import { useRole } from "../../hooks/useRole";
import { useLinkRequests } from "../../react-query/useTengkulak";
import { useDisputes } from "../../react-query/useDispute";

type MenuItems = NonNullable<MenuProps["items"]>;

// Dashboard Pembelian (dapur) / Penjualan (tengkulak).
const dashboardItem = {
  key: "/dashboard",
  icon: <DashboardOutlined />,
  label: <NavLink to="/dashboard">Dashboard</NavLink>,
};

// Laporan Pembelian (dapur) / Penjualan (tengkulak).
const reportItem = {
  key: "/laporan",
  icon: <BarChartOutlined />,
  label: <NavLink to="/laporan">Laporan</NavLink>,
};

// Lencana jumlah sengketa yang menunggu putusan Superadmin.
function AdminDisputeMenuLabel() {
  const waiting = useDisputes({ status: "eskalasi", limit: 1 }).data?.meta.total ?? 0;
  return (
    <NavLink to="/sengketa" className="flex items-center justify-between gap-2">
      Sengketa
      <Badge count={waiting} size="small" />
    </NavLink>
  );
}

// Sengketa pesanan; Superadmin hanya melihat yang dieskalasi.
const disputeItem = {
  key: "/sengketa",
  icon: <AlertOutlined />,
  label: <NavLink to="/sengketa">Sengketa</NavLink>,
};

const usersItem = {
  key: "/users",
  icon: <TeamOutlined />,
  label: <NavLink to="/users">User Management</NavLink>,
};

const tengkulakItem = {
  key: "/tengkulak",
  icon: <TruckOutlined />,
  label: <NavLink to="/tengkulak">Tengkulak</NavLink>,
};

// Superadmin: Dapur, Tengkulak, Master Data, User Management. Superadmin tidak punya menu Pesanan
// (tidak boleh melihat transaksi antara dapur dan tengkulak).
const adminItems: MenuItems = [
  // Dashboard, Settings, dan Files disembunyikan sementara dari sidebar, belum dihapus siapa tahu dipakai lagi.
  // {
  //   key: "/dashboard",
  //   icon: <DashboardOutlined />,
  //   label: <NavLink to="/dashboard">Dashboard</NavLink>,
  // },
  // {
  //   key: "settings",
  //   icon: <SettingOutlined />,
  //   label: "Settings",
  //   children: [
  //     {
  //       key: "/settings/profile",
  //       icon: <UserOutlined />,
  //       label: <NavLink to="/settings/profile">Profile</NavLink>,
  //     },
  //     {
  //       key: "/settings/preference",
  //       icon: <HolderOutlined />,
  //       label: <NavLink to="/settings/preference">Preference</NavLink>,
  //     },
  //   ],
  // },
  // {
  //   key: "files",
  //   icon: <FileAddOutlined />,
  //   label: "Files",
  //   children: [
  //     {
  //       key: "/files/upload",
  //       icon: <UploadOutlined />,
  //       label: <NavLink to="/files/upload">Upload</NavLink>,
  //     },
  //     {
  //       key: "/files/files-table",
  //       icon: <ProfileOutlined />,
  //       label: <NavLink to="/files/files-table">Files</NavLink>,
  //     },
  //   ],
  // },
  {
    key: "/kitchen",
    icon: <ShopOutlined />,
    label: <NavLink to="/kitchen">Dapur</NavLink>,
  },
  tengkulakItem,
  {
    key: "/sengketa",
    icon: <AlertOutlined />,
    label: <AdminDisputeMenuLabel />,
  },
  {
    key: "master-data",
    icon: <DatabaseOutlined />,
    label: "Master Data",
    children: [
      {
        key: "/master-satuan",
        icon: <ColumnWidthOutlined />,
        label: <NavLink to="/master-satuan">Satuan</NavLink>,
      },
      {
        key: "/master-kategori",
        icon: <TagsOutlined />,
        label: <NavLink to="/master-kategori">Kategori</NavLink>,
      },
      {
        key: "/master-sub-kategori",
        icon: <TagOutlined />,
        label: <NavLink to="/master-sub-kategori">Sub Kategori</NavLink>,
      },
    ],
  },
  usersItem,
];

// Akuntan Dapur & Kepala Dapur (Kepala Dapur sama, tapi hanya baca).
const dapurItems: MenuItems = [
  dashboardItem,
  {
    key: "/katalog",
    icon: <ShoppingCartOutlined />,
    label: <NavLink to="/katalog">Katalog Produk</NavLink>,
  },
  {
    key: "/pesanan",
    icon: <FileTextOutlined />,
    label: <NavLink to="/pesanan">Pesanan Saya</NavLink>,
  },
  {
    // Open tender saat bahan tidak tersedia di katalog.
    key: "/permintaan-kebutuhan",
    icon: <AuditOutlined />,
    label: <NavLink to="/permintaan-kebutuhan">Permintaan Kebutuhan</NavLink>,
  },
  reportItem,
  disputeItem,
  tengkulakItem,
  usersItem,
];

// Lencana jumlah permintaan dapur yang belum dijawab, sebagai notifikasi di aplikasi.
function LinkRequestMenuLabel() {
  const pendingCount = (useLinkRequests().data ?? []).filter((request) => request.status === "menunggu").length;
  return (
    <NavLink to="/permintaan-dapur" className="flex items-center justify-between gap-2">
      Permintaan Dapur
      <Badge count={pendingCount} size="small" />
    </NavLink>
  );
}

const tengkulakItems: MenuItems = [
  dashboardItem,
  {
    key: "/produk",
    icon: <InboxOutlined />,
    label: <NavLink to="/produk">Produk Saya</NavLink>,
  },
  {
    key: "/stok",
    icon: <StockOutlined />,
    label: <NavLink to="/stok">Stok Produk</NavLink>,
  },
  {
    key: "/pesanan",
    icon: <FileTextOutlined />,
    label: <NavLink to="/pesanan">Pesanan Masuk</NavLink>,
  },
  {
    // Permintaan kebutuhan terbuka dari semua dapur (open tender), terpisah dari permintaan hubung di bawah.
    key: "/kebutuhan-dapur",
    icon: <AuditOutlined />,
    label: <NavLink to="/kebutuhan-dapur">Kebutuhan Dapur</NavLink>,
  },
  reportItem,
  disputeItem,
  {
    key: "/permintaan-dapur",
    icon: <BellOutlined />,
    label: <LinkRequestMenuLabel />,
  },
  {
    key: "/profil",
    icon: <IdcardOutlined />,
    label: <NavLink to="/profil">Profil</NavLink>,
  },
];

function menuFor({ isAdmin, isDapurRole, isTengkulak }: { isAdmin: boolean; isDapurRole: boolean; isTengkulak: boolean }): MenuItems {
  const items = [...(isAdmin ? adminItems : []), ...(isDapurRole ? dapurItems : []), ...(isTengkulak ? tengkulakItems : [])];
  // Buang menu dobel kalau user punya lebih dari satu role.
  return items.filter((item, index) => items.findIndex((other) => other?.key === item?.key) === index);
}

function findOpenKeys(items: MenuItems, pathname: string): string[] {
  const parent = items.find(
    (item) => item && "children" in item && item.children?.some((child) => child && "key" in child && child.key === pathname),
  );
  return parent?.key ? [String(parent.key)] : [];
}

export function Sidebar() {
  const location = useLocation();
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const items = menuFor(useRole());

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
