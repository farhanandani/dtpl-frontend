import { useState, type ReactNode } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Badge, Drawer, Menu, type MenuProps } from "antd";
import {
  DashboardOutlined,
  // Ikon menu Settings/Files disembunyikan sementara bareng item-itemnya di bawah.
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
  AppstoreOutlined,
  PercentageOutlined,
  WalletOutlined,
  SendOutlined,
  CreditCardOutlined,
  AccountBookOutlined,
  // FileAddOutlined,
  // ProfileOutlined,
  // HolderOutlined,
  // UserOutlined,
  // UploadOutlined,
} from "@ant-design/icons";
import { useRole } from "../../hooks/useRole";
import { useLinkRequests } from "../../react-query/useTengkulak";
import { useDisputes } from "../../react-query/useDispute";
import { useTagihanJatuhTempo } from "../../react-query/useTagihan";
import { NotificationBell } from "../notification/NotificationBell";
import { Brand } from "./Brand";
import { UserMenu } from "./UserMenu";

interface NavLeaf {
  key: string;
  label: string;
  // Label pendek untuk tab bar bawah di HP.
  shortLabel?: string;
  icon: ReactNode;
  // Tampil sebagai tab di tab bar bawah HP; sisanya masuk "Lainnya".
  tab?: boolean;
}

interface NavGroup {
  key: string;
  label: string;
  icon: ReactNode;
  children: NavLeaf[];
}

type NavEntry = NavLeaf | NavGroup;

const isGroup = (entry: NavEntry): entry is NavGroup => "children" in entry;

// Dashboard Pembelian (dapur) / Penjualan (tengkulak).
const dashboardEntry: NavLeaf = { key: "/dashboard", label: "Dashboard", shortLabel: "Beranda", icon: <DashboardOutlined />, tab: true };
// Laporan Pembelian (dapur) / Penjualan (tengkulak).
const reportEntry: NavLeaf = { key: "/laporan", label: "Laporan", icon: <BarChartOutlined /> };
// Sengketa pesanan; Superadmin hanya melihat yang dieskalasi.
const disputeEntry: NavLeaf = { key: "/sengketa", label: "Sengketa", icon: <AlertOutlined /> };
const usersEntry: NavLeaf = { key: "/users", label: "User Management", shortLabel: "User", icon: <TeamOutlined /> };
const tengkulakEntry: NavLeaf = { key: "/tengkulak", label: "Tengkulak", icon: <TruckOutlined /> };
// Tagihan QRIS: dapur membayar tagihan dapurnya, Superadmin memantau semua.
const tagihanEntry: NavLeaf = { key: "/tagihan", label: "Tagihan", icon: <CreditCardOutlined /> };
// Saldo kredit dapur dari kelebihan bayar prabayar; peran yang sama dengan Tagihan.
const kreditEntry: NavLeaf = { key: "/saldo-kredit", label: "Saldo Kredit", icon: <AccountBookOutlined /> };

