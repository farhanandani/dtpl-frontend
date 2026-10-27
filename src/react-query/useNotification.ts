import { useQueryClient } from "@tanstack/react-query";
import { notificationService } from "../service/notification";
import type { NotificationListParams } from "../service/notification/model";
import { useApiMutation, useApiQuery } from "./useHook";

// Belum ada push dari server, jadi badge diperbarui berkala dan saat tab kembali aktif.
const UNREAD_POLL_MS = 30_000;

export function useNotifications(params: NotificationListParams = {}, options: { enabled?: boolean } = {}) {
  return useApiQuery(["notifications", "list", params], () => notificationService.getAll(params), {
    enabled: options.enabled,
    refetchInterval: UNREAD_POLL_MS,
  });
}

export function useUnreadNotificationCount(enabled = true) {
  return useApiQuery(["notifications", "unread-count"], () => notificationService.getUnreadCount(), {
    enabled,
    staleTime: 0,
    refetchInterval: UNREAD_POLL_MS,
    refetchOnWindowFocus: true,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useApiMutation((id: string) => notificationService.markAsRead(id), {
    silent: true,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });
}

export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();
  return useApiMutation(() => notificationService.markAllAsRead(), {
    successMessage: "Semua notifikasi ditandai sudah dibaca",
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });
}
