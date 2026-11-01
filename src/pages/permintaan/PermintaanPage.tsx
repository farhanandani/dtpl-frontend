import { PlusOutlined, SearchOutlined, TrophyOutlined } from "@ant-design/icons";
import { Alert, Badge, Button, Descriptions, Form, Input, InputNumber, Modal, Popconfirm, Result, Segmented, Select, Tag } from "antd";
import type { TableColumnsType } from "antd";
import { Link } from "react-router-dom";
import { useForm, type PermintaanFormValues } from "./useForm";
import type { Penawaran, Permintaan, PermintaanStatus } from "../../service/permintaan/model";
import { useRole } from "../../hooks/useRole";
import { useIsMobile } from "../../hooks/useIsMobile";
import { PageHeader } from "../../components/PageHeader";
import { ReadOnlyBadge } from "../../components/ReadOnlyBadge";
import { guideFirst } from "../../lib/guide";
import { PERMINTAAN_STATUS_LABEL } from "../../lib/labels";
import { OfferDeadline, PenawaranStatusTag, PermintaanStatusTag } from "../../components/permintaan/PermintaanParts";
import { formatDate, formatDaysLeft, formatNumber, formatRupiah, todayISO } from "../../lib/format";
import { ResponsiveTable } from "../../components/ResponsiveTable";
import { TagihanJatuhTempoAlert } from "../../components/TagihanJatuhTempoAlert";

const STATUSES: PermintaanStatus[] = ["terbuka", "terpenuhi", "kedaluwarsa", "dibatalkan"];

