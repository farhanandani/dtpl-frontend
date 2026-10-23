import type { Role } from "../store/useAuthStore";

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Superadmin",
  akuntan_dapur: "Akuntan Dapur",
  kepala_dapur: "Kepala Dapur",
  tengkulak: "Tengkulak",
};

// Warna preset antd <Tag color>. (Sprint 1 Figma: admin=blue, akuntan_dapur=gold, kepala_dapur=green)
export const ROLE_COLOR: Record<Role, string> = {
  admin: "blue",
  akuntan_dapur: "gold",
  kepala_dapur: "green",
  tengkulak: "purple",
};

export type OrderStatus = "menunggu" | "diproses" | "dikirim" | "selesai" | "ditolak";

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  menunggu: "Menunggu Konfirmasi",
  diproses: "Diproses",
  dikirim: "Dikirim",
  selesai: "Selesai",
  ditolak: "Ditolak",
};

export const RECEIPT_CONDITION_LABEL: Record<"sesuai" | "tidak_sesuai", string> = {
  sesuai: "Sesuai",
  tidak_sesuai: "Tidak sesuai",
};

export const ORDER_STATUS_COLOR: Record<OrderStatus, string> = {
  menunggu: "orange",
  diproses: "blue",
  dikirim: "purple",
  selesai: "green",
  ditolak: "red",
};

export type StockMovementType = "stok_awal" | "panen" | "pesanan" | "pesanan_ditolak";

export const STOCK_MOVEMENT_LABEL: Record<StockMovementType, string> = {
  stok_awal: "Stok Awal",
  panen: "Hasil Panen",
  pesanan: "Pesanan",
  pesanan_ditolak: "Pesanan Ditolak",
};

export const STOCK_MOVEMENT_COLOR: Record<StockMovementType, string> = {
  stok_awal: "default",
  panen: "green",
  pesanan: "blue",
  pesanan_ditolak: "orange",
};

// Halaman pertama setelah login, beda per role.
export function homePathFor(roles: Role[]): string {
  if (roles.includes("admin")) return "/kitchen";
  if (roles.includes("akuntan_dapur") || roles.includes("kepala_dapur")) return "/katalog";
  if (roles.includes("tengkulak")) return "/produk";
  return "/login";
}

// Minimal 8 karakter, memuat huruf dan angka.
export const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
export const PASSWORD_MESSAGE = "Kata sandi minimal 8 karakter serta memuat huruf dan angka";
