import { Link } from "react-router-dom";
import { Alert, Button, DatePicker, Descriptions, Form, Input, Modal, Segmented, Select, Tag, Tooltip } from "antd";
import type { TableColumnsType } from "antd";
import { CheckCircleOutlined } from "@ant-design/icons";
import { todayInJakarta, useForm } from "./useForm";
import { isDanaBelumCair, type Setoran, type SetoranStatus } from "../../service/setoran/model";
import { PageHeader } from "../../components/PageHeader";
import { ResponsiveTable } from "../../components/ResponsiveTable";
import { useIsMobile } from "../../hooks/useIsMobile";
import { guideFirst } from "../../lib/guide";
import { SETORAN_STATUS_COLOR, SETORAN_STATUS_LABEL } from "../../lib/labels";
import { formatDateTime, formatRupiah } from "../../lib/format";

const SummaryCard = ({ label, value, tone, hint }: { label: string; value: string; tone?: string; hint?: string }) => (
  <div className="rounded-xl border border-gray-200 px-4 py-3">
    <div className="text-xs text-gray-500">{label}</div>
    <div className={`mt-0.5 text-xl font-bold ${tone ?? ""}`}>{value}</div>
    {hint && <div className="mt-1 text-xs text-gray-500">{hint}</div>}
  </div>
);

const STATUS_FILTERS: (SetoranStatus | "semua")[] = ["semua", "menunggu", "sudah_ditransfer"];

