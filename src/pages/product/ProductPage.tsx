import { PlusOutlined } from "@ant-design/icons";
import { Button, Checkbox, Descriptions, Form, Input, InputNumber, Modal, Select, Switch, Table, Tag, Tooltip, Upload } from "antd";
import type { TableColumnsType, UploadProps } from "antd";
import { useForm } from "./useForm";
import { MAX_PRODUCT_PHOTO_BYTES, MAX_PRODUCT_PHOTOS, type Product } from "../../service/product/model";
import { useMessage } from "../../hooks/useMessage";
import { useIsMobile } from "../../hooks/useIsMobile";
import { PageHeader } from "../../components/PageHeader";
import { ProductThumb } from "../../components/ProductThumb";
import { formatConversion, formatNumber, formatRupiah } from "../../lib/format";

export function ProductPage() {
  const {
    page,
    setPage,
    productsQuery,
    kategoriOptions,
    satuanOptions,
    findSatuan,
    form,
    modalOpen,
    openCreateModal,
    closeModal,
    photos,
    setPhotos,
    handleSubmit,
    isSaving,
    handleVisibilityChange,
    isTogglingId,
    stockProduct,
    stockForm,
    openStockModal,
    closeStockModal,
    handleStockSubmit,
    isAddingStock,
  } = useForm();
  const message = useMessage();
  const isMobile = useIsMobile();
  const selectedSatuan = findSatuan(Form.useWatch("masterSatuanId", form));
  const addedQuantity = Form.useWatch("quantity", stockForm) ?? 0;

  // File disimpan dulu di state, baru di-upload waktu Simpan.
  const beforeUpload: UploadProps["beforeUpload"] = (file) => {
    if (!["image/jpeg", "image/png"].includes(file.type)) {
      message.error("Format foto harus JPG atau PNG.");
      return Upload.LIST_IGNORE;
    }
    if (file.size > MAX_PRODUCT_PHOTO_BYTES) {
      message.error("Ukuran foto maksimal 2 MB.");
      return Upload.LIST_IGNORE;
    }
    return false;
  };

  const columns: TableColumnsType<Product> = [
    {
      title: "Produk",
      render: (_, product) => (
        <div className="flex items-center gap-2.5">
          <ProductThumb product={product} />
          <div>
            <b>{product.name}</b>
            <div className="text-xs text-gray-500">{product.description}</div>
          </div>
        </div>
      ),
    },
    { title: "Kategori", dataIndex: "masterKategoriName" },
    {
      title: "Satuan",
      render: (_, product) => (
        <div>
          {product.masterSatuanName}
          {product.gramPerUnit && <div className="text-xs text-gray-500">{formatConversion(product.gramPerUnit, product.masterSatuanSymbol)}</div>}
        </div>
      ),
    },
    { title: "Harga", dataIndex: "price", align: "right", render: (price: number) => formatRupiah(price) },
    {
      title: "Stok",
      align: "right",
      render: (_, product) =>
        product.stock === 0 ? (
          <span className="font-semibold text-red-600">
            0 {product.masterSatuanSymbol} <Tag color="red">Habis</Tag>
          </span>
        ) : (
          `${formatNumber(product.stock)} ${product.masterSatuanSymbol}`
        ),
    },
    {
      title: "Tampil di katalog",
      render: (_, product) => (
        <Tooltip title="Tampilkan di katalog dapur">
          <Switch
            checked={product.isVisible}
            loading={isTogglingId === product.id}
            onChange={(checked) => handleVisibilityChange(product, checked)}
          />
        </Tooltip>
      ),
    },
    {
      title: "Aksi",
      fixed: "right",
      width: 90,
      render: (_, product) => (
        <Button size="small" icon={<PlusOutlined />} onClick={() => openStockModal(product)}>
          Stok
        </Button>
      ),
    },
  ];

  const twoColumns = isMobile ? "grid grid-cols-1" : "grid grid-cols-2 gap-x-3.5";

  return (
    <div>
      <PageHeader
        title="Produk Saya"
        subtitle="Satu stok per produk. Produk yang diaktifkan akan muncul di katalog dapur."
        actions={<Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal} />}
      />

      <Table
        rowKey="id"
        columns={columns}
        dataSource={productsQuery.data?.items}
        loading={productsQuery.isLoading}
        scroll={{ x: "max-content" }}
        pagination={{
          current: page,
          pageSize: 10,
          total: productsQuery.data?.meta.total,
          onChange: setPage,
        }}
      />

      <Modal title="Tambah Produk" open={modalOpen} onCancel={closeModal} onOk={() => form.submit()} okText="Simpan" confirmLoading={isSaving} width={640}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="Nama Produk" rules={[{ required: true, message: "Nama produk wajib diisi" }]}>
            <Input placeholder="mis. Bayam Hijau" />
          </Form.Item>

          <div className={twoColumns}>
            <Form.Item name="masterKategoriId" label="Kategori" rules={[{ required: true, message: "Pilih kategori dari master data" }]}>
              <Select options={kategoriOptions} placeholder="Pilih..." />
            </Form.Item>
            <Form.Item name="masterSatuanId" label="Satuan" rules={[{ required: true, message: "Pilih satuan dari master data" }]}>
              <Select options={satuanOptions} placeholder="Pilih..." />
            </Form.Item>
          </div>

          {/* Satuan turunan (ikat, butir, ...) wajib diisi konversinya ke gram. */}
          {selectedSatuan?.type === "turunan" && (
            <Form.Item
              name="gramPerUnit"
              label={`Berat 1 ${selectedSatuan.name} (gram)`}
              extra="Isi manual berapa gram untuk 1 satuan ini."
              rules={[
                { required: true, message: "Isi berat per satuan dalam gram (lebih dari 0)" },
                { type: "number", min: 0.01, message: "Berat per satuan harus lebih dari 0 gram" },
              ]}
            >
              <InputNumber className="w-full" min={0.01} placeholder="250" />
            </Form.Item>
          )}

          <div className={twoColumns}>
            <Form.Item name="price" label="Harga per satuan (Rp)" rules={[{ required: true, message: "Harga harus lebih dari 0" }]}>
              <InputNumber className="w-full" min={1} step={100} placeholder="14000" />
            </Form.Item>
            <Form.Item name="stock" label="Stok awal" rules={[{ required: true, message: "Stok tidak boleh kosong atau negatif" }]}>
              <InputNumber className="w-full" min={0} precision={0} placeholder="0" />
            </Form.Item>
          </div>

          <Form.Item name="description" label="Deskripsi (Opsional)">
            <Input.TextArea rows={3} />
          </Form.Item>

          <Form.Item label={`Foto Produk (Opsional, maks. ${MAX_PRODUCT_PHOTOS})`} extra="Format JPG atau PNG, maks. 2 MB per foto, maksimal 3 foto.">
            <Upload
              listType="picture-card"
              accept="image/jpeg,image/png"
              multiple
              maxCount={MAX_PRODUCT_PHOTOS}
              fileList={photos}
              beforeUpload={beforeUpload}
              onChange={({ fileList }) => setPhotos(fileList)}
            >
              {photos.length < MAX_PRODUCT_PHOTOS && (
                <div>
                  <PlusOutlined />
                  <div className="mt-1 text-xs">Tambah foto</div>
                </div>
              )}
            </Upload>
          </Form.Item>

          <Form.Item name="isVisible" valuePropName="checked" className="mb-0">
            <Checkbox>Tampilkan di katalog dapur</Checkbox>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`Tambah Stok · ${stockProduct?.name ?? ""}`}
        open={Boolean(stockProduct)}
        onCancel={closeStockModal}
        onOk={() => stockForm.submit()}
        okText="Tambah stok"
        confirmLoading={isAddingStock}
      >
        {stockProduct && (
          <Form form={stockForm} layout="vertical" onFinish={handleStockSubmit}>
            <Descriptions column={1} size="small" className="mb-3">
              <Descriptions.Item label="Stok saat ini">
                {formatNumber(stockProduct.stock)} {stockProduct.masterSatuanSymbol}
              </Descriptions.Item>
            </Descriptions>
            <Form.Item
              name="quantity"
              label={`Jumlah stok masuk (${stockProduct.masterSatuanSymbol})`}
              extra="Mis. dari hasil panen baru"
              rules={[{ required: true, message: "Jumlah harus lebih dari 0" }]}
            >
              <InputNumber className="w-full" min={1} precision={0} />
            </Form.Item>
            <div className="flex justify-between rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 font-semibold">
              <span>Stok setelah ditambah</span>
              <span>
                {formatNumber(stockProduct.stock + addedQuantity)} {stockProduct.masterSatuanSymbol}
              </span>
            </div>
          </Form>
        )}
      </Modal>
    </div>
  );
}
