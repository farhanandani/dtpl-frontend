import { SearchOutlined } from "@ant-design/icons";
import { Alert, Button, Descriptions, Form, Input, InputNumber, Modal, Popconfirm, Segmented, Select, Tabs, Tag } from "antd";
import type { TableColumnsType } from "antd";
import { Link } from "react-router-dom";
import { useForm, type KebutuhanTab, type OfferFormValues } from "./useForm";
import type { MyPenawaran, PenawaranStatus, Permintaan, PermintaanSort } from "../../service/permintaan/model";
import { useIsMobile } from "../../hooks/useIsMobile";
import { PageHeader } from "../../components/PageHeader";
import { OfferDeadline, PenawaranStatusTag, PermintaanStatusTag } from "../../components/permintaan/PermintaanParts";
import { guideFirst } from "../../lib/guide";
import { PENAWARAN_STATUS_LABEL } from "../../lib/labels";
import { formatDate, formatNumber, formatRupiah, todayISO } from "../../lib/format";
import { ResponsiveTable } from "../../components/ResponsiveTable";

const SORT_OPTIONS: { value: PermintaanSort; label: string }[] = [
  { value: "terdekat", label: "Batas waktu terdekat" },
  { value: "terbaru", label: "Terbaru" },
];

const OFFER_STATUSES: PenawaranStatus[] = ["diajukan", "dipilih", "ditolak", "ditarik"];

