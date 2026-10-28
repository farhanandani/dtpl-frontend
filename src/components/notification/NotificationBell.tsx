import { useState } from "react";
import { Link } from "react-router-dom";
import { Badge, Button, Empty, Popover, Spin } from "antd";
import { BellOutlined } from "@ant-design/icons";
import { NotificationItem } from "./NotificationItem";
import { useMarkAllNotificationsRead, useNotifications, useUnreadNotificationCount } from "../../react-query/useNotification";

const PREVIEW_LIMIT = 5;

// Lonceng di header: badge jumlah belum dibaca dan beberapa notifikasi terbaru.
// tone="dark" untuk latar hijau ladang (sidebar & bar atas HP).
export function NotificationBell({ tone = "light" }: { tone?: "light" | "dark" }) {
  const [open, setOpen] = useState(false);
  const unreadQuery = useUnreadNotificationCount();
  // Daftar hanya diambil saat popover dibuka.
  const listQuery = useNotifications({ page: 1, limit: PREVIEW_LIMIT }, { enabled: open });
  const markAllRead = useMarkAllNotificationsRead();
  const unread = unreadQuery.data ?? 0;
  const items = listQuery.data?.items ?? [];

  const content = (
    <div className="w-[min(380px,calc(100vw-32px))]">
      <div className="flex items-center justify-between px-1 pb-2">
        <span className="font-semibold">Notifikasi</span>
        {unread > 0 && (
          <Button type="link" size="small" loading={markAllRead.isPending} onClick={() => markAllRead.mutate()}>
            Tandai semua dibaca
          </Button>
        )}
      </div>
      <div className="max-h-[420px] overflow-y-auto">
        {listQuery.isLoading ? (
          <div className="flex justify-center py-8">
            <Spin />
          </div>
        ) : items.length === 0 ? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Belum ada notifikasi" />
        ) : (
          items.map((notification) => (
            <NotificationItem key={notification.id} notification={notification} onOpen={() => setOpen(false)} compact />
          ))
        )}
      </div>
      <div className="mt-2 border-t border-gray-100 pt-2 text-center">
        <Link to="/notifikasi" onClick={() => setOpen(false)}>
          Lihat semua notifikasi
        </Link>
      </div>
    </div>
  );

  return (
    <Popover content={content} trigger="click" placement="bottomRight" open={open} onOpenChange={setOpen} arrow={false}>
      <Badge count={unread} size="small" overflowCount={99} offset={[-4, 4]}>
        <Button type="text" shape="circle" icon={<BellOutlined className="text-lg" style={tone === "dark" ? { color: "#F5F6EE" } : undefined} />} aria-label={`Notifikasi, ${unread} belum dibaca`} />
      </Badge>
    </Popover>
  );
}
