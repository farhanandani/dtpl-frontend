import { Button, Empty, Popconfirm, Skeleton, Tag } from "antd";
import { useLinkRequests, useRespondLinkRequest } from "../../react-query/useTengkulak";
import type { LinkRequest } from "../../service/tengkulak/model";
import { PageHeader } from "../../components/PageHeader";
import { useMessage } from "../../hooks/useMessage";

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

const ANSWERED_TAG: Record<Exclude<LinkRequest["status"], "menunggu">, { color: string; label: string }> = {
  diterima: { color: "green", label: "Diterima" },
  ditolak: { color: "red", label: "Ditolak" },
};

// Permintaan dapur untuk menjadikan tengkulak pemasoknya. Tengkulak baru terhubung setelah menerima.
export function LinkRequestPage() {
  const requestsQuery = useLinkRequests();
  const respond = useRespondLinkRequest();
  const message = useMessage();
  const requests = requestsQuery.data ?? [];
  const pending = requests.filter((request) => request.status === "menunggu");
  const answered = requests.filter((request) => request.status !== "menunggu");

  const answer = (request: LinkRequest, accept: boolean) =>
    respond.mutate(
      { id: request.id, accept },
      {
        onSuccess: () => message.success(accept ? `Kamu sekarang terhubung dengan ${request.kitchen.name}` : `Permintaan ${request.kitchen.name} ditolak`),
      },
    );

  const isAnswering = (request: LinkRequest) => respond.isPending && respond.variables?.id === request.id;

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Permintaan Dapur"
        subtitle="Dapur yang ingin menjadikan kamu pemasoknya. Setelah kamu terima, dapur itu bisa mengirim pesanan kepadamu."
        guide={[
          { target: "link-request-pending", title: "Menunggu jawaban", description: "Terima untuk terhubung dengan dapur, atau tolak kalau kamu tidak ingin memasok dapur itu." },
          ...(requests.some((request) => request.status !== "menunggu")
            ? [{ target: "link-request-history", title: "Riwayat", description: "Permintaan yang sudah kamu jawab." }]
            : []),
        ]}
      />

      {requestsQuery.isLoading ? (
        <Skeleton active />
      ) : (
        <>
          <section className="mb-6" data-guide="link-request-pending">
            <h2 className="mb-2 text-base font-semibold">Menunggu jawaban ({pending.length})</h2>
            {pending.length === 0 ? (
              <div className="rounded-lg border border-gray-200 bg-white py-6">
                <Empty description="Tidak ada permintaan baru" />
              </div>
            ) : (
              <ul className="flex flex-col gap-2.5">
                {pending.map((request) => (
                  <li key={request.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white p-4">
                    <div className="min-w-0">
                      <div className="font-medium">{request.kitchen.name}</div>
                      <div className="text-sm text-gray-500">{request.kitchen.address}</div>
                      <div className="mt-1 text-xs text-gray-500">
                        Diminta {request.requestedByName ? `oleh ${request.requestedByName}, ` : ""}
                        {formatDateTime(request.createdAt)}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Popconfirm
                        title={`Tolak permintaan ${request.kitchen.name}?`}
                        description="Dapur ini tidak akan terhubung denganmu. Mereka bisa mengirim permintaan lagi nanti."
                        okText="Tolak"
                        okButtonProps={{ danger: true }}
                        cancelText="Batal"
                        onConfirm={() => answer(request, false)}
                      >
                        <Button danger disabled={isAnswering(request)}>
                          Tolak
                        </Button>
                      </Popconfirm>
                      <Button type="primary" loading={isAnswering(request) && respond.variables?.accept} onClick={() => answer(request, true)}>
                        Terima
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {answered.length > 0 && (
            <section data-guide="link-request-history">
              <h2 className="mb-2 text-base font-semibold">Riwayat</h2>
              <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200 bg-white">
                {answered.map((request) => {
                  const tag = ANSWERED_TAG[request.status as keyof typeof ANSWERED_TAG];
                  return (
                    <li key={request.id} className="flex items-center justify-between gap-3 px-4 py-3">
                      <div className="min-w-0">
                        <div className="font-medium">{request.kitchen.name}</div>
                        <div className="text-xs text-gray-500">Dijawab {formatDateTime(request.respondedAt ?? request.createdAt)}</div>
                      </div>
                      <Tag color={tag.color} className="m-0">
                        {tag.label}
                      </Tag>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