// Tengkulak: permintaan kebutuhan terbuka dari semua dapur (open tender) dan penawaran miliknya.
// Penawaran tengkulak lain tidak pernah terlihat.
export function KebutuhanDapurPage() {
  const {
    tab,
    setTab,
    page,
    setPage,
    search,
    changeSearch,
    kategoriId,
    changeKategori,
    kategoriOptions,
    sort,
    changeSort,
    openQuery,
    offerPage,
    setOfferPage,
    offerStatus,
    changeOfferStatus,
    myOffersQuery,
    target,
    form,
    openOffer,
    openRevise,
    closeOffer,
    handleSubmit,
    isSaving,
    matchingProducts,
    isLoadingProducts,
    withdraw,
    withdrawingId,
  } = useForm();
  const isMobile = useIsMobile();
  const quantity = Form.useWatch("quantity", form);
  const unitPrice = Form.useWatch("unitPrice", form);
  const deliveryDate = Form.useWatch("estimatedDeliveryDate", form);
  const revising = Boolean(target?.offerId);

  const guide = [
    { target: "kebutuhan-tabs", title: "Permintaan dan penawaran", description: "Permintaan Terbuka berisi kebutuhan dari semua dapur di PanenHub. Penawaran Saya berisi status semua penawaran Anda." },
    { target: "kebutuhan-filter", title: "Cari permintaan", description: "Cari bahan atau nama dapur, saring kategori, dan urutkan dari batas waktu terdekat." },
    {
      target: "kebutuhan-actions",
      title: "Ajukan penawaran",
      description:
        "Isi produk, jumlah yang sanggup dipenuhi (boleh sebagian), harga per satuan, dan estimasi pengiriman. Selama permintaan terbuka, penawaran bisa direvisi atau ditarik.",
    },
  ];

  const renderWithdraw = (offerId: string) => (
    <Popconfirm
      title="Tarik penawaran?"
      description="Penawaran tidak lagi terlihat oleh dapur. Anda bisa menawar lagi selama permintaan terbuka."
      okText="Tarik"
      cancelText="Batal"
      okButtonProps={{ danger: true }}
      onConfirm={() => withdraw(offerId)}
    >
      <Button size="small" danger loading={withdrawingId === offerId}>
        Tarik
      </Button>
    </Popconfirm>
  );

  const openColumns: TableColumnsType<Permintaan> = [
    {
      title: "Dapur",
      render: (_, permintaan) => (
        <>
          <div className="font-medium">{permintaan.kitchen.name}</div>
          <div className="max-w-48 text-xs text-gray-500">{permintaan.kitchen.address}</div>
        </>
      ),
    },
    {
      title: "Bahan",
      render: (_, permintaan) => (
        <>
          <div className="font-medium">{permintaan.itemName}</div>
          <div className="text-xs text-gray-500">
            {permintaan.requestNumber} · {permintaan.kategori.name}
          </div>
        </>
      ),
    },
    {
      title: "Jumlah",
      align: "right",
      render: (_, permintaan) => (
        <span className="whitespace-nowrap">
          {formatNumber(permintaan.quantity)} {permintaan.satuan.symbol}
        </span>
      ),
    },
    { title: "Kualitas minimal", dataIndex: "minQuality", render: (minQuality: string) => <div className="max-w-56 text-sm">{minQuality}</div> },
    { title: "Dibutuhkan", dataIndex: "neededDate", render: (date: string) => <span className="whitespace-nowrap">{formatDate(date)}</span> },
    { title: "Batas penawaran", render: (_, permintaan) => <OfferDeadline permintaan={permintaan} /> },
    {
      title: "Penawaran saya",
      render: (_, permintaan) =>
        permintaan.myOffer && permintaan.myOffer.status !== "ditarik" ? (
          <>
            <PenawaranStatusTag status={permintaan.myOffer.status} />
            <div className="whitespace-nowrap text-xs text-gray-500">
              {formatNumber(permintaan.myOffer.quantity)} x {formatRupiah(permintaan.myOffer.unitPrice)}
            </div>
          </>
        ) : (
          <span className="text-gray-400">Belum menawar</span>
        ),
    },
    {
      title: "Aksi",
      fixed: "right",
      render: (_, permintaan, index) => {
        const offer = permintaan.myOffer;
        return (
          <div className="flex flex-wrap gap-1" {...guideFirst(index, "kebutuhan-actions")}>
            {offer?.status === "diajukan" ? (
              <>
                <Button size="small" onClick={() => openRevise(permintaan, offer)}>
                  Revisi
                </Button>
                {renderWithdraw(offer.id)}
              </>
            ) : (
              <Button size="small" type="primary" onClick={() => openOffer(permintaan)}>
                Ajukan penawaran
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  const offerColumns: TableColumnsType<MyPenawaran> = [
    {
      title: "Permintaan",
      render: (_, offer) => (
        <>
          <div className="font-medium">
            {offer.permintaan.itemName} · {offer.permintaan.kitchen.name}
          </div>
          <div className="text-xs text-gray-500">
            {offer.permintaan.requestNumber} · diminta {formatNumber(offer.permintaan.quantity)} {offer.permintaan.satuan.symbol}
          </div>
        </>
      ),
    },
    { title: "Produk", render: (_, offer) => offer.product.name },
    {
      title: "Penawaran",
      align: "right",
      render: (_, offer) => (
        <>
          <div className="whitespace-nowrap">
            {formatNumber(offer.quantity)} x {formatRupiah(offer.unitPrice)}
          </div>
          <div className="whitespace-nowrap text-xs text-gray-500">{formatRupiah(offer.totalPrice)}</div>
        </>
      ),
    },
    { title: "Estimasi kirim", dataIndex: "estimatedDeliveryDate", render: (date: string) => <span className="whitespace-nowrap">{formatDate(date)}</span> },
    { title: "Status", dataIndex: "status", render: (status: PenawaranStatus) => <PenawaranStatusTag status={status} /> },
    {
      title: "Status permintaan",
      render: (_, offer) => (
        <>
          <PermintaanStatusTag status={offer.permintaan.status} />
          {offer.permintaan.status === "terbuka" && <OfferDeadline permintaan={offer.permintaan} />}
        </>
      ),
    },
    {
      title: "Aksi",
      fixed: "right",
      render: (_, offer) => (
        <div className="flex flex-wrap gap-1">
          {offer.order && (
            <Link to={`/pesanan?order=${offer.order.id}`}>
              <Button size="small" type="primary">
                Pesanan {offer.order.orderNumber}
              </Button>
            </Link>
          )}
          {offer.status === "diajukan" && offer.permintaan.status === "terbuka" && (
            <>
              <Button size="small" onClick={() => openRevise(offer.permintaan, { ...offer, productId: offer.product.id })}>
                Revisi
              </Button>
              {renderWithdraw(offer.id)}
            </>
          )}
        </div>
      ),
    },
  ];

  const satuanSymbol = target?.permintaan.satuan.symbol ?? "";

  return (
    <div>
      <PageHeader
        title="Kebutuhan Dapur"
        subtitle="Permintaan bahan dari semua dapur. Tawar sebelum batas waktu; penawaran yang dipilih masuk ke Pesanan Masuk."
        guide={guide}
      />

      <div data-guide="kebutuhan-tabs">
        <Tabs
          activeKey={tab}
          onChange={(key) => setTab(key as KebutuhanTab)}
          items={[
            { key: "terbuka", label: `Permintaan Terbuka (${formatNumber(openQuery.data?.meta.total ?? 0)})` },
            { key: "penawaran", label: "Penawaran Saya" },
          ]}
        />
      </div>

      {tab === "terbuka" ? (
        <>
          <div className="mb-3 flex flex-col gap-2 md:flex-row" data-guide="kebutuhan-filter">
            <Input
              allowClear
              prefix={<SearchOutlined />}
              placeholder="Cari bahan atau nama dapur"
              value={search}
              onChange={(event) => changeSearch(event.target.value)}
              className="md:max-w-72"
            />
            <Select
              allowClear
              placeholder="Semua kategori"
              options={kategoriOptions}
              value={kategoriId}
              onChange={changeKategori}
              className="md:w-48"
            />
            <Select<PermintaanSort> options={SORT_OPTIONS} value={sort} onChange={changeSort} className="md:w-52" />
          </div>
          <ResponsiveTable
            rowKey="id"
            columns={openColumns}
            dataSource={openQuery.data?.items}
            loading={openQuery.isFetching}
            locale={{ emptyText: search || kategoriId ? "Permintaan tidak ditemukan" : "Belum ada permintaan terbuka dari dapur" }}
            scroll={{ x: "max-content" }}
            pagination={{ current: page, pageSize: 10, total: openQuery.data?.meta.total, onChange: setPage }}
          />
        </>
      ) : (
        <>
          <div className="mb-3 max-w-full overflow-x-auto">
            <Segmented<PenawaranStatus | "semua">
              value={offerStatus ?? "semua"}
              onChange={(value) => changeOfferStatus(value === "semua" ? undefined : value)}
              options={[{ value: "semua", label: "Semua" }, ...OFFER_STATUSES.map((s) => ({ value: s, label: PENAWARAN_STATUS_LABEL[s] }))]}
            />
          </div>
          <ResponsiveTable
            rowKey="id"
            columns={offerColumns}
            dataSource={myOffersQuery.data?.items}
            loading={myOffersQuery.isFetching}
            locale={{ emptyText: offerStatus ? "Tidak ada penawaran dengan status ini" : "Anda belum mengajukan penawaran" }}
            scroll={{ x: "max-content" }}
            pagination={{ current: offerPage, pageSize: 10, total: myOffersQuery.data?.meta.total, onChange: setOfferPage }}
          />
        </>
      )}

      <Modal
        title={revising ? "Revisi Penawaran" : "Ajukan Penawaran"}
        open={Boolean(target)}
        onCancel={closeOffer}
        onOk={() => form.submit()}
        okText={revising ? "Simpan revisi" : "Kirim penawaran"}
        okButtonProps={{ disabled: !revising && !isLoadingProducts && matchingProducts.length === 0 }}
        confirmLoading={isSaving}
        width={isMobile ? undefined : 600}
        destroyOnHidden
      >
        {target && (
          <>
            <Descriptions size="small" column={1} bordered className="mt-2">
              <Descriptions.Item label="Dapur">{target.permintaan.kitchen.name}</Descriptions.Item>
              <Descriptions.Item label="Bahan">
                {target.permintaan.itemName} ({target.permintaan.kategori.name})
              </Descriptions.Item>
              <Descriptions.Item label="Jumlah diminta">
                {formatNumber(target.permintaan.quantity)} {satuanSymbol}
              </Descriptions.Item>
              <Descriptions.Item label="Kualitas minimal">{target.permintaan.minQuality}</Descriptions.Item>
              <Descriptions.Item label="Dibutuhkan">{formatDate(target.permintaan.neededDate)}</Descriptions.Item>
              <Descriptions.Item label="Batas penawaran">{formatDate(target.permintaan.offerDeadline)}</Descriptions.Item>
              {target.permintaan.note && <Descriptions.Item label="Catatan dapur">{target.permintaan.note}</Descriptions.Item>}
            </Descriptions>

            {!isLoadingProducts && matchingProducts.length === 0 && !revising && (
              <Alert
                className="mt-3"
                type="warning"
                showIcon
                title={`Belum ada produk dengan satuan ${target.permintaan.satuan.name}`}
                description={
                  <>
                    Penawaran memakai produk Anda dengan satuan yang sama dengan permintaan. Tambahkan dulu di <Link to="/produk">Produk Saya</Link>.
                  </>
                }
              />
            )}

            <Form<OfferFormValues> form={form} layout="vertical" onFinish={handleSubmit} className="mt-3">
              <Form.Item
                name="productId"
                label="Produk yang ditawarkan"
                extra={`Hanya produk dengan satuan ${satuanSymbol} yang bisa dipilih.`}
                rules={revising ? [] : [{ required: true, message: "Produk wajib dipilih" }]}
              >
                <Select
                  allowClear={revising}
                  loading={isLoadingProducts}
                  placeholder={revising ? "Tetap produk sebelumnya" : "Pilih produk"}
                  options={matchingProducts.map((p) => ({ value: p.id, label: p.name }))}
                  showSearch
                  optionFilterProp="label"
                />
              </Form.Item>
              <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
                <Form.Item
                  name="quantity"
                  label={`Jumlah sanggup dipenuhi (${satuanSymbol})`}
                  extra="Boleh sebagian dari jumlah permintaan."
                  rules={[
                    { required: true, message: "Jumlah wajib diisi" },
                    {
                      type: "number",
                      max: target.permintaan.quantity,
                      message: `Maksimal ${formatNumber(target.permintaan.quantity)} ${satuanSymbol}`,
                    },
                  ]}
                >
                  <InputNumber style={{ width: "100%" }} min={1} max={target.permintaan.quantity} precision={0} />
                </Form.Item>
                <Form.Item name="unitPrice" label={`Harga per ${satuanSymbol}`} rules={[{ required: true, message: "Harga wajib diisi" }]}>
                  <InputNumber<number>
                    style={{ width: "100%" }}
                    min={1}
                    precision={0}
                    prefix="Rp"
                    formatter={(value) => (value ? Number(value).toLocaleString("id-ID") : "")}
                    parser={(value) => Number((value ?? "").replace(/\D/g, ""))}
                  />
                </Form.Item>
              </div>
              <Form.Item
                name="estimatedDeliveryDate"
                label="Estimasi tanggal pengiriman"
                rules={[
                  { required: true, message: "Estimasi tanggal pengiriman wajib diisi" },
                  {
                    validator: (_, value?: string) =>
                      value && value < todayISO() ? Promise.reject(new Error("Tidak boleh sebelum hari ini")) : Promise.resolve(),
                  },
                ]}
                extra={
                  deliveryDate && deliveryDate > target.permintaan.neededDate ? (
                    <span className="text-orange-600">Melewati tanggal dibutuhkan dapur ({formatDate(target.permintaan.neededDate)}).</span>
                  ) : undefined
                }
              >
                <Input type="date" min={todayISO()} />
              </Form.Item>
              <Form.Item name="note" label="Catatan (Opsional)" rules={[{ max: 1000 }]}>
                <Input.TextArea rows={2} placeholder="mis. panen dari 3 petani di Desa Konoha" />
              </Form.Item>
              {quantity > 0 && unitPrice > 0 && (
                <div className="rounded-lg bg-gray-50 px-3 py-2 text-sm">
                  Total penawaran: <b>{formatRupiah(quantity * unitPrice)}</b>
                  {quantity < target.permintaan.quantity && (
                    <Tag color="gold" className="ml-2">
                      Sebagian ({formatNumber(quantity)} dari {formatNumber(target.permintaan.quantity)} {satuanSymbol})
                    </Tag>
                  )}
                </div>
              )}
            </Form>
          </>
        )}
      </Modal>
    </div>
  );
}
