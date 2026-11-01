import { Link } from "react-router-dom";
import { Alert, Button, Descriptions, Divider, Form, Input, Modal, Popconfirm, Segmented, Select, Tag } from "antd";
import type { TableColumnsType } from "antd";
import { QrcodeOutlined, ReloadOutlined, StopOutlined } from "@ant-design/icons";
import { useForm } from "./useForm";
import { TagihanStatusNotice, TagihanStatusTag } from "./TagihanParts";
import { isPaymentLinkAktif, isTagihanJatuhTempo, type InvoiceStatus, type Tagihan } from "../../service/tagihan/model";
import { useRole } from "../../hooks/useRole";
import { PageHeader } from "../../components/PageHeader";
import { ReadOnlyBadge } from "../../components/ReadOnlyBadge";
import { ResponsiveTable } from "../../components/ResponsiveTable";
import { guideFirst } from "../../lib/guide";
import { INVOICE_STATUS_LABEL } from "../../lib/labels";
import { formatDateTime, formatRupiah } from "../../lib/format";

const STATUS_FILTERS: (InvoiceStatus | "semua")[] = ["semua", "ditahan", "menunggu_pembayaran", "lunas", "batal"];

// Peringatan yang wajib dibaca sebelum kode pembayaran diterbitkan: QRIS yang sudah
// terbit tidak bisa dicabut, jadi jalur sengketa atas pesanan itu ikut tertutup.
const SENGKETA_WARNING =
  "Setelah kode pembayaran diterbitkan, sengketa baru atas pesanan ini tidak bisa diajukan lagi — kode QRIS yang sudah terbit tidak dapat dicabut. Pastikan tidak ada masalah dengan barang yang diterima.";

