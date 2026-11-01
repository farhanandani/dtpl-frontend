import { Alert, Descriptions, Form, Input, InputNumber, Modal, Radio } from "antd";
import { useCompleteOrder } from "../../react-query/useOrder";
import { formatNumber } from "../../lib/format";
import type { Order, ReceiptCondition } from "../../service/order/model";

interface ReceiveFormValues {
  receivedQuantity: number;
  condition: ReceiptCondition;
  note?: string;
}

interface ReceiveOrderModalProps {
  order: Order | null;
  onClose: () => void;
}

// Konfirmasi penerimaan oleh Akuntan Dapur: jumlah diterima, kondisi, dan catatan. Status jadi Selesai.
export function ReceiveOrderModal({ order, onClose }: ReceiveOrderModalProps) {
  const completeOrder = useCompleteOrder();
  const [form] = Form.useForm<ReceiveFormValues>();
  const receivedQuantity = Form.useWatch("receivedQuantity", form);
  const condition = Form.useWatch("condition", form);
  // Jumlah kurang otomatis dianggap tidak sesuai.
  const quantityDiffers = order !== null && receivedQuantity != null && receivedQuantity !== order.quantity;
  // Pesanan sudah dibayar di muka sejumlah yang dipesan, jadi barang yang kurang bukan
  // mengurangi tagihan (tagihannya beku dan sudah lunas) tapi kembali sebagai saldo kredit.
  const kurang = order !== null && receivedQuantity != null && receivedQuantity < order.quantity ? order.quantity - receivedQuantity : 0;

  const handleSubmit = async (values: ReceiveFormValues) => {
    if (!order) return;
    await completeOrder.mutateAsync({ id: order.id, ...values, note: values.note?.trim() || undefined });
    onClose();
  };

  return (
    <Modal
      title={`Konfirmasi Penerimaan · ${order?.orderNumber ?? ""}`}
      open={Boolean(order)}
      onCancel={onClose}
      onOk={() => form.submit()}
      okText="Konfirmasi diterima"
      confirmLoading={completeOrder.isPending}
      afterOpenChange={(open) => open && order && form.setFieldsValue({ receivedQuantity: order.quantity, condition: "sesuai", note: undefined })}
      destroyOnHidden
    >
      {order && (
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          onValuesChange={(changed: Partial<ReceiveFormValues>) => {
            if (changed.receivedQuantity != null && changed.receivedQuantity !== order.quantity) {
              form.setFieldValue("condition", "tidak_sesuai");
            }
          }}
        >
          <Descriptions column={1} size="small" className="mb-3">
            <Descriptions.Item label="Produk">{order.productName}</Descriptions.Item>
            <Descriptions.Item label="Dari">{order.tengkulakName}</Descriptions.Item>
            <Descriptions.Item label="Jumlah dipesan">
              {formatNumber(order.quantity)} {order.satuanSymbol}
            </Descriptions.Item>
          </Descriptions>
          <Form.Item
            name="receivedQuantity"
            label={`Jumlah diterima (${order.satuanSymbol})`}
            rules={[
              { required: true, message: "Isi jumlah yang diterima" },
              { type: "number", max: order.quantity, message: `Tidak boleh melebihi jumlah pesanan (${formatNumber(order.quantity)})` },
            ]}
          >
            <InputNumber className="w-full" min={0} precision={0} />
          </Form.Item>
          <Form.Item name="condition" label="Kondisi pesanan" rules={[{ required: true }]}>
            <Radio.Group
              options={[
                { value: "sesuai", label: "Sesuai", disabled: quantityDiffers },
                { value: "tidak_sesuai", label: "Tidak sesuai" },
              ]}
            />
          </Form.Item>
          <Form.Item
            name="note"
            label={condition === "tidak_sesuai" ? "Catatan ketidaksesuaian" : "Catatan (Opsional)"}
            rules={[{ required: condition === "tidak_sesuai", whitespace: true, message: "Jelaskan apa yang tidak sesuai" }]}
          >
            <Input.TextArea rows={3} maxLength={1000} placeholder={condition === "tidak_sesuai" ? "mis. kurang 2 kg, sebagian daun layu" : undefined} />
          </Form.Item>
          {condition === "tidak_sesuai" && (
            <Alert type="warning" showIcon title="Ketidaksesuaian akan tercatat di detail pesanan dan terlihat oleh tengkulak." />
          )}
          {kurang > 0 && (
            <Alert
              className="mt-2"
              type="info"
              showIcon
              title={`Kekurangan ${formatNumber(kurang)} ${order.satuanSymbol} dikembalikan sebagai saldo kredit`}
              description="Pesanan ini sudah dibayar di muka sesuai jumlah yang dipesan. Kelebihan bayarnya tidak ditransfer balik, tapi otomatis memotong tagihan pesanan berikutnya."
            />
          )}
        </Form>
      )}
    </Modal>
  );
}
