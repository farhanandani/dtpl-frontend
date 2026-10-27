import { useNavigate } from "react-router-dom";
import { Alert, Descriptions, Form, Input, Modal, Radio } from "antd";
import { useOpenDispute } from "../../react-query/useDispute";
import type { DisputeReason } from "../../service/dispute/model";
import type { Order } from "../../service/order/model";
import { DISPUTE_REASON_LABEL } from "../../lib/labels";
import { formatNumber, formatRupiah } from "../../lib/format";

interface OpenDisputeFormValues {
  reason: DisputeReason;
  description: string;
}

interface OpenDisputeModalProps {
  order: Order | null;
  onClose: () => void;
}

// Pengajuan sengketa oleh Akuntan Dapur atau tengkulak untuk pesanan Dikirim/Selesai.
// Setelah diajukan langsung membuka sengketanya di halaman Sengketa.
export function OpenDisputeModal({ order, onClose }: OpenDisputeModalProps) {
  const navigate = useNavigate();
  const openDispute = useOpenDispute();
  const [form] = Form.useForm<OpenDisputeFormValues>();

  const handleSubmit = async (values: OpenDisputeFormValues) => {
    if (!order) return;
    const dispute = await openDispute.mutateAsync({ orderId: order.id, reason: values.reason, description: values.description.trim() });
    onClose();
    navigate(`/sengketa?dispute=${dispute.id}`);
  };

  return (
    <Modal
      title={`Ajukan sengketa · ${order?.orderNumber ?? ""}`}
      open={Boolean(order)}
      onCancel={onClose}
      onOk={() => form.submit()}
      okText="Ajukan sengketa"
      okButtonProps={{ danger: true }}
      confirmLoading={openDispute.isPending}
      afterOpenChange={(open) => open && form.resetFields()}
      destroyOnHidden
    >
      {order && (
        <Form form={form} layout="vertical" onFinish={handleSubmit} initialValues={{ reason: "jumlah_kurang" }}>
          <Descriptions column={1} size="small" className="mb-3">
            <Descriptions.Item label="Produk">{order.productName}</Descriptions.Item>
            <Descriptions.Item label="Jumlah">
              {formatNumber(order.quantity)} {order.satuanSymbol}
              {order.receivedQuantity != null && ` (diterima ${formatNumber(order.receivedQuantity)})`}
            </Descriptions.Item>
            <Descriptions.Item label="Nilai">{formatRupiah(order.finalPrice ?? order.totalPrice)}</Descriptions.Item>
          </Descriptions>
          <Form.Item name="reason" label="Jenis masalah" rules={[{ required: true }]}>
            <Radio.Group
              optionType="button"
              options={(Object.keys(DISPUTE_REASON_LABEL) as DisputeReason[]).map((value) => ({ value, label: DISPUTE_REASON_LABEL[value] }))}
            />
          </Form.Item>
          <Form.Item name="description" label="Uraian masalah" rules={[{ required: true, whitespace: true, message: "Uraian masalah wajib diisi" }]}>
            <Input.TextArea rows={4} maxLength={2000} placeholder="mis. diterima 25 kg dari 30 kg, 5 kg busuk" />
          </Form.Item>
          <Alert
            type="info"
            showIcon
            title="Status pesanan tidak berubah. Pihak lawan mendapat notifikasi dan bisa menanggapi atau mengusulkan penyelesaian."
          />
        </Form>
      )}
    </Modal>
  );
}
