import { LockOutlined, SearchOutlined, TruckOutlined } from "@ant-design/icons";
import { Alert, Button, Checkbox, Descriptions, Divider, Empty, Form, Image, Input, InputNumber, Modal, Pagination, Select, Spin, Tag } from "antd";
import { CATALOG_PAGE_SIZE, useForm } from "./useForm";
import type { Product } from "../../service/product/model";
import { useRole } from "../../hooks/useRole";
import { useIsMobile } from "../../hooks/useIsMobile";
import { PageHeader } from "../../components/PageHeader";
import { guideFirst } from "../../lib/guide";
import { ReadOnlyBadge } from "../../components/ReadOnlyBadge";
import { ProductThumb } from "../../components/ProductThumb";
import { formatConversion, formatEstimatedWeight, formatNumber, formatRupiah } from "../../lib/format";
import { hitungTotalPesanan } from "../../lib/biaya-layanan";
import { TagihanJatuhTempoAlert } from "../../components/TagihanJatuhTempoAlert";

const todayISO = () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
};

interface ProductCardProps {
  product: Product;
  canOrder: boolean;
  onOpen: (product: Product) => void;
  index: number;
}

function ProductCard({ product, canOrder, onOpen, index }: ProductCardProps) {
  const soldOut = product.stock <= 0;
  return (
    <div
      className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:-translate-y-px hover:shadow-lg"
      {...guideFirst(index, "catalog-card")}
    >
      <div className="grid h-28 shrink-0 place-items-center overflow-hidden bg-gradient-to-br from-green-50 to-yellow-50 text-5xl">
        {product.photos[0] ? (
          // Klik untuk memperbesar; foto lain produk ini bisa digeser di pratinjau.
          // Tinggi foto dikunci 112px (h-28) supaya foto besar tidak menutupi harga & stok.
          <Image.PreviewGroup items={product.photos.map((photo) => photo.url)}>
            <Image
              src={product.photos[0].url}
              alt={product.name}
              classNames={{ root: "!block !h-28 !w-full", image: "!h-28 !w-full object-cover" }}
            />
          </Image.PreviewGroup>
        ) : (
          product.masterKategoriIcon
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <div>
          <Tag>{product.masterKategoriName}</Tag>
        </div>
        <h3 className="text-base font-semibold">{product.name}</h3>
        <div className="flex items-center gap-1.5 text-sm text-gray-500">
          <TruckOutlined /> {product.tengkulakName}
        </div>
        <div className="text-[17px] font-bold text-emerald-800">
          {formatRupiah(product.price)} <small className="font-normal text-gray-500">/ {product.masterSatuanSymbol}</small>
        </div>
        {product.gramPerUnit && <div className="text-xs text-gray-500">{formatConversion(product.gramPerUnit, product.masterSatuanSymbol)}</div>}
        <div className={soldOut ? "font-semibold text-red-600" : "text-emerald-700"}>
          {soldOut ? "Stok habis" : `Stok ${formatNumber(product.stock)} ${product.masterSatuanSymbol}`}
        </div>
      </div>
      <div className="flex gap-2 px-3.5 pb-3.5" {...guideFirst(index, "catalog-order")}>
        <Button className="flex-1" onClick={() => onOpen(product)}>
          Detail
        </Button>
        {canOrder && (
          <Button className="flex-1" type="primary" disabled={soldOut} onClick={() => onOpen(product)}>
            {soldOut ? "Habis" : "Pesan"}
          </Button>
        )}
      </div>
    </div>
  );
}

export function CatalogPage() {
  const {
    page,
    setPage,
    search,
    handleSearchChange,
    kategoriId,
    handleKategoriChange,
    onlyMyKitchen,
    inStock,
    handleInStockChange,
    handleOnlyMyKitchenChange,
    catalogQuery,
    kategoriOptions,
    selectedProduct,
    openProduct,
    closeProduct,
    orderForm,
    handleOrderSubmit,
    isOrdering,
  } = useForm();
  const { isAkuntan, isKepala, myKitchen } = useRole();
  const isMobile = useIsMobile();
  const quantity = Form.useWatch("quantity", orderForm) ?? 0;

  const products = catalogQuery.data?.items ?? [];
  // Pemesanan cuma oleh Akuntan Dapur, dan produknya masih ada stok.
  const canOrderSelected = isAkuntan && selectedProduct !== null && selectedProduct.stock > 0;
  // basePrice & tarifBiayaLayanan hanya dikirim di /catalog. Kalau belum ada (mis. produk
  // masih dari cache daftar lama), jatuh ke `price` — angkanya bisa beda beberapa rupiah,
  // tapi lebih baik daripada tidak menampilkan total sama sekali.
  const totalPesanan = selectedProduct
    ? hitungTotalPesanan(quantity, selectedProduct.basePrice ?? selectedProduct.price, selectedProduct.tarifBiayaLayanan).total
    : 0;

  return (
    <div>
      <PageHeader
        title="Katalog Produk"
        subtitle={
          <span>
            Produk dari tengkulak yang bisa dipesan untuk <b>{myKitchen?.name}</b>.
          </span>
        }
        actions={isKepala && <ReadOnlyBadge />}
        guide={[
          {
            target: "catalog-filter",
            title: "Cari produk",
            description: "Cari lewat nama, kategori, atau kata di deskripsi. Centang Hanya yang ada stok untuk menyembunyikan produk yang habis.",
          },
          {
            target: "catalog-card",
            title: "Kartu produk",
            description: "Berisi harga, satuan, stok yang bisa dipesan, dan tengkulak penyedianya. Klik foto untuk memperbesar.",
          },
          isAkuntan
            ? { target: "catalog-order", title: "Memesan", description: "Klik Pesan, isi jumlah dan tanggal pengiriman. Pesanan langsung diteruskan ke tengkulak." }
            : { target: "catalog-order", title: "Detail produk", description: "Lihat informasi lengkap produk. Pemesanan dilakukan oleh Akuntan Dapur." },
        ]}
      />

      {/* Selama ada tagihan jatuh tempo, backend menolak pesanan baru dengan 409. */}
      <TagihanJatuhTempoAlert className="mb-4" />

      <div className="ph-filters mb-4 flex flex-wrap items-center gap-2.5" data-guide="catalog-filter">
        <Input
          className="max-w-xs"
          allowClear
          prefix={<SearchOutlined className="text-gray-400" />}
          placeholder="Cari nama produk atau kategori"
          value={search}
          onChange={(event) => handleSearchChange(event.target.value)}
        />
        <Select className="w-48" allowClear placeholder="Semua kategori" options={kategoriOptions} value={kategoriId} onChange={handleKategoriChange} />
        <Checkbox checked={onlyMyKitchen} onChange={(event) => handleOnlyMyKitchenChange(event.target.checked)}>
          Hanya tengkulak di dapur saya
        </Checkbox>
        <Checkbox checked={inStock} onChange={(event) => handleInStockChange(event.target.checked)}>
          Hanya yang ada stok
        </Checkbox>
      </div>

      <Spin spinning={catalogQuery.isFetching}>
        {products.length === 0 && !catalogQuery.isLoading ? (
          <div className="rounded-xl border border-dashed border-gray-200 py-14">
            <Empty description={<span className="font-semibold">Produk tidak ditemukan</span>}>Coba kata kunci atau kategori lain.</Empty>
          </div>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
            {products.map((product, index) => (
              <ProductCard key={product.id} product={product} canOrder={isAkuntan} onOpen={openProduct} index={index} />
            ))}
          </div>
        )}
      </Spin>

      {(catalogQuery.data?.meta.total ?? 0) > CATALOG_PAGE_SIZE && (
        <Pagination
          className="mt-4 flex justify-end"
          current={page}
          pageSize={CATALOG_PAGE_SIZE}
          total={catalogQuery.data?.meta.total}
          onChange={setPage}
          showSizeChanger={false}
        />
      )}

      <Modal
        title={canOrderSelected ? `Pesan · ${selectedProduct?.name}` : "Detail Produk"}
        open={Boolean(selectedProduct)}
        onCancel={closeProduct}
        width={canOrderSelected ? 640 : 520}
        footer={
          canOrderSelected
            ? [
                <Button key="cancel" onClick={closeProduct}>
                  Batal
                </Button>,
                <Button key="order" type="primary" loading={isOrdering} onClick={() => orderForm.submit()}>
                  Buat Pesanan
                </Button>,
              ]
            : null
        }
      >
        {selectedProduct && (
          <>
            {selectedProduct.photos.length > 0 && (
              <div className="mb-3 flex gap-2">
                <Image.PreviewGroup>
                  {selectedProduct.photos.map((photo, index) => (
                    <Image
                      key={photo.id}
                      src={photo.url}
                      alt={`Foto ${index + 1} ${selectedProduct.name}`}
                      width={84}
                      height={84}
                      classNames={{ image: "rounded-lg border border-gray-200 object-cover" }}
                    />
                  ))}
                </Image.PreviewGroup>
              </div>
            )}

            <Descriptions column={1} size="small">
              <Descriptions.Item label="Produk">
                <span className="flex items-center gap-2">
                  {selectedProduct.photos.length === 0 && <ProductThumb product={selectedProduct} size={28} />}
                  {selectedProduct.name}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="Kategori">{selectedProduct.masterKategoriName}</Descriptions.Item>
              <Descriptions.Item label="Tengkulak">
                {selectedProduct.tengkulakName} <span className="ml-1 text-gray-500">· {selectedProduct.tengkulakAddress}</span>
              </Descriptions.Item>
              <Descriptions.Item label="Harga">
                {formatRupiah(selectedProduct.price)} / {selectedProduct.masterSatuanSymbol}
              </Descriptions.Item>
              {selectedProduct.gramPerUnit && (
                <Descriptions.Item label="Konversi">{formatConversion(selectedProduct.gramPerUnit, selectedProduct.masterSatuanSymbol)}</Descriptions.Item>
              )}
              <Descriptions.Item label="Stok tersedia">
                {selectedProduct.stock <= 0 ? (
                  <span className="font-semibold text-red-600">Habis</span>
                ) : (
                  `${formatNumber(selectedProduct.stock)} ${selectedProduct.masterSatuanSymbol}`
                )}
              </Descriptions.Item>
              {selectedProduct.description && <Descriptions.Item label="Deskripsi">{selectedProduct.description}</Descriptions.Item>}
            </Descriptions>

            {isKepala && (
              <Alert
                className="mt-3"
                type="warning"
                showIcon
                icon={<LockOutlined />}
                title="Kepala Dapur hanya dapat melihat. Pemesanan dilakukan oleh Akuntan Dapur."
              />
            )}
            {selectedProduct.stock <= 0 && <Alert className="mt-3" type="error" showIcon title="Stok habis, produk tidak dapat dipesan." />}

            {canOrderSelected && (
              <>
                <Divider className="my-3" />
                <Form form={orderForm} layout="vertical" onFinish={handleOrderSubmit}>
                  <div className={isMobile ? "grid grid-cols-1" : "grid grid-cols-2 gap-x-3.5"}>
                    <Form.Item
                      name="quantity"
                      label={`Jumlah (${selectedProduct.masterSatuanSymbol})`}
                      extra={`Maks. ${formatNumber(selectedProduct.stock)} ${selectedProduct.masterSatuanSymbol}`}
                      rules={[
                        { required: true, message: "Jumlah harus lebih dari 0" },
                        {
                          type: "number",
                          max: selectedProduct.stock,
                          message: `Jumlah melebihi stok tersedia (${formatNumber(selectedProduct.stock)} ${selectedProduct.masterSatuanSymbol})`,
                        },
                      ]}
                    >
                      <InputNumber className="w-full" min={1} precision={0} />
                    </Form.Item>
                    <Form.Item
                      name="deliveryDate"
                      label="Tanggal pengiriman"
                      rules={[
                        { required: true, message: "Tanggal pengiriman wajib diisi" },
                        {
                          validator: (_, value?: string) =>
                            value && value < todayISO()
                              ? Promise.reject(new Error("Tanggal pengiriman tidak boleh sebelum hari ini"))
                              : Promise.resolve(),
                        },
                      ]}
                    >
                      <Input type="date" min={todayISO()} />
                    </Form.Item>
                  </div>
                  <Form.Item name="note" label="Catatan (Opsional)">
                    <Input placeholder="mis. antar sebelum jam 8" />
                  </Form.Item>
                  {selectedProduct.gramPerUnit && quantity > 0 && (
                    <div className="mb-2 flex justify-between px-3 text-sm text-gray-500">
                      <span>Perkiraan berat</span>
                      <span>{formatEstimatedWeight(quantity, selectedProduct.gramPerUnit)}</span>
                    </div>
                  )}
                  {/* Satu baris Total, tanpa rincian biaya layanan: dapur hanya melihat satu
                      angka harga yang sudah termasuk biaya. Dihitung dari basePrice lewat
                      hitungTotalPesanan, BUKAN dari `price` yang sudah bruto — harga bruto
                      dibulatkan per satuan sementara biaya sebenarnya dihitung sekali dari
                      total, jadi mengalikannya akan berbeda beberapa rupiah dari tagihan. */}
                  <div className="flex justify-between rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 font-semibold">
                    <span>Total</span>
                    <span>{formatRupiah(totalPesanan)}</span>
                  </div>
                  {/* Prabayar: tagihannya baru terbit setelah tengkulak menerima pesanan,
                      dan tengkulak baru mengirim setelah tagihan itu lunas. */}
                  <div className="mt-2 text-xs text-gray-500">
                    Tagihan terbit setelah tengkulak menerima pesanan ini. Barang dikirim setelah tagihannya dibayar, dan saldo kredit yang Anda punya otomatis
                    memotongnya.
                  </div>
                </Form>
              </>
            )}
          </>
        )}
      </Modal>
    </div>
  );
}
