import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertOutlined, CheckCircleOutlined, TruckOutlined } from "@ant-design/icons";
import { Alert, Badge, Button, Descriptions, Divider, Form, Input, Modal, Segmented, Spin, Tabs, Tag, Timeline, Tooltip } from "antd";
import type { TableColumnsType } from "antd";
import { useForm } from "./useForm";
import { ReceiveOrderModal } from "./ReceiveOrderModal";
import { OpenDisputeModal } from "./OpenDisputeModal";
import { ORDER_VIEW_STATUSES, type Order, type OrderStatus, type OrderView } from "../../service/order/model";
import { useRole } from "../../hooks/useRole";
import { PageHeader } from "../../components/PageHeader";
import { guideFirst } from "../../lib/guide";
import { ReadOnlyBadge } from "../../components/ReadOnlyBadge";
import { INVOICE_STATUS_COLOR, INVOICE_STATUS_LABEL, ORDER_STATUS_COLOR, ORDER_STATUS_LABEL, RECEIPT_CONDITION_LABEL } from "../../lib/labels";
import { formatConversion, formatDate, formatDateTime, formatEstimatedWeight, formatNumber, formatRupiah } from "../../lib/format";
import { ResponsiveTable } from "../../components/ResponsiveTable";
import { OrderTagihanPanel } from "./OrderTagihanPanel";

const StatusTag = ({ status }: { status: Order["status"] }) => <Tag color={ORDER_STATUS_COLOR[status]}>{ORDER_STATUS_LABEL[status]}</Tag>;

// Penanda pembayaran prabayar, untuk semua peran. Hanya relevan saat pesanan `diproses`:
// di situlah tagihan menahan pengiriman. Begitu barang dikirim, lunasnya sudah pasti.
const PaymentTag = ({ order }: { order: Order }) => {
  if (order.status !== "diproses" || order.invoiceStatus === null) return null;
  return order.invoiceStatus === "lunas" ? <Tag color="green">Sudah dibayar</Tag> : <Tag color="orange">Belum dibayar</Tag>;
};

// Sengketa hanya untuk pesanan yang barangnya sudah dikirim.
const canDispute = (order: Order) => order.status === "dikirim" || order.status === "selesai";
const hasCorrection = (order: Order) => (order.correctionAmount ?? 0) > 0;

// Angka yang relevan untuk pembaca. Untuk dapur `totalDibayar` sudah termasuk biaya
// layanan — itu nilai AKHIR yang seharusnya ditanggung, dan sengaja tidak dirinci. Beda
// dari `tagihan.totalAmount` yang beku di nilai pesanan dan sudah dibayar di muka, jadi
// labelnya tidak boleh sama-sama "Total". Untuk tengkulak field itu tidak ada sama sekali,
// jadi jatuh ke nilai akhir barangnya.
const nilaiTampil = (order: Order) => order.totalDibayar ?? order.finalPrice ?? order.totalPrice;

// `totalPrice` ditulis ulang jadi nilai yang DITERIMA begitu pesanan selesai, jadi nilai
// seperti saat dipesan harus dibaca dari `orderedPrice`. Dikembalikan hanya kalau memang
// berbeda, supaya tidak ada angka dicoret tanpa alasan.
const nilaiDipesanBerbeda = (order: Order) => {
  const dipesan = order.orderedPrice;
  const akhir = order.finalPrice ?? order.totalPrice;
  return dipesan != null && Math.abs(dipesan - akhir) >= 0.01 ? dipesan : null;
};

const SummaryCard = ({ label, value, tone }: { label: string; value: string; tone?: string }) => (
  <div className="rounded-xl border border-gray-200 px-4 py-3">
    <div className="text-xs text-gray-500">{label}</div>
    <div className={`mt-0.5 text-lg font-bold ${tone ?? ""}`}>{value}</div>
  </div>
);