// Daftar kerja Superadmin: dana ditarik manual dari dashboard Sumopod, ditransfer ke
// tengkulak, lalu barisnya ditandai di sini.
export function SetoranPage() {
  const {
    page,
    setPage,
    status,
    changeStatus,
    tengkulakId,
    changeTengkulak,
    tengkulakOptions,
    range,
    changeRange,
    setoranQuery,
    markingSetoran,
    openMarkModal,
    closeMarkModal,
    form,
    handleMarkSubmit,
    isMarking,
  } = useForm();
  const isMobile = useIsMobile();
  const summary = setoranQuery.data?.summary;

  const columns: TableColumnsType<Setoran> = [
    {
      title: "Tengkulak",
      render: (_, setoran) => (
        <>
          <b>{setoran.tengkulakName}</b>
          {setoran.tengkulakPhone && <div className="text-xs text-gray-500">{setoran.tengkulakPhone}</div>}
        </>
      ),
    },
    {
      title: "Tagihan",
      render: (_, setoran) => (
        <>
          <div>{setoran.invoiceNumber}</div>
          <div className="text-xs text-gray-500">Pesanan {setoran.orderNumber}</div>
        </>
      ),
    },
    {
      title: "Jumlah",
      align: "right",
      render: (_, setoran) => <span className="whitespace-nowrap font-semibold">{formatRupiah(setoran.amount)}</span>,
    },
    {
      // Sebelum tanggal ini dana belum cair di Sumopod, jadi belum bisa ditransfer.
      title: "Dana Cair (T+2)",
      render: (_, setoran) =>
        setoran.invoiceSettledAt ? (
          <span className={`whitespace-nowrap ${isDanaBelumCair(setoran) ? "text-gray-500" : ""}`}>{formatDateTime(setoran.invoiceSettledAt)}</span>
        ) : (
          <Tag color="default">Belum cair</Tag>
        ),
    },
    {
      title: "Status",
      render: (_, setoran) => (
        <div className="flex flex-wrap items-center gap-1">
          <Tag color={SETORAN_STATUS_COLOR[setoran.status]}>{SETORAN_STATUS_LABEL[setoran.status]}</Tag>
          {setoran.status === "menunggu" && isDanaBelumCair(setoran) && <Tag color="default">Dana belum cair</Tag>}
          {/* Koreksi sengketa menurunkan nilai barang setelah dananya ditransfer: nominalnya
              tidak diturunkan (uangnya sudah keluar), kelebihannya ditagih di luar sistem. */}
          {setoran.needsReview && (
            <Tooltip title={setoran.note ?? "Nilai barang turun setelah dana ditransfer. Periksa kelebihannya."}>
              <Tag color="volcano">Perlu diperiksa</Tag>
            </Tooltip>
          )}
        </div>
      ),
    },
    {
      title: "Ditransfer",
      render: (_, setoran) =>
        setoran.settledAt ? (
          <>
            <div className="whitespace-nowrap">{formatDateTime(setoran.settledAt)}</div>
            {setoran.settledByName && <div className="text-xs text-gray-500">{setoran.settledByName}</div>}
          </>
        ) : (
          "-"
        ),
    },
    {
      title: "Aksi",
      fixed: "right",
      render: (_, setoran, index) => (
        <div className="flex flex-wrap gap-1" {...guideFirst(index, "setoran-actions")}>
          {setoran.status === "menunggu" ? (
            // Dana yang belum cair di Sumopod belum bisa ditarik, jadi tombolnya dimatikan
            // supaya tidak ada baris yang ditandai padahal uangnya belum ada.
            <Tooltip title={isDanaBelumCair(setoran) ? "Dana belum cair di Sumopod, belum bisa ditransfer ke tengkulak." : undefined}>
              <Button
                size="small"
                type="primary"
                icon={<CheckCircleOutlined />}
                disabled={isDanaBelumCair(setoran)}
                onClick={() => openMarkModal(setoran)}
              >
                Tandai transfer
              </Button>
            </Tooltip>
          ) : (
            <Tooltip title={setoran.note ?? undefined}>
              <Tag color="green">Selesai</Tag>
            </Tooltip>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Setoran Tengkulak"
        subtitle="Nilai barang yang benar-benar diterima dapur, yang harus diteruskan ke tengkulak. Lahir saat pesanan selesai — dana prabayar ditahan platform sampai barangnya sampai. Transfernya dilakukan manual lalu ditandai di sini."
        actions={
          <Link to="/pendapatan">
            <Button block={isMobile}>Ringkasan Pendapatan</Button>
          </Link>
        }
        guide={[
          {
            target: "setoran-filters",
            title: "Saring daftar",
            description:
              "Bawaannya hanya yang masih menunggu, karena ini daftar kerja. Rentang tanggal mengikuti tanggal kewajiban terbentuk, yaitu saat pesanannya selesai.",
          },
          {
            target: "setoran-actions",
            title: "Menandai transfer",
            description:
              "Tarik dananya dulu dari dashboard Sumopod, transfer ke tengkulak, baru tandai di sini. Tombolnya mati selama dana belum cair (T+2 setelah pembayaran).",
          },
        ]}
      />

      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SummaryCard
          label="Masih terutang"
          value={formatRupiah(summary?.totalMenunggu ?? 0)}
          tone="text-orange-600"
          hint="Dihitung dari seluruh hasil filter, bukan hanya halaman ini"
        />
        <SummaryCard label="Sudah ditransfer" value={formatRupiah(summary?.totalSudahDitransfer ?? 0)} tone="text-green-700" />
      </div>

      <div className="ph-filters mb-4 flex flex-wrap items-center gap-2.5" data-guide="setoran-filters">
        <Segmented<SetoranStatus | "semua">
          className="max-w-full overflow-x-auto"
          value={status ?? "semua"}
          onChange={(value) => changeStatus(value === "semua" ? undefined : value)}
          options={STATUS_FILTERS.map((value) => ({ value, label: value === "semua" ? "Semua" : SETORAN_STATUS_LABEL[value] }))}
        />
        <Select
          className="w-56"
          allowClear
          showSearch
          optionFilterProp="label"
          placeholder="Semua tengkulak"
          value={tengkulakId}
          onChange={changeTengkulak}
          options={tengkulakOptions}
        />
        <DatePicker.RangePicker
          value={range}
          onChange={(value) => changeRange(value)}
          format="D MMM YYYY"
          allowEmpty={[true, true]}
          disabledDate={(date) => date.isAfter(todayInJakarta(), "day")}
          placeholder={["Sejak awal", "Sampai sekarang"]}
        />
      </div>

      <ResponsiveTable
        rowKey="id"
        columns={columns}
        dataSource={setoranQuery.data?.items}
        loading={setoranQuery.isFetching}
        locale={{ emptyText: "Tidak ada kewajiban setoran. Kewajiban terbentuk saat tagihan dapur lunas." }}
        scroll={{ x: "max-content" }}
        pagination={{
          current: page,
          pageSize: 10,
          total: setoranQuery.data?.meta.total,
          onChange: setPage,
        }}
      />

      <Modal
        title="Tandai setoran sudah ditransfer"
        open={Boolean(markingSetoran)}
        onCancel={closeMarkModal}
        onOk={() => form.submit()}
        okText="Tandai sudah ditransfer"
        confirmLoading={isMarking}
      >
        <Alert
          className="mb-3"
          type="info"
          showIcon
          title="Tandai hanya setelah transfernya benar-benar dilakukan."
          description="Penandaan tidak bisa dibatalkan, dan percobaan kedua akan ditolak."
        />
        {markingSetoran && (
          <Descriptions column={1} size="small" className="mb-2">
            <Descriptions.Item label="Tengkulak">{markingSetoran.tengkulakName}</Descriptions.Item>
            <Descriptions.Item label="Tagihan">{markingSetoran.invoiceNumber}</Descriptions.Item>
            <Descriptions.Item label="Jumlah">
              <b>{formatRupiah(markingSetoran.amount)}</b>
            </Descriptions.Item>
            {markingSetoran.invoiceSettledAt && (
              <Descriptions.Item label="Dana cair">{formatDateTime(markingSetoran.invoiceSettledAt)}</Descriptions.Item>
            )}
          </Descriptions>
        )}
        <Form form={form} layout="vertical" onFinish={handleMarkSubmit}>
          <Form.Item name="note" label="Catatan (Opsional)" rules={[{ max: 500 }]} extra="Mis. bank dan nomor referensi transfernya.">
            <Input.TextArea rows={2} placeholder="mis. Transfer BCA 31 Okt 2026, ref 00123" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
