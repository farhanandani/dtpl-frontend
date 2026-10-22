import { Alert, Descriptions, Form, Input, InputNumber, Modal } from "antd";
import { useAddStock } from "../../react-query/useProduct";
import { useMessage } from "../../hooks/useMessage";
import { formatNumber } from "../../lib/format";
import type { Product } from "../../service/product/model";

interface AddStockFormValues {
  quantity: number;
  note?: string;
}

interface AddStockModalProps {
  product: Product | null;
  onClose: () => void;
}

// Catat stok masuk dari hasil panen. Dipakai di halaman Produk Saya dan Stok Produk.
export function AddStockModal({ product, onClose }: AddStockModalProps) {
  const message = useMessage();
  const addStock = useAddStock();
  const [form] = Form.useForm<AddStockFormValues>();
  const quantity = Form.useWatch("quantity", form) ?? 0;

  const stockAfter = (product?.stock ?? 0) + quantity;
  const stillLow = product?.lowStockThreshold != null && stockAfter < product.lowStockThreshold;

  const handleSubmit = async ({ quantity, note }: AddStockFormValues) => {
    if (!product) return;
    const updated = await addStock.mutateAsync({ id: product.id, quantity, note: note?.trim() || undefined });
    message.success(`Stok ${updated.name} sekarang ${formatNumber(updated.stock)} ${updated.masterSatuanSymbol}`);
    onClose();
  };

  return (
    <Modal
      title={`Tambah Stok · ${product?.name ?? ""}`}
      open={Boolean(product)}
      onCancel={onClose}
      onOk={() => form.submit()}
      okText="Tambah stok"
      confirmLoading={addStock.isPending}
      afterOpenChange={(open) => open && form.resetFields()}
      destroyOnHidden
    >
      {product && (
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Descriptions column={1} size="small" className="mb-3">
            <Descriptions.Item label="Stok saat ini">
              {formatNumber(product.stock)} {product.masterSatuanSymbol}
            </Descriptions.Item>
            {product.lowStockThreshold != null && (
              <Descriptions.Item label="Batas minimum">
                {formatNumber(product.lowStockThreshold)} {product.masterSatuanSymbol}
              </Descriptions.Item>
            )}
          </Descriptions>
          <Form.Item
            name="quantity"
            label={`Jumlah stok masuk dari hasil panen (${product.masterSatuanSymbol})`}
            rules={[
              { required: true, message: "Jumlah stok masuk wajib diisi" },
              { type: "number", min: 1, message: "Jumlah harus lebih dari 0" },
            ]}
          >
            <InputNumber className="w-full" min={1} precision={0} />
          </Form.Item>
          <Form.Item name="note" label="Catatan (Opsional)" rules={[{ max: 255, message: "Catatan maksimal 255 karakter" }]}>
            <Input placeholder="mis. Panen kebun blok A" />
          </Form.Item>
          <div className="flex justify-between rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 font-semibold">
            <span>Stok setelah ditambah</span>
            <span>
              {formatNumber(stockAfter)} {product.masterSatuanSymbol}
            </span>
          </div>
          {quantity > 0 && stillLow && (
            <Alert className="mt-3" type="warning" showIcon title="Stok masih di bawah batas minimum setelah ditambah." />
          )}
        </Form>
      )}
    </Modal>
  );
}