// Superadmin: Dapur, Tengkulak, Master Data, User Management. Superadmin tidak punya menu Pesanan
// (tidak boleh melihat transaksi antara dapur dan tengkulak).
const adminNav: NavEntry[] = [
  // Dashboard, Settings, dan Files disembunyikan sementara dari sidebar, belum dihapus siapa tahu dipakai lagi.
  // { key: "/dashboard", label: "Dashboard", icon: <DashboardOutlined /> },
  // {
  //   key: "settings",
  //   label: "Settings",
  //   icon: <SettingOutlined />,
  //   children: [
  //     { key: "/settings/profile", label: "Profile", icon: <UserOutlined /> },
  //     { key: "/settings/preference", label: "Preference", icon: <HolderOutlined /> },
  //   ],
  // },
  // {
  //   key: "files",
  //   label: "Files",
  //   icon: <FileAddOutlined />,
  //   children: [
  //     { key: "/files/upload", label: "Upload", icon: <UploadOutlined /> },
  //     { key: "/files/files-table", label: "Files", icon: <ProfileOutlined /> },
  //   ],
  // },
  { key: "/kitchen", label: "Dapur", icon: <ShopOutlined />, tab: true },
  { ...tengkulakEntry, tab: true },
  { ...disputeEntry, tab: true },
  {
    // Pendapatan platform: tarifnya, ringkasannya, tagihan dapur, dan setoran ke tengkulak.
    key: "keuangan",
    label: "Keuangan",
    icon: <WalletOutlined />,
    children: [
      { key: "/biaya-layanan", label: "Biaya Layanan", icon: <PercentageOutlined /> },
      { key: "/pendapatan", label: "Ringkasan Pendapatan", icon: <BarChartOutlined /> },
      tagihanEntry,
      kreditEntry,
      { key: "/setoran", label: "Setoran Tengkulak", icon: <SendOutlined /> },
    ],
  },
  {
    key: "master-data",
    label: "Master Data",
    icon: <DatabaseOutlined />,
    children: [
      { key: "/master-satuan", label: "Satuan", icon: <ColumnWidthOutlined /> },
      { key: "/master-kategori", label: "Kategori", icon: <TagsOutlined /> },
      { key: "/master-sub-kategori", label: "Sub Kategori", icon: <TagOutlined /> },
    ],
  },
  { ...usersEntry, tab: true },
];

// Akuntan Dapur & Kepala Dapur (Kepala Dapur sama, tapi hanya baca).
const dapurNav: NavEntry[] = [
  dashboardEntry,
  { key: "/katalog", label: "Katalog Produk", shortLabel: "Katalog", icon: <ShoppingCartOutlined />, tab: true },
  { key: "/pesanan", label: "Pesanan Saya", shortLabel: "Pesanan", icon: <FileTextOutlined />, tab: true },
  // Open tender saat bahan tidak tersedia di katalog.
  { key: "/permintaan-kebutuhan", label: "Permintaan Kebutuhan", shortLabel: "Permintaan", icon: <AuditOutlined />, tab: true },
  tagihanEntry,
  kreditEntry,
  reportEntry,
  disputeEntry,
  tengkulakEntry,
  usersEntry,
];

const tengkulakNav: NavEntry[] = [
  dashboardEntry,
  { key: "/produk", label: "Produk Saya", shortLabel: "Produk", icon: <InboxOutlined />, tab: true },
  { key: "/stok", label: "Stok Produk", shortLabel: "Stok", icon: <StockOutlined /> },
  { key: "/pesanan", label: "Pesanan Masuk", shortLabel: "Pesanan", icon: <FileTextOutlined />, tab: true },
  // Permintaan kebutuhan terbuka dari semua dapur (open tender), terpisah dari permintaan hubung di bawah.
  { key: "/kebutuhan-dapur", label: "Kebutuhan Dapur", shortLabel: "Kebutuhan", icon: <AuditOutlined />, tab: true },
  reportEntry,
  disputeEntry,
  { key: "/permintaan-dapur", label: "Permintaan Dapur", icon: <BellOutlined /> },
  { key: "/profil", label: "Profil", icon: <IdcardOutlined /> },
];

function useNavEntries(): NavEntry[] {
  const { isAdmin, isDapurRole, isTengkulak } = useRole();
  const entries = [...(isAdmin ? adminNav : []), ...(isDapurRole ? dapurNav : []), ...(isTengkulak ? tengkulakNav : [])];
  // Buang menu dobel kalau user punya lebih dari satu role.
  return entries.filter((entry, index) => entries.findIndex((other) => other.key === entry.key) === index);
}