// Dapur (Akuntan/Kepala): "Pesanan Saya". Tengkulak: "Pesanan Masuk".
export function OrderPage() {
  const {
    page,
    setPage,
    view,
    changeView,
    status,
    changeStatus,
    ordersQuery,
    detailOrder,
    setDetailOrder,
    orderDetail,
    isLoadingDetail,
    acceptOrder,
    shipOrder,
    busyId,
    receivingOrder,
    openReceiveModal,
    closeReceiveModal,
    rejectingOrder,
    rejectForm,
    openRejectModal,
    closeRejectModal,
    handleRejectSubmit,
    isRejecting,
  } = useForm();
  const { isAkuntan, isKepala, isTengkulak, isDapurRole } = useRole();
  // Kalau user kebetulan punya role dapur dan tengkulak sekaligus, tampilkan sudut pandang dapur.
  const asTengkulak = isTengkulak && !isDapurRole;
  // Pesanan yang sedang diajukan sengketanya.
  const [disputingOrder, setDisputingOrder] = useState<Order | null>(null);

  const counts = ordersQuery.data?.summary.counts;
  // Status di modal detail ikut data terbaru begitu detail selesai dimuat.
  const shownOrder = orderDetail ?? detailOrder;
  const completedValue = ordersQuery.data?.summary.completedValue ?? 0;
  // Jumlah pesanan yang menunggu tindakan pengguna ini, ditampilkan sebagai badge di tab.
  const needsAction = asTengkulak ? (counts?.menunggu ?? 0) : isAkuntan ? (counts?.dikirim ?? 0) : 0;
  const viewTotal = (target: OrderView) => ORDER_VIEW_STATUSES[target].reduce((sum, s) => sum + (counts?.[s] ?? 0), 0);

  const subtitle = asTengkulak ? "Pesanan dari dapur untuk produk Anda." : "Pesanan dapur Anda ke tengkulak.";

  const guide = [
    {
      target: "order-tabs",
      title: asTengkulak ? "Pesanan masuk dan riwayat" : "Pesanan aktif dan riwayat",
      description: asTengkulak
        ? "Pesanan Masuk berisi pesanan yang masih berjalan. Riwayat Penjualan berisi pesanan yang selesai atau ditolak, beserta total penjualan."
        : "Pesanan Aktif berisi pesanan yang masih berjalan. Riwayat Pesanan berisi pesanan yang selesai atau ditolak.",
    },
    { target: "order-status", title: "Saring status", description: "Tampilkan pesanan per status. Angka di tiap tombol adalah jumlah pesanannya." },
    asTengkulak
      ? {
          target: "order-actions",
          title: "Memproses pesanan",
          description:
            "Terima atau tolak pesanan baru (penolakan wajib disertai alasan). Setelah diterima, dapur harus melunasi pembayaran dulu — tombol Tandai dikirim baru aktif begitu statusnya Sudah dibayar.",
        }
      : isAkuntan
        ? {
            target: "order-actions",
            title: "Konfirmasi penerimaan",
            description:
              "Begitu tengkulak menerima pesanan, tagihannya terbit dan harus dibayar dulu supaya barang dikirim — tombol bayarnya ada di Detail. Saat barang tiba, klik Konfirmasi diterima lalu isi jumlah yang diterima dan kondisinya.",
          }
        : { target: "order-actions", title: "Detail pesanan", description: "Kepala Dapur dapat melihat pesanan, tetapi tidak mengubahnya." },
    { target: "order-actions", title: "Riwayat status", description: "Tombol Detail menampilkan setiap perubahan status beserta waktu dan pelakunya." },
  ];

  const renderActions = (order: Order, index: number) => (
    <div className="flex flex-wrap gap-1" {...guideFirst(index, "order-actions")}>
      <Button size="small" onClick={() => setDetailOrder(order)}>
        Detail
      </Button>
      {asTengkulak && order.status === "menunggu" && (
        <>
          <Button size="small" color="green" variant="solid" loading={busyId === order.id} onClick={() => acceptOrder.mutate(order.id)}>
            Terima
          </Button>
          <Button size="small" danger onClick={() => openRejectModal(order)}>
            Tolak
          </Button>
        </>
      )}
      {/* Prabayar: backend menolak `ship` selama tagihan belum lunas, jadi tombolnya
          dimatikan beserta alasannya alih-alih dibiarkan gagal. Tooltip antd 6 tidak lagi
          membungkus anak yang disabled sendiri, jadi span pembungkus (dengan tombolnya
          dibuat transparan terhadap pointer) yang menerima hover-nya. */}
      {asTengkulak &&
        order.status === "diproses" &&
        (order.invoiceStatus === "lunas" ? (
          <Button size="small" type="primary" icon={<TruckOutlined />} loading={busyId === order.id} onClick={() => shipOrder.mutate(order.id)}>
            Tandai dikirim
          </Button>
        ) : (
          <Tooltip title="Dapur belum melunasi pembayaran, barang belum bisa dikirim.">
            <span className="inline-block">
              <Button size="small" type="primary" icon={<TruckOutlined />} disabled style={{ pointerEvents: "none" }}>
                Tandai dikirim
              </Button>
            </span>
          </Tooltip>
        ))}
      {isAkuntan && order.status === "dikirim" && (
        <Button size="small" color="green" variant="solid" icon={<CheckCircleOutlined />} onClick={() => openReceiveModal(order)}>
          Konfirmasi diterima
        </Button>
      )}
    </div>
  );

  const columns: TableColumnsType<Order> = [
    {
      title: "No. Pesanan",
      render: (_, order) => (
        <>
          <b>{order.orderNumber}</b>
          {/* Pesanan dari penawaran terpilih atas permintaan kebutuhan dapur. */}
          {order.permintaanId && (
            <Tag color="cyan" className="ml-2">
              Dari permintaan
            </Tag>
          )}
        </>
      ),
    },
    asTengkulak ? { title: "Dapur", dataIndex: "kitchenName" } : { title: "Tengkulak", dataIndex: "tengkulakName" },
    { title: "Produk", dataIndex: "productName" },
    {
      title: "Jumlah",
      align: "right",
      render: (_, order) => (
        <>
          <div>
            {formatNumber(order.quantity)} {order.satuanSymbol}
          </div>
          {order.gramPerUnit && <div className="text-xs text-gray-500">{formatEstimatedWeight(order.quantity, order.gramPerUnit)}</div>}
        </>
      ),
    },
    {
      title: "Total",
      align: "right",
      // Nilai yang ditampilkan adalah nilai akhir: sudah mengikuti jumlah yang diterima
      // dan koreksi sengketa, dan untuk dapur sudah termasuk biaya layanan. Nilai seperti
      // saat dipesan dicoret di bawahnya kalau memang berbeda.
      render: (_, order) => {
        const dipesan = nilaiDipesanBerbeda(order);
        return (
          <>
            <div className="whitespace-nowrap">{formatRupiah(nilaiTampil(order))}</div>
            {dipesan != null && <div className="text-xs text-gray-400 line-through">{formatRupiah(dipesan)}</div>}
          </>
        );
      },
    },
    { title: "Tgl. Kirim", dataIndex: "deliveryDate", render: (deliveryDate: string) => formatDate(deliveryDate) },
    {
      title: "Status",
      render: (_, order) => (
        <>
          <StatusTag status={order.status} />
          <PaymentTag order={order} />
          {order.receiptCondition === "tidak_sesuai" && <Tag color="volcano">Tidak sesuai</Tag>}
        </>
      ),
    },
    ...(view === "riwayat"
      ? [
          {
            // Status selesai/ditolak adalah perubahan terakhir pesanan.
            title: "Selesai/Ditolak",
            dataIndex: "updatedAt",
            render: (updatedAt: string) => <span className="whitespace-nowrap">{formatDateTime(updatedAt)}</span>,
          },
        ]
      : []),
    { title: "Aksi", fixed: "right", render: (_, order, index) => renderActions(order, index) },
  ];

  return (
    <div>
      <PageHeader title={asTengkulak ? "Pesanan Masuk" : "Pesanan Saya"} subtitle={subtitle} actions={isKepala && <ReadOnlyBadge />} guide={guide} />

      <div data-guide="order-tabs">
        <Tabs
          activeKey={view}
          onChange={(key) => changeView(key as OrderView)}
          items={[
            {
              key: "aktif",
              label: (
                <span className="inline-flex items-center gap-2">
                  {asTengkulak ? "Pesanan Masuk" : "Pesanan Aktif"}
                  <Badge count={needsAction} size="small" />
                </span>
              ),
            },
            { key: "riwayat", label: asTengkulak ? "Riwayat Penjualan" : "Riwayat Pesanan" },
          ]}
        />
      </div>

      {view === "riwayat" && (
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <SummaryCard label={asTengkulak ? "Total penjualan" : "Total pembelian"} value={formatRupiah(completedValue)} tone="text-green-700" />
          <SummaryCard label="Pesanan selesai" value={formatNumber(counts?.selesai ?? 0)} />
          <SummaryCard label="Pesanan ditolak" value={formatNumber(counts?.ditolak ?? 0)} tone="text-red-600" />
        </div>
      )}

      <div data-guide="order-status">
        <Segmented<OrderStatus | "semua">
          className="mb-3 max-w-full overflow-x-auto"
          value={status ?? "semua"}
          onChange={(value) => changeStatus(value === "semua" ? undefined : value)}
          options={[
            { value: "semua", label: `Semua (${formatNumber(viewTotal(view))})` },
            ...ORDER_VIEW_STATUSES[view].map((s) => ({ value: s, label: `${ORDER_STATUS_LABEL[s]} (${formatNumber(counts?.[s] ?? 0)})` })),
          ]}
        />
      </div>

      <ResponsiveTable
        rowKey="id"
        columns={columns}
        dataSource={ordersQuery.data?.items}
        loading={ordersQuery.isFetching}
        locale={{ emptyText: view === "aktif" ? "Tidak ada pesanan yang sedang berjalan" : "Belum ada pesanan yang selesai atau ditolak" }}
        scroll={{ x: "max-content" }}
        pagination={{
          current: page,
          pageSize: 10,
          total: ordersQuery.data?.meta.total,
          onChange: setPage,
        }}
      />

      <Modal
        title={`Pesanan ${detailOrder?.orderNumber ?? ""}`}
        open={Boolean(detailOrder)}
        onCancel={() => setDetailOrder(null)}
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            {shownOrder && canDispute(shownOrder) && (
              <Link to={`/sengketa?order=${shownOrder.id}`}>
                <Button>Lihat sengketa</Button>
              </Link>
            )}
            {shownOrder && canDispute(shownOrder) && (isAkuntan || asTengkulak) && (
              <Button
                danger
                icon={<AlertOutlined />}
                onClick={() => {
                  setDisputingOrder(shownOrder);
                  setDetailOrder(null);
                }}
              >
                Ajukan sengketa
              </Button>
            )}
            <Button type="primary" onClick={() => setDetailOrder(null)}>
              Tutup
            </Button>
          </div>
        }
      >
        {shownOrder && (
          <>
            <Descriptions column={1} size="small" className="mt-2">
              <Descriptions.Item label="Status">
                <StatusTag status={shownOrder.status} />
              </Descriptions.Item>
              {/* Untuk tengkulak inilah satu-satunya info pembayaran: nominalnya tidak
                  dikirim ke dia karena memuat biaya layanan. */}
              {shownOrder.invoiceStatus && (
                <Descriptions.Item label="Pembayaran">
                  <Tag color={INVOICE_STATUS_COLOR[shownOrder.invoiceStatus]}>{INVOICE_STATUS_LABEL[shownOrder.invoiceStatus]}</Tag>
                  {asTengkulak && shownOrder.status === "diproses" && shownOrder.invoiceStatus !== "lunas" && (
                    <span className="text-xs text-gray-500">Barang baru bisa dikirim setelah dapur melunasi.</span>
                  )}
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Dapur">{shownOrder.kitchenName}</Descriptions.Item>
              <Descriptions.Item label="Tengkulak">{shownOrder.tengkulakName}</Descriptions.Item>
              <Descriptions.Item label="Produk">{shownOrder.productName}</Descriptions.Item>
              <Descriptions.Item label="Jumlah">
                {formatNumber(shownOrder.quantity)} {shownOrder.satuanSymbol}
              </Descriptions.Item>
              {shownOrder.gramPerUnit && (
                <Descriptions.Item label="Perkiraan berat">
                  {formatEstimatedWeight(shownOrder.quantity, shownOrder.gramPerUnit)} ({formatConversion(shownOrder.gramPerUnit, shownOrder.satuanSymbol)})
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Harga satuan">{formatRupiah(shownOrder.unitPrice)}</Descriptions.Item>
              {/* Nilai seperti saat dipesan, hanya kalau nilai akhirnya berbeda — mis. jumlah
                  yang diterima lebih sedikit, atau ada koreksi sengketa. */}
              {nilaiDipesanBerbeda(shownOrder) != null && (
                <Descriptions.Item label="Nilai dipesan">
                  <span className="text-gray-500">{formatRupiah(nilaiDipesanBerbeda(shownOrder)!)}</span>
                </Descriptions.Item>
              )}
              {/* Satu baris Total, bukan rincian nilai barang + biaya layanan: biaya layanan
                  sengaja tidak dirinci ke dapur. */}
              <Descriptions.Item label={asTengkulak ? "Total" : "Nilai akhir"}>
                <b>{formatRupiah(nilaiTampil(shownOrder))}</b>
                {hasCorrection(shownOrder) && (
                  <span className="text-xs text-gray-500"> (termasuk koreksi sengketa −{formatRupiah(shownOrder.correctionAmount ?? 0)})</span>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Tgl. kirim">{formatDate(shownOrder.deliveryDate)}</Descriptions.Item>
              <Descriptions.Item label="Catatan">{shownOrder.note || "-"}</Descriptions.Item>
              <Descriptions.Item label="Dipesan">{formatDateTime(shownOrder.createdAt)}</Descriptions.Item>
              {shownOrder.status === "ditolak" && (
                <Descriptions.Item label="Alasan ditolak">
                  <span className="text-red-600">{shownOrder.rejectionReason || "-"}</span>
                </Descriptions.Item>
              )}
            </Descriptions>

            {shownOrder.receiptCondition && (
              <Alert
                className="mt-3"
                type={shownOrder.receiptCondition === "sesuai" ? "success" : "warning"}
                showIcon
                title={`Penerimaan: ${RECEIPT_CONDITION_LABEL[shownOrder.receiptCondition]}`}
                description={
                  <>
                    <div>
                      Diterima {formatNumber(shownOrder.receivedQuantity ?? 0)} dari {formatNumber(shownOrder.quantity)} {shownOrder.satuanSymbol}
                      {shownOrder.receivedQuantity != null && shownOrder.receivedQuantity < shownOrder.quantity && (
                        <span className="font-semibold">
                          {" "}
                          (kurang {formatNumber(shownOrder.quantity - shownOrder.receivedQuantity)} {shownOrder.satuanSymbol})
                        </span>
                      )}
                    </div>
                    {shownOrder.receiptNote && <div>Catatan: {shownOrder.receiptNote}</div>}
                  </>
                }
              />
            )}

            {/* Tagihan hanya dikirim untuk peran dapur, dan sudah ada sejak tengkulak
                menerima pesanan — dari situ dapur membayarnya supaya barang bisa dikirim. */}
            {orderDetail?.tagihan && <OrderTagihanPanel order={orderDetail} tagihan={orderDetail.tagihan} />}

            <Divider className="my-3" />
            <div className="mb-2 font-semibold">Riwayat status</div>
            <Spin spinning={isLoadingDetail}>
              <Timeline
                className="mt-3"
                items={(orderDetail?.timeline ?? []).map((log) => ({
                  color: ORDER_STATUS_COLOR[log.status],
                  children: (
                    <div>
                      <div className="font-medium">{ORDER_STATUS_LABEL[log.status]}</div>
                      <div className="text-xs text-gray-500">
                        {formatDateTime(log.changedAt)}
                        {log.changedByName && ` · ${log.changedByName}`}
                      </div>
                      {log.note && <div className="text-xs text-gray-600">{log.note}</div>}
                    </div>
                  ),
                }))}
              />
            </Spin>
          </>
        )}
      </Modal>

      <ReceiveOrderModal order={receivingOrder} onClose={closeReceiveModal} />
      <OpenDisputeModal order={disputingOrder} onClose={() => setDisputingOrder(null)} />

      <Modal
        title={`Tolak pesanan ${rejectingOrder?.orderNumber ?? ""}`}
        open={Boolean(rejectingOrder)}
        onCancel={closeRejectModal}
        onOk={() => rejectForm.submit()}
        okText="Tolak pesanan"
        okButtonProps={{ danger: true }}
        confirmLoading={isRejecting}
      >
        <Form form={rejectForm} layout="vertical" onFinish={handleRejectSubmit}>
          <Form.Item
            name="reason"
            label="Alasan penolakan"
            // Pesanan dari permintaan kebutuhan tidak memotong stok, jadi tidak ada yang dikembalikan.
            extra={rejectingOrder?.permintaanId ? undefined : "Stok yang tertahan akan dikembalikan."}
            rules={[{ required: true, whitespace: true, message: "Alasan penolakan wajib diisi" }]}
          >
            <Input.TextArea rows={3} placeholder="mis. stok tidak mencukupi untuk tanggal tersebut" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