// Dapur (Akuntan/Kepala) melihat tagihan dapurnya; Superadmin melihat semua dan bisa membatalkan.
export function TagihanPage() {
  const {
    page,
    setPage,
    status,
    changeStatus,
    kitchenId,
    changeKitchen,
    kitchenOptions,
    tagihanQuery,
    detailTagihan,
    setDetailTagihan,
    handleTerbitkanLink,
    issuingId,
    issuedTagihan,
    closeIssuedModal,
    cancellingTagihan,
    openCancelModal,
    closeCancelModal,
    batalkanForm,
    handleBatalkanSubmit,
    isCancelling,
  } = useForm();
  const { isAdmin, isAkuntan, isKepala, myKitchen } = useRole();

  // Hanya Akuntan Dapur yang boleh menerbitkan kode; Kepala Dapur hanya baca.
  const canPay = (tagihan: Tagihan) => isAkuntan && tagihan.status === "menunggu_pembayaran";
  const linkAktif = (tagihan: Tagihan) => isPaymentLinkAktif(tagihan);

  const renderPayButtons = (tagihan: Tagihan, size: "small" | "middle" = "small") => {
    if (!canPay(tagihan)) return null;
    // Kode yang masih hidup langsung dipakai; "Perbarui kode" untuk menerbitkan ulang
    // kalau kodenya sudah kedaluwarsa atau hilang.
    if (linkAktif(tagihan)) {
      return (
        <>
          <a href={tagihan.paymentUrl!} target="_blank" rel="noreferrer">
            <Button size={size} type="primary" icon={<QrcodeOutlined />}>
              Bayar
            </Button>
          </a>
          <Popconfirm
            title="Perbarui kode pembayaran?"
            description={<div className="max-w-xs">Kode yang lama akan diganti. {SENGKETA_WARNING}</div>}
            okText="Perbarui kode"
            onConfirm={() => handleTerbitkanLink(tagihan)}
          >
            <Button size={size} icon={<ReloadOutlined />} loading={issuingId === tagihan.id}>
              Perbarui kode
            </Button>
          </Popconfirm>
        </>
      );
    }
    return (
      <Popconfirm
        title="Terbitkan kode pembayaran QRIS?"
        description={<div className="max-w-xs">{SENGKETA_WARNING}</div>}
        okText="Terbitkan kode"
        onConfirm={() => handleTerbitkanLink(tagihan)}
      >
        <Button size={size} type="primary" icon={<QrcodeOutlined />} loading={issuingId === tagihan.id}>
          {tagihan.linkAttempt > 0 ? "Terbitkan kode baru" : "Dapatkan kode pembayaran"}
        </Button>
      </Popconfirm>
    );
  };

  const columns: TableColumnsType<Tagihan> = [
    {
      title: "No. Tagihan",
      render: (_, tagihan) => (
        <>
          <b>{tagihan.invoiceNumber}</b>
          <div className="text-xs text-gray-500">Pesanan {tagihan.orderNumber}</div>
        </>
      ),
    },
    ...(isAdmin ? [{ title: "Dapur", dataIndex: "kitchenName" as const }] : []),
    {
      title: "Total",
      align: "right",
      // Tidak dipecah ke nilai barang + biaya layanan untuk dapur: biaya layanan sengaja
      // tidak dirinci. Superadmin melihat rinciannya di modal detail.
      render: (_, tagihan) => <span className="whitespace-nowrap font-semibold">{formatRupiah(tagihan.totalAmount)}</span>,
    },
    {
      title: "Jatuh Tempo",
      render: (_, tagihan) => (
        <span className={`whitespace-nowrap ${isTagihanJatuhTempo(tagihan) ? "font-semibold text-red-600" : ""}`}>{formatDateTime(tagihan.dueAt)}</span>
      ),
    },
    { title: "Status", render: (_, tagihan) => <TagihanStatusTag tagihan={tagihan} /> },
    {
      title: "Aksi",
      fixed: "right",
      render: (_, tagihan, index) => (
        <div className="flex flex-wrap gap-1" {...guideFirst(index, "tagihan-actions")}>
          <Button size="small" onClick={() => setDetailTagihan(tagihan)}>
            Detail
          </Button>
          {renderPayButtons(tagihan)}
          {isAdmin && tagihan.status !== "lunas" && tagihan.status !== "batal" && (
            <Button size="small" danger icon={<StopOutlined />} onClick={() => openCancelModal(tagihan)}>
              Batalkan
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Tagihan"
        subtitle={
          isAdmin ? (
            "Tagihan QRIS seluruh dapur, terbit otomatis saat pesanan selesai."
          ) : (
            <span>
              Tagihan <b>{myKitchen?.name}</b> atas pesanan yang sudah selesai.
            </span>
          )
        }
        actions={isKepala && <ReadOnlyBadge />}
        guide={[
          {
            target: "tagihan-status",
            title: "Saring status",
            description:
              "Ditahan berarti masih ada sengketa yang belum selesai, jadi belum bisa dibayar. Menunggu Pembayaran siap dibayar lewat QRIS.",
          },
          isAkuntan
            ? {
                target: "tagihan-actions",
                title: "Membayar tagihan",
                description:
                  "Klik Dapatkan kode pembayaran untuk menerbitkan kode QRIS, lalu klik Bayar. Setelah kode terbit, sengketa baru atas pesanan itu tidak bisa diajukan lagi.",
              }
            : {
                target: "tagihan-actions",
                title: "Detail tagihan",
                description: isAdmin
                  ? "Lihat rincian nilai barang, biaya layanan, dan biaya gateway. Tagihan yang belum lunas dapat dibatalkan."
                  : "Kepala Dapur dapat melihat tagihan, tetapi pembayarannya dilakukan Akuntan Dapur.",
              },
        ]}
      />

      <div className="ph-filters mb-4 flex flex-wrap items-center gap-2.5">
        <div data-guide="tagihan-status">
          <Segmented<InvoiceStatus | "semua">
            className="max-w-full overflow-x-auto"
            value={status ?? "semua"}
            onChange={(value) => changeStatus(value === "semua" ? undefined : value)}
            options={STATUS_FILTERS.map((value) => ({ value, label: value === "semua" ? "Semua" : INVOICE_STATUS_LABEL[value] }))}
          />
        </div>
        {isAdmin && (
          <Select
            className="w-56"
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder="Semua dapur"
            value={kitchenId}
            onChange={changeKitchen}
            options={kitchenOptions}
          />
        )}
      </div>

      <ResponsiveTable
        rowKey="id"
        columns={columns}
        dataSource={tagihanQuery.data?.items}
        loading={tagihanQuery.isFetching}
        locale={{ emptyText: "Belum ada tagihan. Tagihan terbit otomatis saat pesanan selesai." }}
        scroll={{ x: "max-content" }}
        pagination={{
          current: page,
          pageSize: 10,
          total: tagihanQuery.data?.meta.total,
          onChange: setPage,
        }}
      />

      <Modal
        title={`Tagihan ${detailTagihan?.invoiceNumber ?? ""}`}
        open={Boolean(detailTagihan)}
        onCancel={() => setDetailTagihan(null)}
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            {detailTagihan && (
              <Link to={`/pesanan?order=${detailTagihan.orderId}`}>
                <Button>Lihat pesanan</Button>
              </Link>
            )}
            {detailTagihan && renderPayButtons(detailTagihan, "middle")}
            <Button type="primary" onClick={() => setDetailTagihan(null)}>
              Tutup
            </Button>
          </div>
        }
      >
        {detailTagihan && (
          <>
            <TagihanStatusNotice tagihan={detailTagihan} />

            <Descriptions column={1} size="small" className="mt-3">
              <Descriptions.Item label="Pesanan">{detailTagihan.orderNumber}</Descriptions.Item>
              {isAdmin && <Descriptions.Item label="Dapur">{detailTagihan.kitchenName}</Descriptions.Item>}
              {/* Rincian nilai barang dan biaya layanan hanya untuk Superadmin: biaya
                  layanan tidak dirinci ke dapur, dapur hanya melihat satu angka total. */}
              {isAdmin && (
                <>
                  <Descriptions.Item label="Nilai barang">{formatRupiah(detailTagihan.goodsAmount)}</Descriptions.Item>
                  <Descriptions.Item label="Biaya layanan">{formatRupiah(detailTagihan.feeAmount)}</Descriptions.Item>
                </>
              )}
              <Descriptions.Item label="Total tagihan">
                <b>{formatRupiah(detailTagihan.totalAmount)}</b>
              </Descriptions.Item>
              <Descriptions.Item label="Jatuh tempo">{formatDateTime(detailTagihan.dueAt)}</Descriptions.Item>
              {detailTagihan.paidAt && <Descriptions.Item label="Dibayar">{formatDateTime(detailTagihan.paidAt)}</Descriptions.Item>}
              {detailTagihan.paidAmount != null && (
                <Descriptions.Item label="Nominal dibayar">{formatRupiah(detailTagihan.paidAmount)}</Descriptions.Item>
              )}
              {detailTagihan.paymentChannelUsed && <Descriptions.Item label="Kanal">{detailTagihan.paymentChannelUsed}</Descriptions.Item>}
              {/* Biaya gateway dan dana cair adalah urusan platform, bukan dapur. */}
              {isAdmin && detailTagihan.gatewayFee != null && (
                <Descriptions.Item label="Biaya gateway">{formatRupiah(detailTagihan.gatewayFee)}</Descriptions.Item>
              )}
              {isAdmin && detailTagihan.netAmount != null && (
                <Descriptions.Item label="Diterima dari gateway">{formatRupiah(detailTagihan.netAmount)}</Descriptions.Item>
              )}
              {isAdmin && (
                <Descriptions.Item label="Dana cair (T+2)">
                  {detailTagihan.settledAt ? formatDateTime(detailTagihan.settledAt) : <span className="text-gray-500">Belum cair</span>}
                </Descriptions.Item>
              )}
              {detailTagihan.linkExpiresAt && (
                <Descriptions.Item label="Kode berlaku sampai">
                  {formatDateTime(detailTagihan.linkExpiresAt)}
                  {!linkAktif(detailTagihan) && <Tag className="ml-2">Kedaluwarsa</Tag>}
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Terbit">{formatDateTime(detailTagihan.createdAt)}</Descriptions.Item>
            </Descriptions>

            {isAkuntan && detailTagihan.status === "menunggu_pembayaran" && (
              <>
                <Divider className="my-3" />
                <Alert type="warning" showIcon title="Sebelum meminta kode pembayaran" description={SENGKETA_WARNING} />
              </>
            )}
          </>
        )}
      </Modal>

      {/* Link pembayaran tidak dibuka otomatis: window.open setelah await kena pemblokir
          popup di sebagian browser, jadi pengguna menekan tautannya sendiri. */}
      <Modal
        title="Kode pembayaran siap"
        open={Boolean(issuedTagihan)}
        onCancel={closeIssuedModal}
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <Button onClick={closeIssuedModal}>Tutup</Button>
            {issuedTagihan?.paymentUrl && (
              <a href={issuedTagihan.paymentUrl} target="_blank" rel="noreferrer">
                <Button type="primary" icon={<QrcodeOutlined />}>
                  Buka halaman pembayaran
                </Button>
              </a>
            )}
          </div>
        }
      >
        {issuedTagihan && (
          <Descriptions column={1} size="small" className="mt-2">
            <Descriptions.Item label="Tagihan">{issuedTagihan.invoiceNumber}</Descriptions.Item>
            <Descriptions.Item label="Total">
              <b>{formatRupiah(issuedTagihan.totalAmount)}</b>
            </Descriptions.Item>
            <Descriptions.Item label="Jatuh tempo">{formatDateTime(issuedTagihan.dueAt)}</Descriptions.Item>
            {issuedTagihan.linkExpiresAt && (
              <Descriptions.Item label="Kode berlaku sampai">{formatDateTime(issuedTagihan.linkExpiresAt)}</Descriptions.Item>
            )}
          </Descriptions>
        )}
      </Modal>

      <Modal
        title={`Batalkan tagihan ${cancellingTagihan?.invoiceNumber ?? ""}`}
        open={Boolean(cancellingTagihan)}
        onCancel={closeCancelModal}
        onOk={() => batalkanForm.submit()}
        okText="Batalkan tagihan"
        okButtonProps={{ danger: true }}
        confirmLoading={isCancelling}
      >
        <Alert
          className="mb-3"
          type="warning"
          showIcon
          title="Tagihan yang dibatalkan tidak bisa dibayar lagi."
          description="Pakai ini hanya kalau tagihannya salah terbit. Tagihan yang sudah lunas tidak dapat dibatalkan."
        />
        <Form form={batalkanForm} layout="vertical" onFinish={handleBatalkanSubmit}>
          <Form.Item name="reason" label="Alasan pembatalan (Opsional)" rules={[{ max: 500 }]}>
            <Input.TextArea rows={3} placeholder="mis. tagihan salah terbit, pesanan diulang" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