// Angka lencana per menu: sengketa yang menunggu putusan Superadmin, permintaan hubung yang
// belum dijawab tengkulak, dan tagihan dapur yang lewat jatuh tempo (selama ada tunggakan,
// dapur tidak bisa membuat pesanan atau permintaan baru).
function useNavBadges(): Record<string, number> {
  const { isAdmin, isTengkulak, isDapurRole } = useRole();
  const waitingDisputes = useDisputes({ status: "eskalasi", limit: 1 }, isAdmin).data?.meta.total ?? 0;
  const pendingLinks = (useLinkRequests(isTengkulak).data ?? []).filter((request) => request.status === "menunggu").length;
  const overdueInvoices = useTagihanJatuhTempo(isDapurRole).data?.count ?? 0;
  return { "/sengketa": isAdmin ? waitingDisputes : 0, "/permintaan-dapur": pendingLinks, "/tagihan": overdueInvoices };
}

const flatten = (entries: NavEntry[]): NavLeaf[] => entries.flatMap((entry) => (isGroup(entry) ? entry.children : [entry]));

function leafLabel(leaf: NavLeaf, badges: Record<string, number>) {
  return (
    <NavLink to={leaf.key} className="flex items-center justify-between gap-2">
      {leaf.label}
      <Badge count={badges[leaf.key] ?? 0} size="small" />
    </NavLink>
  );
}

function toMenuItems(entries: NavEntry[], badges: Record<string, number>): NonNullable<MenuProps["items"]> {
  return entries.map((entry) =>
    isGroup(entry)
      ? { key: entry.key, icon: entry.icon, label: entry.label, children: toMenuItems(entry.children, badges) }
      : { key: entry.key, icon: entry.icon, label: leafLabel(entry, badges) },
  );
}

function NavMenu() {
  const location = useLocation();
  const entries = useNavEntries();
  const badges = useNavBadges();
  const openGroup = entries.find((entry) => isGroup(entry) && entry.children.some((child) => child.key === location.pathname));

  return (
    <Menu
      mode="inline"
      theme="dark"
      items={toMenuItems(entries, badges)}
      selectedKeys={[location.pathname]}
      defaultOpenKeys={openGroup ? [openGroup.key] : []}
      style={{ border: "none", background: "transparent" }}
    />
  );
}

// Notifikasi hanya untuk pihak yang bertransaksi; Superadmin tidak punya akses pesanan.
function useShowNotifications() {
  const { isDapurRole, isTengkulak } = useRole();
  return isDapurRole || isTengkulak;
}

// Desktop: sidebar hijau ladang setinggi layar, berisi merek, lonceng, menu, dan akun.
export function Sidebar() {
  const showNotifications = useShowNotifications();
  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col bg-ladang">
      <div className="flex items-center justify-between gap-2 py-5 pr-4 pl-6">
        <Brand />
        {showNotifications && <NotificationBell tone="dark" />}
      </div>
      <nav aria-label="Menu utama" className="flex-1 overflow-y-auto pb-4">
        <NavMenu />
      </nav>
      <div className="border-t border-white/10 p-3">
        <UserMenu variant="sidebar" />
      </div>
    </aside>
  );
}

