import { HistoryOutlined, PlusOutlined, SettingOutlined } from "@ant-design/icons";
import { Alert, Button, Drawer, Form, InputNumber, Modal, Segmented, Tag, Tooltip } from "antd";
import type { TableColumnsType } from "antd";
import { useForm, type StockFilter } from "./useForm";
import type { Product, StockMovement } from "../../service/product/model";
import { PageHeader } from "../../components/PageHeader";
import { guideFirst } from "../../lib/guide";
import { ProductThumb } from "../../components/ProductThumb";
import { AddStockModal } from "../../components/stock/AddStockModal";
import { StockStatusTag } from "../../components/stock/StockStatusTag";
import { useIsMobile } from "../../hooks/useIsMobile";
import { formatNumber } from "../../lib/format";
import { STOCK_MOVEMENT_COLOR, STOCK_MOVEMENT_LABEL } from "../../lib/labels";
import { ResponsiveTable } from "../../components/ResponsiveTable";

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export function StockPage() {
  const {
    page,
    setPage,
    filter,
    changeFilter,
    productsQuery,
    stockProduct,
    openStockModal,
    closeStockModal,
    thresholdProduct,
    thresholdForm,
    openThresholdModal,
    closeThresholdModal,
    handleThresholdSubmit,
    isSavingThreshold,
    historyProduct,
    historyPage,
    setHistoryPage,
    historyQuery,
    openHistory,
    closeHistory,
  } = useForm();
  const isMobile = useIsMobile();
  const summary = productsQuery.data?.summary;

  const columns: TableColumnsType<Product> = [
    {
      title: "Produk",
      render: (_, product) => (
        <div className="flex items-center gap-2.5">
          <ProductThumb product={product} />
          <div>
            <b>{product.name}</b>
            <div className="text-xs text-gray-500">{product.masterKategoriName}</div>
          </div>
        </div>
      ),
    },
    {
      title: "Stok terkini",
      align: "right",
      render: (_, product) => (
        <span className={product.stock === 0 || product.isLowStock ? "font-semibold text-red-600" : "font-semibold"}>
          {formatNumber(product.stock)} {product.masterSatuanSymbol}
        </span>
      ),
    },
    {
      title: "Batas minimum",
      align: "right",
      render: (_, product) =>
        product.lowStockThreshold != null ? (
          `${formatNumber(product.lowStockThreshold)} ${product.masterSatuanSymbol}`
        ) : (
          <span className="text-gray-400">Belum diatur</span>
        ),
    },
    {
      title: "Status",
      render: (_, product, index) => (
        <span {...guideFirst(index, "stock-status")}>
          <StockStatusTag product={product} />
        </span>
      ),
    },
    {
      title: "Aksi",
      fixed: "right",
      render: (_, product, index) => (
        <div className="flex gap-1" {...guideFirst(index, "stock-actions")}>
          <Button size="small" icon={<PlusOutlined />} onClick={() => openStockModal(product)}>
            Stok
          </Button>
          <Tooltip title="Atur batas minimum">
            <Button size="small" icon={<SettingOutlined />} onClick={() => openThresholdModal(product)} />
          </Tooltip>
          <Tooltip title="Riwayat stok">
            <Button size="small" icon={<HistoryOutlined />} onClick={() => openHistory(product)} />
          </Tooltip>
        </div>
      ),
    },
  ];

  const historyColumns: TableColumnsType<StockMovement> = [
    { title: "Waktu", dataIndex: "createdAt", render: (createdAt: string) => <span className="whitespace-nowrap">{formatDateTime(createdAt)}</span> },
    { title: "Jenis", dataIndex: "type", render: (type: StockMovement["type"]) => <Tag color={STOCK_MOVEMENT_COLOR[type]}>{STOCK_MOVEMENT_LABEL[type]}</Tag> },
    {
      title: "Perubahan",
      dataIndex: "quantity",
      align: "right",
      render: (quantity: number) => (
        <span className={quantity < 0 ? "font-semibold text-red-600" : "font-semibold text-green-700"}>
          {quantity > 0 ? "+" : ""}
          {formatNumber(quantity)}
        </span>
      ),
    },
    { title: "Stok akhir", dataIndex: "stockAfter", align: "right", render: (stockAfter: number) => formatNumber(stockAfter) },
    { title: "Keterangan", dataIndex: "note", render: (note: string | null) => note || "-" },
  ];

  return (
    <div>
      <PageHeader
        title="Stok Produk"
        subtitle="Jumlah stok setiap produk dan riwayat perubahannya."
        guide={[
          { target: "stock-filter", title: "Saring produk", description: "Pilih Stok menipis untuk melihat produk yang stoknya di bawah batas minimum." },
          { target: "stock-status", title: "Status stok", description: "Aman, Menipis, atau Habis, dihitung dari stok saat ini dan batas minimum." },
          {
            target: "stock-actions",
            title: "Stok, batas, dan riwayat",
            description: "Stok mencatat stok masuk dari hasil panen. Ikon gerigi mengatur batas minimum. Ikon jam membuka riwayat perubahan stok, termasuk dari pesanan.",
          },
        ]}
      />

      {summary && summary.lowStockCount > 0 && (
        <Alert
          className="mb-3"
          type="warning"
          showIcon
          title={`${summary.lowStockCount} produk stoknya di bawah batas minimum.`}
          action={
            filter === "semua" && (
              <Button size="small" onClick={() => changeFilter("menipis")}>
                Lihat
              </Button>
            )
          }
        />
      )}
      {summary && summary.outOfStockCount > 0 && (
        <Alert className="mb-3" type="error" showIcon title={`${summary.outOfStockCount} produk stoknya habis.`} />
      )}

      <div data-guide="stock-filter">
        <Segmented<StockFilter>
          className="mb-3"
          value={filter}
          onChange={changeFilter}
          options={[
            { value: "semua", label: "Semua produk" },
            { value: "menipis", label: "Stok menipis" },
          ]}
        />
      </div>

      <ResponsiveTable
        rowKey="id"
        columns={columns}
        dataSource={productsQuery.data?.items}
        loading={productsQuery.isLoading}
        scroll={{ x: "max-content" }}
        locale={{ emptyText: filter === "menipis" ? "Tidak ada produk dengan stok di bawah batas minimum" : "Belum ada produk" }}
        pagination={{
          current: page,
          pageSize: 10,
          total: productsQuery.data?.meta.total,
          onChange: setPage,
        }}
      />

      <AddStockModal product={stockProduct} onClose={closeStockModal} />

      <Modal
        title={`Batas Stok Minimum · ${thresholdProduct?.name ?? ""}`}
        open={Boolean(thresholdProduct)}
        onCancel={closeThresholdModal}
        onOk={() => thresholdForm.submit()}
        okText="Simpan"
        confirmLoading={isSavingThreshold}
      >
        {thresholdProduct && (
          <Form form={thresholdForm} layout="vertical" onFinish={handleThresholdSubmit}>
            <Form.Item
              name="lowStockThreshold"
              label={`Batas minimum (${thresholdProduct.masterSatuanSymbol})`}
              extra="Peringatan muncul kalau stok di bawah angka ini. Kosongkan untuk mematikan peringatan."
              rules={[{ type: "number", min: 0, message: "Batas minimum tidak boleh negatif" }]}
            >
              <InputNumber className="w-full" min={0} precision={0} placeholder="mis. 20" />
            </Form.Item>
            <div className="text-sm text-gray-500">
              Stok saat ini: {formatNumber(thresholdProduct.stock)} {thresholdProduct.masterSatuanSymbol}
            </div>
          </Form>
        )}
      </Modal>

      <Drawer
        title={`Riwayat Stok · ${historyProduct?.name ?? ""}`}
        open={Boolean(historyProduct)}
        onClose={closeHistory}
        size={isMobile ? "100%" : 720}
      >
        {historyProduct && (
          <>
            <div className="mb-3 text-gray-500">
              Stok terkini:{" "}
              <b className="text-gray-900">
                {formatNumber(historyProduct.stock)} {historyProduct.masterSatuanSymbol}
              </b>
            </div>
            <ResponsiveTable
              rowKey="id"
              size="small"
              columns={historyColumns}
              dataSource={historyQuery.data?.items}
              loading={historyQuery.isLoading}
              scroll={{ x: "max-content" }}
              locale={{ emptyText: "Belum ada perubahan stok" }}
              pagination={{
                current: historyPage,
                pageSize: 10,
                total: historyQuery.data?.meta.total,
                onChange: setHistoryPage,
              }}
            />
          </>
        )}
      </Drawer>
    </div>
  );
}
