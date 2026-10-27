import { CheckOutlined } from "@ant-design/icons";
import { Button, Empty, Pagination, Segmented, Spin } from "antd";
import { useForm, type NotificationFilter } from "./useForm";
import { PageHeader } from "../../components/PageHeader";
import { NotificationItem } from "../../components/notification/NotificationItem";
import { formatNumber } from "../../lib/format";

// Notifikasi Aktivitas Rantai Pasok (SCM#41): pesanan dan stok, untuk dapur dan tengkulak.
export function NotificationPage() {
  const { page, setPage, pageSize, filter, changeFilter, notificationsQuery, unread, markAllRead } = useForm();
  const items = notificationsQuery.data?.items ?? [];
  const total = notificationsQuery.data?.meta.total ?? 0;

  const guide = [
    {
      target: "notification-filter",
      title: "Saring notifikasi",
      description: "Tampilkan semua notifikasi atau hanya yang belum dibaca.",
    },
    {
      target: "notification-list",
      title: "Buka aktivitas",
      description: "Klik notifikasi untuk menandainya sudah dibaca dan membuka pesanan atau stok yang terkait.",
    },
  ];

  return (
    <div>
      <PageHeader
        title="Notifikasi"
        subtitle="Aktivitas pesanan dan stok yang perlu Anda ketahui."
        guide={guide}
        actions={
          <Button icon={<CheckOutlined />} disabled={unread === 0} loading={markAllRead.isPending} onClick={() => markAllRead.mutate()}>
            Tandai semua dibaca
          </Button>
        }
      />

      <div data-guide="notification-filter" className="mb-4">
        <Segmented<NotificationFilter>
          value={filter}
          onChange={changeFilter}
          options={[
            { value: "semua", label: "Semua" },
            { value: "belum_dibaca", label: `Belum dibaca (${formatNumber(unread)})` },
          ]}
        />
      </div>

      <div data-guide="notification-list" className="rounded-xl border border-gray-200 p-2">
        {notificationsQuery.isLoading ? (
          <div className="flex justify-center py-12">
            <Spin />
          </div>
        ) : items.length === 0 ? (
          <Empty
            className="py-8"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={filter === "belum_dibaca" ? "Semua notifikasi sudah dibaca" : "Belum ada notifikasi"}
          />
        ) : (
          <div className="flex flex-col gap-1">
            {items.map((notification) => (
              <NotificationItem key={notification.id} notification={notification} />
            ))}
          </div>
        )}
      </div>

      {total > pageSize && (
        <div className="mt-4 flex justify-end">
          <Pagination current={page} pageSize={pageSize} total={total} onChange={setPage} showSizeChanger={false} />
        </div>
      )}
    </div>
  );
}
