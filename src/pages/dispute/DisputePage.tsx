import { Alert, Button, Segmented, Tag } from "antd";
import type { TableColumnsType } from "antd";
import { useForm } from "./useForm";
import { DisputeDrawer } from "./DisputeDrawer";
import type { DisputeStatus, DisputeSummary } from "../../service/dispute/model";
import { useRole } from "../../hooks/useRole";
import { PageHeader } from "../../components/PageHeader";
import { ReadOnlyBadge } from "../../components/ReadOnlyBadge";
import { guideFirst } from "../../lib/guide";
import { DISPUTE_PARTY_LABEL, DISPUTE_REASON_LABEL, DISPUTE_RESOLUTION_LABEL, DISPUTE_STATUS_COLOR, DISPUTE_STATUS_LABEL } from "../../lib/labels";
import { formatDateTime, formatRupiah } from "../../lib/format";
import { ResponsiveTable } from "../../components/ResponsiveTable";

const STATUS_OPTIONS: DisputeStatus[] = ["terbuka", "ditanggapi", "eskalasi", "selesai"];

// Sengketa pesanan. Dapur dan tengkulak: sengketa pesanannya. Superadmin: hanya yang dieskalasi.
export function DisputePage() {
  const { page, setPage, status, changeStatus, disputesQuery, linkedOrderId, clearOrderFilter, detailId, openDetail, closeDetail } = useForm();
  const { isAdmin, isKepala, isTengkulak, isDapurRole } = useRole();
  const asTengkulak = isTengkulak && !isDapurRole;
  const asAdmin = isAdmin && !isDapurRole && !isTengkulak;

  const subtitle = asAdmin
    ? "Sengketa yang dieskalasi dapur atau tengkulak untuk Anda putuskan."
    : asTengkulak
      ? "Keluhan dapur atas pesanan Anda, dan sengketa yang Anda ajukan."
      : "Keluhan dapur Anda atas pesanan, dan sengketa dari tengkulak.";

  const guide = [
    asAdmin
      ? {
          target: "dispute-status",
          title: "Sengketa dieskalasi",
          description: "Anda hanya melihat sengketa yang dieskalasi. Status Eskalasi berarti menunggu putusan Anda.",
        }
      : {
          target: "dispute-status",
          title: "Alur sengketa",
          description:
            "Terbuka: baru diajukan. Ditanggapi: pihak lawan sudah merespons. Eskalasi: Superadmin diminta menengahi. Selesai: disepakati atau diputus.",
        },
    {
      target: "dispute-actions",
      title: "Buka sengketa",
      description: asAdmin
        ? "Lihat isi pesanan dan percakapan kedua pihak, lalu klik Putuskan sengketa."
        : "Tanggapi, usulkan penyelesaian (koreksi nilai, retur, atau tidak dikabulkan), setujui usulan pihak lawan, atau eskalasi ke Superadmin.",
    },
    ...(asAdmin
      ? []
      : [
          {
            title: "Mengajukan sengketa",
            description: "Sengketa diajukan dari Detail pesanan berstatus Dikirim atau Selesai, lewat tombol Ajukan sengketa.",
          },
        ]),
  ];

  const columns: TableColumnsType<DisputeSummary> = [
    { title: "No. Pesanan", dataIndex: "orderNumber", render: (orderNumber: string) => <b>{orderNumber}</b> },
    ...(asAdmin
      ? [
          { title: "Dapur", dataIndex: "kitchenName" },
          { title: "Tengkulak", dataIndex: "tengkulakName" },
        ]
      : [asTengkulak ? { title: "Dapur", dataIndex: "kitchenName" } : { title: "Tengkulak", dataIndex: "tengkulakName" }]),
    { title: "Produk", dataIndex: "productName" },
    {
      title: "Masalah",
      render: (_, dispute) => (
        <div className="max-w-xs">
          <div className="font-medium">{DISPUTE_REASON_LABEL[dispute.reason]}</div>
          <div className="truncate text-xs text-gray-500" title={dispute.description}>
            {dispute.description}
          </div>
        </div>
      ),
    },
    { title: "Diajukan", dataIndex: "openedByParty", render: (party: DisputeSummary["openedByParty"]) => DISPUTE_PARTY_LABEL[party] },
    {
      title: "Status",
      render: (_, dispute) => (
        <>
          <Tag color={DISPUTE_STATUS_COLOR[dispute.status]}>{DISPUTE_STATUS_LABEL[dispute.status]}</Tag>
          {dispute.resolution && (
            <div className="mt-1 text-xs text-gray-500">
              {DISPUTE_RESOLUTION_LABEL[dispute.resolution]}
              {dispute.correctionAmount ? ` ${formatRupiah(dispute.correctionAmount)}` : ""}
            </div>
          )}
        </>
      ),
    },
    {
      title: "Diperbarui",
      dataIndex: "updatedAt",
      render: (updatedAt: string) => <span className="whitespace-nowrap">{formatDateTime(updatedAt)}</span>,
    },
    {
      title: "Aksi",
      fixed: "right",
      render: (_, dispute, index) => (
        <Button size="small" type={asAdmin && dispute.status === "eskalasi" ? "primary" : "default"} onClick={() => openDetail(dispute.id)} {...guideFirst(index, "dispute-actions")}>
          {asAdmin && dispute.status === "eskalasi" ? "Putuskan" : "Buka"}
        </Button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Sengketa Pesanan" subtitle={subtitle} actions={isKepala && <ReadOnlyBadge />} guide={guide} />

      {linkedOrderId && (
        <Alert
          className="mb-3"
          type="info"
          showIcon
          title={`Menampilkan sengketa untuk pesanan ${disputesQuery.data?.items[0]?.orderNumber ?? "terpilih"}.`}
          action={
            <Button size="small" onClick={clearOrderFilter}>
              Tampilkan semua
            </Button>
          }
        />
      )}

      <div data-guide="dispute-status">
        <Segmented<DisputeStatus | "semua">
          className="mb-3 max-w-full overflow-x-auto"
          value={status ?? "semua"}
          onChange={(value) => changeStatus(value === "semua" ? undefined : value)}
          options={[
            { value: "semua", label: "Semua" },
            ...(asAdmin ? (["eskalasi", "selesai"] as DisputeStatus[]) : STATUS_OPTIONS).map((s) => ({
              value: s,
              label: asAdmin && s === "eskalasi" ? "Menunggu putusan" : DISPUTE_STATUS_LABEL[s],
            })),
          ]}
        />
      </div>

      <ResponsiveTable
        rowKey="id"
        columns={columns}
        dataSource={disputesQuery.data?.items}
        loading={disputesQuery.isFetching}
        locale={{ emptyText: asAdmin ? "Belum ada sengketa yang dieskalasi" : "Belum ada sengketa" }}
        scroll={{ x: "max-content" }}
        pagination={{
          current: page,
          pageSize: 10,
          total: disputesQuery.data?.meta.total,
          onChange: setPage,
        }}
      />

      <DisputeDrawer disputeId={detailId} onClose={closeDetail} />
    </div>
  );
}
