import { Descriptions, Form, InputNumber, Modal, Radio } from "antd";
import { useSetCatalogStock } from "../../react-query/useProduct";
import { formatNumber } from "../../lib/format";
import type { Product } from "../../service/product/model";

interface CatalogStockFormValues {
  mode: "semua" | "sebagian";
  catalogStock?: number;
}

interface CatalogStockModalProps {
  product: Product | null;
  onClose: () => void;
}

// Atur berapa banyak stok yang ditawarkan di katalog dapur, sisanya tetap disimpan tengkulak.
export function CatalogStockModal({ product, onClose }: CatalogStockModalProps) {
  const setCatalogStock = useSetCatalogStock();
  const [form] = Form.useForm<CatalogStockFormValues>();
  const mode = Form.useWatch("mode", form);

  const handleSubmit = async (values: CatalogStockFormValues) => {
    if (!product) return;
    await setCatalogStock.mutateAsync({ id: product.id, catalogStock: values.mode === "semua" ? null : values.catalogStock! });
    onClose();
  };

  return (
    <Modal
      title={`Jumlah di Katalog · ${product?.name ?? ""}`}
      open={Boolean(product)}
      onCancel={onClose}
      onOk={() => form.submit()}
      okText="Simpan"
      confirmLoading={setCatalogStock.isPending}
      afterOpenChange={(open) =>
        open &&
        form.setFieldsValue({
          mode: product?.catalogStock == null ? "semua" : "sebagian",
          catalogStock: product?.catalogStock ?? undefined,
        })
      }
      destroyOnHidden
    >
      {product && (
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Descriptions column={1} size="small" className="mb-3">
            <Descriptions.Item label="Stok saat ini">
              {formatNumber(product.stock)} {product.masterSatuanSymbol}
            </Descriptions.Item>
          </Descriptions>
          <Form.Item name="mode" label="Yang ditawarkan ke dapur">
            <Radio.Group
              options={[
                { value: "semua", label: "Seluruh stok" },
                { value: "sebagian", label: "Jumlah tertentu" },
              ]}
            />
          </Form.Item>
          {mode === "sebagian" && (
            <Form.Item
              name="catalogStock"
              label={`Jumlah di katalog (${product.masterSatuanSymbol})`}
              extra={`Maks. ${formatNumber(product.stock)} ${product.masterSatuanSymbol}. Berkurang otomatis setiap ada pesanan.`}
              rules={[
                { required: true, message: "Isi jumlah yang ditawarkan" },
                {
                  type: "number",
                  max: product.stock,
                  message: `Tidak boleh melebihi stok (${formatNumber(product.stock)} ${product.masterSatuanSymbol})`,
                },
              ]}
            >
              <InputNumber className="w-full" min={0} precision={0} />
            </Form.Item>
          )}
        </Form>
      )}
    </Modal>
  );
}