function TabLink({ to, icon, label, badge }: { to: string; icon: ReactNode; label: string; badge: number }) {
  const location = useLocation();
  const active = location.pathname === to;
  return (
    <NavLink
      to={to}
      aria-current={active ? "page" : undefined}
      className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-bold ${active ? "!text-ladang" : "!text-tanah"}`}
    >
      <Badge count={badge} size="small" offset={[-6, 2]}>
        <span className={`flex h-7 w-12 items-center justify-center rounded-full text-base ${active ? "bg-matahari text-ladang" : "text-tanah"}`}>{icon}</span>
      </Badge>
      {label}
    </NavLink>
  );
}

// Sheet "Lainnya": menu yang tidak muat di tab bar, dikelompokkan seperti di sidebar.
function MoreSheet({ open, onClose, entries, badges }: { open: boolean; onClose: () => void; entries: NavEntry[]; badges: Record<string, number> }) {
  const location = useLocation();
  const loose = entries.filter((entry): entry is NavLeaf => !isGroup(entry) && !entry.tab);
  const groups = entries.filter(isGroup);

  const tile = (leaf: NavLeaf) => {
    const active = location.pathname === leaf.key;
    return (
      <li key={leaf.key}>
        <NavLink
          to={leaf.key}
          onClick={onClose}
          className={`flex items-center gap-3 rounded-xl px-3 py-3 font-semibold ${active ? "bg-matahari !text-ladang" : "bg-embun !text-tinta"}`}
        >
          <span className="text-lg">{leaf.icon}</span>
          <span className="min-w-0 flex-1 leading-snug">{leaf.label}</span>
          <Badge count={badges[leaf.key] ?? 0} size="small" />
        </NavLink>
      </li>
    );
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      placement="bottom"
      size="auto"
      title="Menu lainnya"
      styles={{ body: { paddingTop: 4, paddingBottom: "calc(20px + env(safe-area-inset-bottom))" }, wrapper: { borderRadius: "20px 20px 0 0", overflow: "hidden" } }}
    >
      {loose.length > 0 && <ul className="grid grid-cols-2 gap-2">{loose.map(tile)}</ul>}
      {groups.map((group) => (
        <section key={group.key} className="mt-4">
          <h2 className="mb-2 font-display text-sm font-extrabold text-tanah">{group.label}</h2>
          <ul className="grid grid-cols-2 gap-2">{group.children.map(tile)}</ul>
        </section>
      ))}
    </Drawer>
  );
}

// HP: tab bar di bawah layar supaya menu utama terjangkau ibu jari; sisanya di "Lainnya".
function BottomNav() {
  const location = useLocation();
  const entries = useNavEntries();
  const badges = useNavBadges();
  const [moreOpen, setMoreOpen] = useState(false);
  const tabs = entries.filter((entry): entry is NavLeaf => !isGroup(entry) && Boolean(entry.tab));
  const moreLeaves = flatten(entries).filter((leaf) => !tabs.includes(leaf));
  const moreActive = moreLeaves.some((leaf) => leaf.key === location.pathname);
  const moreBadge = moreLeaves.reduce((sum, leaf) => sum + (badges[leaf.key] ?? 0), 0);

  return (
    <>
      <nav
        aria-label="Menu utama"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-garis bg-white/95 backdrop-blur"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <ul className="mx-auto flex max-w-lg">
          {tabs.map((leaf) => (
            <li key={leaf.key} className="min-w-0 flex-1">
              <TabLink to={leaf.key} icon={leaf.icon} label={leaf.shortLabel ?? leaf.label} badge={badges[leaf.key] ?? 0} />
            </li>
          ))}
          {moreLeaves.length > 0 && (
            <li className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => setMoreOpen(true)}
                aria-haspopup="dialog"
                className={`flex h-16 w-full flex-col items-center justify-center gap-1 text-[11px] font-bold ${moreActive ? "text-ladang" : "text-tanah"}`}
              >
                <Badge count={moreBadge} size="small" offset={[-6, 2]}>
                  <span className={`flex h-7 w-12 items-center justify-center rounded-full text-base ${moreActive ? "bg-matahari text-ladang" : "text-tanah"}`}>
                    <AppstoreOutlined />
                  </span>
                </Badge>
                Lainnya
              </button>
            </li>
          )}
        </ul>
      </nav>
      <MoreSheet open={moreOpen} onClose={() => setMoreOpen(false)} entries={entries} badges={badges} />
    </>
  );
}

// HP: bar atas ringkas (merek, lonceng, akun) + tab bar bawah.
export function MobileShell({ children }: { children: ReactNode }) {
  const showNotifications = useShowNotifications();
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-2 bg-ladang px-4">
        <Brand />
        <div className="flex items-center gap-1">
          {showNotifications && <NotificationBell tone="dark" />}
          <UserMenu variant="compact" />
        </div>
      </header>
      <main className="ph-bottom-nav-space min-w-0 flex-1 px-4 pt-5">{children}</main>
      <BottomNav />
    </div>
  );
}
