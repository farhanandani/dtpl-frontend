import type { ReactNode } from "react";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  InboxOutlined,
  ShoppingCartOutlined,
  TruckOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import type { Notification, NotificationType } from "../service/notification/model";

export const NOTIFICATION_ICON: Record<NotificationType, { icon: ReactNode; color: string }> = {
  pesanan_baru: { icon: <ShoppingCartOutlined />, color: "#fa8c16" },
  pesanan_diproses: { icon: <CheckCircleOutlined />, color: "#1677ff" },
  pesanan_ditolak: { icon: <CloseCircleOutlined />, color: "#ff4d4f" },
  pesanan_dikirim: { icon: <TruckOutlined />, color: "#722ed1" },
  pesanan_selesai: { icon: <InboxOutlined />, color: "#52c41a" },
  stok_habis: { icon: <ExclamationCircleOutlined />, color: "#ff4d4f" },
  stok_menipis: { icon: <WarningOutlined />, color: "#faad14" },
};

// Halaman tujuan saat notifikasi diklik: peringatan stok ke Stok Produk, sisanya ke detail pesanannya.
export function notificationLink(notification: Notification): string | null {
  if (notification.type === "stok_habis" || notification.type === "stok_menipis") return "/stok";
  return notification.orderId ? `/pesanan?order=${notification.orderId}` : null;
}
