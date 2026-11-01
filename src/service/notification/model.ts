import { z } from "zod";
import { paginationMetaSchema } from "../order/model";

// Jenis aktivitas rantai pasok; isi pesan sudah dirangkai backend.
export const notificationTypeSchema = z.enum([
  "pesanan_baru",
  "pesanan_diproses",
  "pesanan_ditolak",
  "pesanan_dikirim",
  "pesanan_selesai",
  "stok_habis",
  "stok_menipis",
  "sengketa_dibuka",
  "sengketa_pesan",
  "sengketa_usulan",
  "sengketa_usulan_ditolak",
  "sengketa_eskalasi",
  "sengketa_selesai",
  "tagihan_diterbitkan",
  "tagihan_prabayar",
  "tagihan_lunas",
  "tagihan_jatuh_tempo",
  // Satu-satunya notifikasi pembayaran yang dikirim ke tengkulak, dan sengaja tanpa
  // nominal: dapur sudah melunasi, barang boleh dikirim.
  "pembayaran_diterima",
]);
export type NotificationType = z.infer<typeof notificationTypeSchema>;

export const notificationSchema = z.object({
  id: z.string(),
  type: notificationTypeSchema,
  title: z.string(),
  message: z.string(),
  // Pesanan/produk terkait; null kalau datanya sudah dihapus.
  orderId: z.string().nullable(),
  productId: z.string().nullable(),
  isRead: z.boolean(),
  readAt: z.string().nullable(),
  createdAt: z.string(),
});
export type Notification = z.infer<typeof notificationSchema>;

export const paginatedNotificationsSchema = z.object({
  items: z.array(notificationSchema),
  meta: paginationMetaSchema,
});
export type PaginatedNotifications = z.infer<typeof paginatedNotificationsSchema>;

export const unreadCountSchema = z.object({ unread: z.number() });

export const markAllReadSchema = z.object({ updated: z.number() });

// Backend hanya mengembalikan notifikasi milik pemanggil, terbaru dulu.
export interface NotificationListParams {
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
}
