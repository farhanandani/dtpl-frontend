import { useState } from "react";
import { useMarkAllNotificationsRead, useNotifications, useUnreadNotificationCount } from "../../react-query/useNotification";

export type NotificationFilter = "semua" | "belum_dibaca";

const PAGE_SIZE = 10;

export function useForm() {
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<NotificationFilter>("semua");
  const notificationsQuery = useNotifications({ page, limit: PAGE_SIZE, unreadOnly: filter === "belum_dibaca" || undefined });
  const unreadQuery = useUnreadNotificationCount();
  const markAllRead = useMarkAllNotificationsRead();

  const changeFilter = (value: NotificationFilter) => {
    setFilter(value);
    setPage(1);
  };

  return {
    page,
    setPage,
    pageSize: PAGE_SIZE,
    filter,
    changeFilter,
    notificationsQuery,
    unread: unreadQuery.data ?? 0,
    markAllRead,
  };
}
