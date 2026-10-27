import { api } from "../../lib/request";
import type { ApiSuccess } from "../../lib/api-envelope";
import {
  markAllReadSchema,
  notificationSchema,
  paginatedNotificationsSchema,
  unreadCountSchema,
  type Notification,
  type NotificationListParams,
  type PaginatedNotifications,
} from "./model";

// Notifikasi dibuat backend saat status pesanan berubah atau stok habis/menipis.
export const notificationService = {
  async getAll(params: NotificationListParams = {}): Promise<PaginatedNotifications> {
    const response = await api.get<ApiSuccess<PaginatedNotifications>>("/notifications", { params });
    return paginatedNotificationsSchema.parse(response.data.data);
  },

  async getUnreadCount(): Promise<number> {
    const response = await api.get<ApiSuccess<{ unread: number }>>("/notifications/unread-count");
    return unreadCountSchema.parse(response.data.data).unread;
  },

  async markAsRead(id: string): Promise<Notification> {
    const response = await api.patch<ApiSuccess<Notification>>(`/notifications/${id}/read`);
    return notificationSchema.parse(response.data.data);
  },

  async markAllAsRead(): Promise<number> {
    const response = await api.patch<ApiSuccess<{ updated: number }>>("/notifications/read-all");
    return markAllReadSchema.parse(response.data.data).updated;
  },
};