// Akuntan Dapur membuka permintaan (open tender) saat bahan tidak tersedia di katalog, membandingkan
// penawaran tengkulak, lalu memilih satu. Kepala Dapur hanya melihat.
export function PermintaanPage() {
  const {
    page,
    setPage,
    status,
    changeStatus,
    search,
    changeSearch,
    listQuery,
    kategoriOptions,
    satuanOptions,
    isLoadingMasters,
    editing,
    form,
    openCreate,
    openEdit,
    closeForm,
    handleSubmit,
    isSaving,
    cancelling,
    cancelForm,
    openCancel,
    closeCancel,
    handleCancelSubmit,
    isCancelling,
    comparing,
    openComparison,
    closeComparison,
    comparisonQuery,
    handleSelectOffer,
    selectingId,
    selected,
    closeSelected,
  } = useForm();
  const { isAkuntan, isKepala } = useRole();
  const isMobile = useIsMobile();
  const neededDate = Form.useWatch("neededDate", form);

  const counts = listQuery.data?.summary.counts;
  const total = STATUSES.reduce((sum, s) => sum + (counts?.[s] ?? 0), 0);
  const comparison = comparisonQuery.data?.permintaan.id === comparing?.id ? comparisonQuery.data : undefined;
  const offers = comparison?.items ?? [];
  const cheapest = Math.min(...offers.filter((o) => o.status === "diajukan").map((o) => o.unitPrice));
  const shownPermintaan = comparison?.permintaan ?? comparing;

  const guide = [
    ...(isAkuntan
      ? [
          {
            target: "permintaan-create",
            title: "Buka permintaan",
            description: "Isi bahan, jumlah, kualitas minimal, tanggal dibutuhkan, dan batas waktu penawaran. Semua tengkulak di PanenHub bisa menawar.",
          },
        ]
      : []),
    { target: "permintaan-status", title: "Saring status", description: "Terbuka masih menerima penawaran. Kedaluwarsa berarti batas waktu lewat tanpa penawaran yang dipilih." },
    {
      target: "permintaan-actions",
      title: "Bandingkan penawaran",
      description: isAkuntan
        ? "Lihat semua penawaran yang masuk, lalu pilih satu. Penawaran lain otomatis ditolak dan pesanan terbentuk di Pesanan Saya. Ubah atau batalkan hanya bisa selama belum ada penawaran."
        : "Lihat penawaran yang masuk. Kepala Dapur dapat melihat, tetapi tidak memilih atau mengubah permintaan.",
    },
  ];

  const renderActions = (permintaan: Permintaan, index: number) => {
    const offerCount = permintaan.offerCount ?? 0;
    const editable = isAkuntan && permintaan.status === "terbuka" && offerCount === 0;
    return (
      <div className="flex flex-wrap gap-1" {...guideFirst(index, "permintaan-actions")}>
        <Badge count={permintaan.status === "terbuka" ? offerCount : 0} size="small">
          <Button size="small" type={permintaan.status === "terbuka" && offerCount > 0 ? "primary" : "default"} onClick={() => openComparison(permintaan)}>
            Penawaran
          </Button>
        </Badge>
        {editable && (
          <>
            <Button size="small" onClick={() => openEdit(permintaan)}>
              Ubah
            </Button>
            <Button size="small" danger onClick={() => openCancel(permintaan)}>
              Batalkan
            </Button>
          </>
        )}
      </div>
    );
  };

  const columns: TableColumnsType<Permintaan> = [
    { title: "No.", dataIndex: "requestNumber", render: (requestNumber: string) => <b className="whitespace-nowrap">{requestNumber}</b> },
    {
      title: "Bahan",
      render: (_, permintaan) => (
        <>
          <div className="font-medium">{permintaan.itemName}</div>
          <div className="text-xs text-gray-500">{permintaan.kategori.name}</div>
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
    {
      title: "Kualitas minimal",
      dataIndex: "minQuality",
      render: (minQuality: string) => <div className="max-w-56 text-sm">{minQuality}</div>,
    },
    { title: "Dibutuhkan", dataIndex: "neededDate", render: (date: string) => <span className="whitespace-nowrap">{formatDate(date)}</span> },
    { title: "Batas penawaran", render: (_, permintaan) => <OfferDeadline permintaan={permintaan} /> },
    { title: "Penawaran", dataIndex: "offerCount", align: "center", render: (offerCount?: number) => formatNumber(offerCount ?? 0) },
    { title: "Status", dataIndex: "status", render: (value: PermintaanStatus) => <PermintaanStatusTag status={value} /> },
    { title: "Aksi", fixed: "right", render: (_, permintaan, index) => renderActions(permintaan, index) },
  ];

  const offerColumns: TableColumnsType<Penawaran> = [
    {
      title: "Tengkulak",
      render: (_, offer) => (
        <>
          <div className="font-medium">{offer.tengkulak.name}</div>
          {offer.tengkulak.phone && <div className="text-xs text-gray-500">{offer.tengkulak.phone}</div>}
          {offer.tengkulak.address && <div className="text-xs text-gray-500">{offer.tengkulak.address}</div>}
        </>
      ),
    },
    { title: "Produk", render: (_, offer) => offer.product.name },
    {
      title: "Jumlah",
      align: "right",
      render: (_, offer) => (
        <>
          <div className="whitespace-nowrap">
            {formatNumber(offer.quantity)} {shownPermintaan?.satuan.symbol}
          </div>
          {!offer.coversFullQuantity && <Tag color="gold">Sebagian</Tag>}
        </>
      ),
    },
    {
      title: "Harga / satuan",
      align: "right",
      render: (_, offer) => (
        <>
          <div className="whitespace-nowrap">{formatRupiah(offer.unitPrice)}</div>
          {offer.status === "diajukan" && offer.unitPrice === cheapest && (
            <Tag color="green" icon={<TrophyOutlined />}>
              Termurah
            </Tag>
          )}
        </>
      ),
    },
    {
      // Satu angka total yang akan dibayar, sudah termasuk biaya layanan dan tanpa
      // rinciannya: dapur hanya melihat satu harga. `totalDibayar` hanya dikirim di
      // perbandingan penawaran untuk dapur, jadi ada fallback ke totalPrice.
      title: "Total",
      align: "right",
      render: (_, offer) => <span className="whitespace-nowrap">{formatRupiah(offer.totalDibayar ?? offer.totalPrice)}</span>,
    },
    {
      title: "Estimasi kirim",
      render: (_, offer) => (
        <>
          <div className="whitespace-nowrap">{formatDate(offer.estimatedDeliveryDate)}</div>
          {shownPermintaan && offer.estimatedDeliveryDate > shownPermintaan.neededDate && <Tag color="volcano">Lewat tgl. dibutuhkan</Tag>}
        </>
      ),
    },
    { title: "Catatan", dataIndex: "note", render: (note: string | null) => <div className="max-w-48 text-sm">{note || "-"}</div> },
    { title: "Status", dataIndex: "status", render: (value: Penawaran["status"]) => <PenawaranStatusTag status={value} /> },
    ...(isAkuntan && shownPermintaan?.status === "terbuka"
      ? [
          {
            title: "Aksi",
            fixed: "right" as const,
            render: (_: unknown, offer: Penawaran) =>
              offer.status === "diajukan" && (
                <Popconfirm
                  title={`Pilih penawaran ${offer.tengkulak.name}?`}
                  description={
                    <div className="max-w-72">
                      Pesanan {formatNumber(offer.quantity)} {shownPermintaan.satuan.symbol} senilai{" "}
                      {formatRupiah(offer.totalDibayar ?? offer.totalPrice)} akan dibuat. Penawaran lain otomatis ditolak dan pilihan tidak bisa
                      dibatalkan.
                    </div>
                  }
                  okText="Pilih"
                  cancelText="Batal"
                  onConfirm={() => handleSelectOffer(offer.id)}
                >
                  <Button size="small" type="primary" loading={selectingId === offer.id}>
                    Pilih
                  </Button>
                </Popconfirm>
              ),
          },
        ]
      : []),
  ];

  return (
    <div>
      <PageHeader
        title="Permintaan Kebutuhan"
        subtitle="Bahan tidak ada di katalog? Buka permintaan, tengkulak menawar, lalu pilih yang terbaik."
        actions={
          isKepala ? (
            <ReadOnlyBadge />
          ) : (
            isAkuntan && (
              <Button type="primary" icon={<PlusOutlined />} onClick={openCreate} data-guide="permintaan-create">
                {isMobile ? "Buka" : "Buka Permintaan"}
              </Button>
            )
          )
        }
        guide={guide}
      />

      {/* Permintaan tender ikut diblokir selama ada tagihan jatuh tempo, supaya tengkulak
          tidak membuang tenaga menawar pada dapur yang pemilihannya pasti gagal di ujung. */}
      <TagihanJatuhTempoAlert className="mb-4" />

      <div className="mb-3 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div data-guide="permintaan-status" className="max-w-full overflow-x-auto">
          <Segmented<PermintaanStatus | "semua">
            value={status ?? "semua"}
            onChange={(value) => changeStatus(value === "semua" ? undefined : value)}
            options={[
              { value: "semua", label: `Semua (${formatNumber(total)})` },
              ...STATUSES.map((s) => ({ value: s, label: `${PERMINTAAN_STATUS_LABEL[s]} (${formatNumber(counts?.[s] ?? 0)})` })),
            ]}
          />
        </div>
        <Input
          allowClear
          prefix={<SearchOutlined />}
          placeholder="Cari bahan atau nomor permintaan"
          value={search}
          onChange={(event) => changeSearch(event.target.value)}
          className="md:max-w-72"
        />
      </div>

      <ResponsiveTable
        rowKey="id"
        columns={columns}
        dataSource={listQuery.data?.items}
        loading={listQuery.isFetching}
        locale={{ emptyText: search || status ? "Permintaan tidak ditemukan" : "Belum ada permintaan kebutuhan" }}
        scroll={{ x: "max-content" }}
        pagination={{ current: page, pageSize: 10, total: listQuery.data?.meta.total, onChange: setPage }}
      />

      <Modal
        title={editing === "new" ? "Buka Permintaan Kebutuhan" : `Ubah Permintaan ${editing?.requestNumber ?? ""}`}
        open={Boolean(editing)}
        onCancel={closeForm}
        onOk={() => form.submit()}
        okText={editing === "new" ? "Buka permintaan" : "Simpan"}
        confirmLoading={isSaving}
        destroyOnHidden
      >
        <Form<PermintaanFormValues> form={form} layout="vertical" onFinish={handleSubmit} className="mt-2">
          <Form.Item name="itemName" label="Bahan pangan" rules={[{ required: true, whitespace: true, message: "Nama bahan wajib diisi" }, { max: 100 }]}>
            <Input placeholder="mis. Cabai merah keriting" />
          </Form.Item>
          <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
            <Form.Item name="masterKategoriId" label="Kategori" rules={[{ required: true, message: "Kategori wajib dipilih" }]}>
              <Select options={kategoriOptions} loading={isLoadingMasters} showSearch optionFilterProp="label" placeholder="Pilih kategori" />
            </Form.Item>
            <Form.Item name="masterSatuanId" label="Satuan" rules={[{ required: true, message: "Satuan wajib dipilih" }]}>
              <Select options={satuanOptions} loading={isLoadingMasters} showSearch optionFilterProp="label" placeholder="Pilih satuan" />
            </Form.Item>
          </div>
          <Form.Item name="quantity" label="Jumlah dibutuhkan" rules={[{ required: true, message: "Jumlah wajib diisi" }]}>
            <InputNumber style={{ width: "100%" }} min={1} precision={0} placeholder="mis. 1000" />
          </Form.Item>
          <Form.Item
            name="minQuality"
            label="Kualitas minimal"
            rules={[{ required: true, whitespace: true, message: "Kualitas minimal wajib diisi" }, { max: 500 }]}
          >
            <Input.TextArea rows={2} placeholder="mis. Segar, merah merata, tidak busuk" />
          </Form.Item>
          <div className="grid grid-cols-1 gap-x-3 sm:grid-cols-2">
            <Form.Item
              name="neededDate"
              label="Tanggal dibutuhkan"
              rules={[
                { required: true, message: "Tanggal dibutuhkan wajib diisi" },
                {
                  validator: (_, value?: string) =>
                    value && value < todayISO() ? Promise.reject(new Error("Tidak boleh sebelum hari ini")) : Promise.resolve(),
                },
              ]}
            >
              <Input type="date" min={todayISO()} />
            </Form.Item>
            <Form.Item
              name="offerDeadline"
              label="Batas waktu penawaran"
              extra="Hari terakhir tengkulak boleh menawar."
              dependencies={["neededDate"]}
              rules={[
                { required: true, message: "Batas waktu penawaran wajib diisi" },
                ({ getFieldValue }) => ({
                  validator: (_, value?: string) => {
                    if (value && value < todayISO()) return Promise.reject(new Error("Tidak boleh sebelum hari ini"));
                    const needed = getFieldValue("neededDate") as string | undefined;
                    if (value && needed && value > needed) return Promise.reject(new Error("Tidak boleh melewati tanggal dibutuhkan"));
                    return Promise.resolve();
                  },
                }),
              ]}
            >
              <Input type="date" min={todayISO()} max={neededDate || undefined} />
            </Form.Item>
          </div>
          <Form.Item name="note" label="Catatan (Opsional)" rules={[{ max: 1000 }]}>
            <Input.TextArea rows={2} placeholder="mis. dikirim pagi sebelum jam 7" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`Batalkan ${cancelling?.requestNumber ?? ""}`}
        open={Boolean(cancelling)}
        onCancel={closeCancel}
        onOk={() => cancelForm.submit()}
        okText="Batalkan permintaan"
        cancelText="Kembali"
        okButtonProps={{ danger: true }}
        confirmLoading={isCancelling}
      >
        <Form form={cancelForm} layout="vertical" onFinish={handleCancelSubmit}>
          <Form.Item name="reason" label="Alasan pembatalan" rules={[{ required: true, whitespace: true, message: "Alasan pembatalan wajib diisi" }, { max: 500 }]}>
            <Input.TextArea rows={3} placeholder="mis. sudah didapat dari pemasok lain" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={`Penawaran untuk ${comparing?.requestNumber ?? ""}`}
        open={Boolean(comparing)}
        onCancel={closeComparison}
        width={1000}
        footer={<Button onClick={closeComparison}>Tutup</Button>}
      >
        {shownPermintaan && (
          <>
            <Descriptions size="small" column={{ xs: 1, sm: 2 }} className="mt-2" bordered>
              <Descriptions.Item label="Bahan">
                {shownPermintaan.itemName} ({shownPermintaan.kategori.name})
              </Descriptions.Item>
              <Descriptions.Item label="Jumlah">
                {formatNumber(shownPermintaan.quantity)} {shownPermintaan.satuan.symbol}
              </Descriptions.Item>
              <Descriptions.Item label="Kualitas minimal">{shownPermintaan.minQuality}</Descriptions.Item>
              <Descriptions.Item label="Status">
                <PermintaanStatusTag status={shownPermintaan.status} />
              </Descriptions.Item>
              <Descriptions.Item label="Dibutuhkan">{formatDate(shownPermintaan.neededDate)}</Descriptions.Item>
              <Descriptions.Item label="Batas penawaran">
                {formatDate(shownPermintaan.offerDeadline)}
                {shownPermintaan.status === "terbuka" && ` (${formatDaysLeft(shownPermintaan.offerDeadline)})`}
              </Descriptions.Item>
              {shownPermintaan.note && <Descriptions.Item label="Catatan">{shownPermintaan.note}</Descriptions.Item>}
              {shownPermintaan.cancellationReason && <Descriptions.Item label="Alasan batal">{shownPermintaan.cancellationReason}</Descriptions.Item>}
            </Descriptions>

            {shownPermintaan.status === "terbuka" && isAkuntan && offers.length > 0 && (
              <Alert
                className="mt-3"
                type="info"
                showIcon
                title="Pilih satu penawaran"
                description="Penawaran yang dipilih menjadi pesanan dengan harga dan jumlah sesuai penawaran. Penawaran lain otomatis ditolak. Pilih sebelum batas waktu, atau permintaan akan kedaluwarsa."
              />
            )}
            {shownPermintaan.status === "kedaluwarsa" && (
              <Alert className="mt-3" type="warning" showIcon title="Batas waktu penawaran lewat tanpa penawaran yang dipilih." />
            )}

            <ResponsiveTable
              className="mt-3"
              rowKey="id"
              size="small"
              columns={offerColumns}
              dataSource={offers}
              loading={comparisonQuery.isFetching}
              pagination={false}
              scroll={{ x: "max-content" }}
              locale={{
                emptyText:
                  shownPermintaan.status === "terbuka"
                    ? "Belum ada penawaran. Tengkulak bisa menawar sampai batas waktu penawaran."
                    : "Tidak ada penawaran",
              }}
            />
          </>
        )}
      </Modal>

      <Modal open={Boolean(selected)} onCancel={closeSelected} footer={null}>
        {selected && (
          <Result
            status="success"
            title={`Pesanan ${selected.order.orderNumber} dibuat`}
            subTitle={
              <>
                Penawaran {selected.penawaran.tengkulak.name} dipilih: {formatNumber(selected.penawaran.quantity)} x {formatRupiah(selected.penawaran.unitPrice)}.
                Pesanan menunggu konfirmasi tengkulak dan bisa dipantau di Pesanan Saya.
              </>
            }
            extra={[
              <Link key="order" to={`/pesanan?order=${selected.order.id}`}>
                <Button type="primary">Lihat pesanan</Button>
              </Link>,
              <Button key="close" onClick={closeSelected}>
                Tutup
              </Button>,
            ]}
          />
        )}
      </Modal>
    </div>
  );
}
