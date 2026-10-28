import { useNavigate } from "react-router-dom";
import type { Notification } from "../../service/notification/model";
import { useMarkNotificationRead } from "../../react-query/useNotification";
import { NOTIFICATION_ICON, notificationLink } from "../../lib/notification";
import { formatRelativeTime } from "../../lib/format";

interface NotificationItemProps {
  notification: Notification;
  // Dipanggil setelah klik, mis. untuk menutup popover lonceng.
  onOpen?: () => void;
  compact?: boolean;
}

// Satu baris notifikasi; klik = tandai dibaca lalu buka halaman terkait.
export function NotificationItem({ notification, onOpen, compact }: NotificationItemProps) {
  const navigate = useNavigate();
  const markRead = useMarkNotificationRead();
  const { icon, color } = NOTIFICATION_ICON[notification.type];
  const link = notificationLink(notification);

  const open = () => {
    if (!notification.isRead) markRead.mutate(notification.id);
    onOpen?.();
    if (link) navigate(link);
  };

  return (
    <button
      type="button"
      onClick={open}
      className={`flex w-full gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-gray-100 ${
        notification.isRead ? "" : "bg-[#FBF5E4]"
      }`}
    >
      <span
        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-base"
        style={{ color, backgroundColor: `${color}1a` }}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-start justify-between gap-2">
          <span className={`text-sm ${notification.isRead ? "font-medium text-gray-700" : "font-semibold text-gray-900"}`}>
            {notification.title}
          </span>
          {!notification.isRead && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-matahari" aria-label="Belum dibaca" />}
        </span>
        <span className={`mt-0.5 block text-sm text-gray-600 ${compact ? "line-clamp-2" : ""}`}>{notification.message}</span>
        <span className="mt-1 block text-xs text-gray-400">{formatRelativeTime(notification.createdAt)}</span>
      </span>
    </button>
  );
}
