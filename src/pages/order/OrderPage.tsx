import { CheckCircleOutlined, TruckOutlined } from "@ant-design/icons";
import { Button, Descriptions, Form, Input, Modal, Popconfirm, Table, Tag } from "antd";
import type { TableColumnsType } from "antd";
import { useForm } from "./useForm";
import type { Order } from "../../service/order/model";
import { useRole } from "../../hooks/useRole";
import { PageHeader } from "../../components/PageHeader";
import { ReadOnlyBadge } from "../../components/ReadOnlyBadge";
import { ORDER_STATUS_COLOR, ORDER_STATUS_LABEL } from "../../lib/labels";
import { formatConversion, formatDate, formatEstimatedWeight, formatNumber, formatRupiah } from "../../lib/format";

const StatusTag = ({ status }: { status: Order["status"] }) => <Tag color={ORDER_STATUS_COLOR[status]}>{ORDER_STATUS_LABEL[status]}</Tag>;

// Dapur (Akuntan/Kepala): "Pesanan Saya". Tengkulak: "Pesanan Masuk".
export function OrderPage() {
  const {
    page,
    setPage,
    ordersQuery,
    detailOrder,
    setDetailOrder,
    acceptOrder,
    shipOrder,
    completeOrder,
    busyId,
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

  const subtitle = asTengkulak
    ? "Terima atau tolak pesanan, lalu perbarui status menjadi diproses dan dikirim. Dapur yang menandai selesai."
    : isKepala
      ? "Pantau status pesanan dapur Anda."
      : "Pantau status pesanan. Konfirmasi saat barang sudah diterima.";

  const renderActions = (order: Order) => (
    <div className="flex flex-wrap gap-1">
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
      {asTengkulak && order.status === "diproses" && (
        <Button size="small" type="primary" icon={<TruckOutlined />} loading={busyId === order.id} onClick={() => shipOrder.mutate(order.id)}>
          Tandai dikirim
        </Button>
      )}
      {isAkuntan && order.status === "dikirim" && (
        <Popconfirm
          title="Konfirmasi penerimaan"
          description={
            <span>
              Pesanan <b>{order.orderNumber}</b> sudah diterima? Status akan menjadi <b>Selesai</b>.
            </span>
          }
          okText="Ya, sudah diterima"
          onConfirm={() => completeOrder.mutate(order.id)}
        >
          <Button size="small" color="green" variant="solid" icon={<CheckCircleOutlined />} loading={busyId === order.id}>
            Konfirmasi diterima
          </Button>
        </Popconfirm>
      )}
    </div>
  );

  const columns: TableColumnsType<Order> = [
    { title: "No. Pesanan", dataIndex: "orderNumber", render: (orderNumber: string) => <b>{orderNumber}</b> },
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
    { title: "Total", dataIndex: "totalPrice", align: "right", render: (totalPrice: number) => formatRupiah(totalPrice) },
    { title: "Tgl. Kirim", dataIndex: "deliveryDate", render: (deliveryDate: string) => formatDate(deliveryDate) },
    { title: "Status", dataIndex: "status", render: (status: Order["status"]) => <StatusTag status={status} /> },
    { title: "Aksi", fixed: "right", render: (_, order) => renderActions(order) },
  ];

  return (
    <div>
      <PageHeader title={asTengkulak ? "Pesanan Masuk" : "Pesanan Saya"} subtitle={subtitle} actions={isKepala && <ReadOnlyBadge />} />

      <Table
        rowKey="id"
        columns={columns}
        dataSource={ordersQuery.data?.items}
        loading={ordersQuery.isLoading}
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
          <Button type="primary" onClick={() => setDetailOrder(null)}>
            Tutup
          </Button>
        }
      >
        {detailOrder && (
          <Descriptions column={1} size="small" className="mt-2">
            <Descriptions.Item label="Status">
              <StatusTag status={detailOrder.status} />
            </Descriptions.Item>
            <Descriptions.Item label="Dapur">{detailOrder.kitchenName}</Descriptions.Item>
            <Descriptions.Item label="Tengkulak">{detailOrder.tengkulakName}</Descriptions.Item>
            <Descriptions.Item label="Produk">{detailOrder.productName}</Descriptions.Item>
            <Descriptions.Item label="Jumlah">
              {formatNumber(detailOrder.quantity)} {detailOrder.satuanSymbol}
            </Descriptions.Item>
            {detailOrder.gramPerUnit && (
              <Descriptions.Item label="Perkiraan berat">
                {formatEstimatedWeight(detailOrder.quantity, detailOrder.gramPerUnit)} ({formatConversion(detailOrder.gramPerUnit, detailOrder.satuanSymbol)})
              </Descriptions.Item>
            )}
            <Descriptions.Item label="Harga satuan">{formatRupiah(detailOrder.unitPrice)}</Descriptions.Item>
            <Descriptions.Item label="Total">{formatRupiah(detailOrder.totalPrice)}</Descriptions.Item>
            <Descriptions.Item label="Tgl. kirim">{formatDate(detailOrder.deliveryDate)}</Descriptions.Item>
            <Descriptions.Item label="Catatan">{detailOrder.note || "-"}</Descriptions.Item>
            {detailOrder.status === "ditolak" && (
              <Descriptions.Item label="Alasan ditolak">
                <span className="text-red-600">{detailOrder.rejectionReason || "-"}</span>
              </Descriptions.Item>
            )}
          </Descriptions>
        )}
      </Modal>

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
            extra="Stok yang tertahan akan dikembalikan."
            rules={[{ required: true, whitespace: true, message: "Alasan penolakan wajib diisi" }]}
          >
            <Input.TextArea rows={3} placeholder="mis. stok tidak mencukupi untuk tanggal tersebut" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
