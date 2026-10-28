import { EditOutlined, PlusOutlined, SettingOutlined } from "@ant-design/icons";
import { Button, Checkbox, Form, Input, InputNumber, Modal, Select, Switch, Tooltip, Upload } from "antd";
import type { TableColumnsType, UploadProps } from "antd";
import { useForm } from "./useForm";
import { MAX_PRODUCT_PHOTO_BYTES, MAX_PRODUCT_PHOTOS, type Product } from "../../service/product/model";
import { useMessage } from "../../hooks/useMessage";
import { useIsMobile } from "../../hooks/useIsMobile";
import { PageHeader } from "../../components/PageHeader";
import { guideFirst } from "../../lib/guide";
import { ProductThumb } from "../../components/ProductThumb";
import { CatalogStockModal } from "../../components/stock/CatalogStockModal";
import { StockStatusTag } from "../../components/stock/StockStatusTag";
import { formatConversion, formatNumber, formatRupiah } from "../../lib/format";
import { ResponsiveTable } from "../../components/ResponsiveTable";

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
    editingProduct,
    openEditModal,
    closeModal,
    photos,
    setPhotos,
    handleSubmit,
    isSaving,
    handleVisibilityChange,
    isTogglingId,
    catalogProduct,
    openCatalogModal,
    closeCatalogModal,
  } = useForm();
  const message = useMessage();
  const isMobile = useIsMobile();
  const selectedSatuan = findSatuan(Form.useWatch("masterSatuanId", form));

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
      render: (_, product, index) => (
        <div className="flex items-center gap-2.5">
          <ProductThumb product={product} />
          <div>
            {/* Nama produk sekaligus tombol untuk membuka form ubah produk. */}
            <Tooltip title="Ubah produk">
              <button
                type="button"
                {...guideFirst(index, "product-name")}
                onClick={() => openEditModal(product)}
                className="cursor-pointer rounded text-left font-bold text-slate-900 hover:text-daun hover:underline focus-visible:outline-2 focus-visible:outline-daun"
              >
                {product.name}
                <EditOutlined className="ml-1.5 text-xs text-gray-400" />
              </button>
            </Tooltip>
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
      render: (_, product) => (
        <span className={product.stock === 0 || product.isLowStock ? "font-semibold text-red-600" : undefined}>
          {formatNumber(product.stock)} {product.masterSatuanSymbol}{" "}
          {(product.stock === 0 || product.isLowStock) && <StockStatusTag product={product} />}
        </span>
      ),
    },
    {
      title: "Tampil di katalog",
      render: (_, product, index) => (
        <div className="flex items-center gap-3" {...guideFirst(index, "product-catalog")}>
          <Tooltip title={product.isVisible ? "Sembunyikan dari katalog dapur" : "Tampilkan di katalog dapur"}>
            <Switch
              checked={product.isVisible}
              loading={isTogglingId === product.id}
              onChange={(checked) => handleVisibilityChange(product, checked)}
            />
          </Tooltip>
          {/* Tombol berbingkai supaya jelas bisa diklik untuk mengatur jumlah yang ditawarkan. */}
          <Tooltip title="Atur jumlah yang ditawarkan di katalog">
            <Button size="small" icon={<SettingOutlined />} iconPlacement="end" onClick={() => openCatalogModal(product)}>
              {product.catalogStock == null ? "Seluruh stok" : `${formatNumber(product.catalogStock)} ${product.masterSatuanSymbol}`}
            </Button>
          </Tooltip>
        </div>
      ),
    },
  ];

  const twoColumns = isMobile ? "grid grid-cols-1" : "grid grid-cols-2 gap-x-3.5";

  return (
    <div>
      <PageHeader
        title="Produk Saya"
        subtitle="Daftar produk yang Anda jual ke dapur."
        actions={<Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal} data-guide="product-add" />}
        guide={[
          { target: "product-add", title: "Tambah produk", description: "Isi nama, kategori, satuan, harga, dan stok awal. Foto boleh dilewati." },
          { target: "product-name", title: "Ubah produk", description: "Klik nama produk untuk mengubah data atau fotonya. Stok tidak diubah di sini." },
          {
            target: "product-catalog",
            title: "Tampil di katalog",
            description: "Switch menampilkan atau menyembunyikan produk dari katalog dapur. Tombol di sebelahnya mengatur berapa banyak stok yang boleh dipesan.",
          },
          { title: "Menambah stok", description: "Stok dari hasil panen ditambahkan lewat menu Stok Produk." },
        ]}
      />

      <ResponsiveTable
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

      <Modal title={editingProduct ? `Ubah Produk · ${editingProduct.name}` : "Tambah Produk"} open={modalOpen} onCancel={closeModal} onOk={() => form.submit()} okText="Simpan" confirmLoading={isSaving} width={640}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="Nama Produk" rules={[{ required: true, message: "Nama produk wajib diisi" }]}>
            <Input placeholder="mis. Bayam Hijau" />
          </Form.Item>

          <div className={twoColumns}>
            <Form.Item name="masterKategoriId" label="Kategori" rules={[{ required: true, message: "Pilih kategori dari master data" }]}>
              <Select options={kategoriOptions} placeholder="Pilih..." />
            </Form.Item>
            <Form.Item
              name="masterSatuanId"
              label="Satuan"
              extra={editingProduct ? "Tidak dapat diganti kalau produk sudah pernah dipesan." : undefined}
              rules={[{ required: true, message: "Pilih satuan dari master data" }]}
            >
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
            {editingProduct ? (
              <Form.Item label="Stok" extra="Stok bertambah lewat tombol Stok dan berkurang otomatis dari pesanan.">
                <InputNumber className="w-full" value={editingProduct.stock} disabled />
              </Form.Item>
            ) : (
              <Form.Item name="stock" label="Stok awal" rules={[{ required: true, message: "Stok tidak boleh kosong atau negatif" }]}>
                <InputNumber className="w-full" min={0} precision={0} placeholder="0" />
              </Form.Item>
            )}
          </div>

          <Form.Item
            name="lowStockThreshold"
            label="Batas stok minimum (Opsional)"
            extra="Peringatan muncul di halaman Stok Produk kalau stok di bawah angka ini."
            rules={[{ type: "number", min: 0, message: "Batas minimum tidak boleh negatif" }]}
          >
            <InputNumber className="w-full" min={0} precision={0} placeholder="mis. 20" />
          </Form.Item>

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

      <CatalogStockModal product={catalogProduct} onClose={closeCatalogModal} />
    </div>
  );
}
