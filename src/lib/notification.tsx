import type { ReactNode } from "react";
import {
  AlertOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CommentOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  DollarOutlined,
  FileDoneOutlined,
  InboxOutlined,
  QrcodeOutlined,
  SafetyCertificateOutlined,
  ShoppingCartOutlined,
  SolutionOutlined,
  StopOutlined,
  TruckOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import type { Notification, NotificationType } from "../service/notification/model";

export const NOTIFICATION_ICON: Record<NotificationType, { icon: ReactNode; color: string }> = {
  pesanan_baru: { icon: <ShoppingCartOutlined />, color: "#fa8c16" },
  pesanan_diproses: { icon: <CheckCircleOutlined />, color: "#2E7D8C" },
  pesanan_ditolak: { icon: <CloseCircleOutlined />, color: "#ff4d4f" },
  pesanan_dikirim: { icon: <TruckOutlined />, color: "#722ed1" },
  pesanan_selesai: { icon: <InboxOutlined />, color: "#52c41a" },
  stok_habis: { icon: <ExclamationCircleOutlined />, color: "#ff4d4f" },
  stok_menipis: { icon: <WarningOutlined />, color: "#faad14" },
  sengketa_dibuka: { icon: <AlertOutlined />, color: "#fa541c" },
  sengketa_pesan: { icon: <CommentOutlined />, color: "#2E7D8C" },
  sengketa_usulan: { icon: <SolutionOutlined />, color: "#faad14" },
  sengketa_usulan_ditolak: { icon: <StopOutlined />, color: "#ff4d4f" },
  sengketa_eskalasi: { icon: <SafetyCertificateOutlined />, color: "#cf1322" },
  sengketa_selesai: { icon: <FileDoneOutlined />, color: "#52c41a" },
  tagihan_diterbitkan: { icon: <QrcodeOutlined />, color: "#2E7D8C" },
  tagihan_prabayar: { icon: <QrcodeOutlined />, color: "#fa8c16" },
  tagihan_lunas: { icon: <DollarOutlined />, color: "#52c41a" },
  tagihan_jatuh_tempo: { icon: <ClockCircleOutlined />, color: "#ff4d4f" },
  pembayaran_diterima: { icon: <DollarOutlined />, color: "#52c41a" },
};

// Halaman tujuan saat notifikasi diklik: peringatan stok ke Stok Produk, sengketa ke sengketa pesanannya,
// tagihan ke halaman Tagihan, sisanya ke detail pesanannya. `pembayaran_diterima` ikut
// jalur terakhir dengan sengaja: yang perlu dilakukan tengkulak ada di detail pesanan
// (menandai barang dikirim), dan ia tidak punya akses ke halaman Tagihan.
export function notificationLink(notification: Notification): string | null {
  if (notification.type === "stok_habis" || notification.type === "stok_menipis") return "/stok";
  if (notification.type.startsWith("sengketa_")) return notification.orderId ? `/sengketa?order=${notification.orderId}` : "/sengketa";
  // Entity notifikasi hanya punya slot relasi `order`, jadi notifikasi tagihan pun membawa
  // orderId. Detail pesanan menampilkan ringkasan tagihan beserta tombol bayarnya, tapi
  // halaman Tagihan lebih langsung untuk urusan pembayaran.
  if (notification.type.startsWith("tagihan_")) return "/tagihan";
  return notification.orderId ? `/pesanan?order=${notification.orderId}` : null;
}
