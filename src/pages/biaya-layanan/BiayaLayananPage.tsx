import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { Alert, Button, Form, Input, InputNumber, Modal, Popconfirm, Select, Switch, Tag, Tooltip } from "antd";
import type { TableColumnsType } from "antd";
import { Link } from "react-router-dom";
import { DEFAULT_MINIMUM_FEE, useForm } from "./useForm";
import type { BiayaLayananRule } from "../../service/biaya-layanan/model";
import { PageHeader } from "../../components/PageHeader";
import { ResponsiveTable } from "../../components/ResponsiveTable";
import { guideFirst } from "../../lib/guide";
import { BIAYA_LAYANAN_SCOPE_LABEL, BIAYA_LAYANAN_TYPE_LABEL } from "../../lib/labels";
import { formatNumber, formatRupiah } from "../../lib/format";

// Tarif dibaca dapur sebagai satu harga bruto di katalog, bukan sebagai rincian biaya,
// jadi angka di sini hanya pernah dilihat Superadmin.
const formatTarif = (rule: BiayaLayananRule) =>
  rule.calculationType === "persentase" ? `${formatNumber(rule.value)}%` : formatRupiah(rule.value);

export function BiayaLayananPage() {
  const {
    page,
    setPage,
    scope,
    changeScope,
    isActive,
    changeIsActive,
    ruleQuery,
    kitchenOptions,
    form,
    modalOpen,
    editingRule,
    watchedScope,
    watchedType,
    openCreateModal,
    openEditModal,
    closeModal,
    handleScopeChange,
    handleSubmit,
    toggleStatus,
    togglingId,
    deleteRule,
    isSaving,
  } = useForm();

  const isPersentase = watchedType === "persentase";

  const columns: TableColumnsType<BiayaLayananRule> = [
    {
      title: "Nama Aturan",
      render: (_, rule) => (
        <>
          <b>{rule.name}</b>
          {rule.description && <div className="text-xs text-gray-500">{rule.description}</div>}
        </>
      ),
    },
    {
      title: "Sasaran",
      render: (_, rule) => (
        <>
          <div>{BIAYA_LAYANAN_SCOPE_LABEL[rule.scope]}</div>
          {rule.kitchen && <div className="text-xs text-gray-500">{rule.kitchen.name}</div>}
        </>
      ),
    },
    {
      title: "Tarif",
      align: "right",
      render: (_, rule) => (
        <>
          <div className="whitespace-nowrap font-semibold">{formatTarif(rule)}</div>
          <div className="text-xs text-gray-500">{BIAYA_LAYANAN_TYPE_LABEL[rule.calculationType]}</div>
        </>
      ),
    },
    {
      title: "Biaya Minimum",
      align: "right",
      render: (_, rule) => <span className="whitespace-nowrap">{rule.minimumFee > 0 ? formatRupiah(rule.minimumFee) : "-"}</span>,
    },
    {
      title: "Dipakai",
      align: "right",
      render: (_, rule) => `${formatNumber(rule.orderCount)} pesanan`,
    },
    {
      title: "Status",
      render: (_, rule) => (
        <div className="flex items-center gap-2">
          <Switch size="small" checked={rule.isActive} loading={togglingId === rule.id} onChange={() => toggleStatus(rule)} />
          <Tag color={rule.isActive ? "green" : "default"}>{rule.isActive ? "Aktif" : "Nonaktif"}</Tag>
        </div>
      ),
    },
    {
      title: "Aksi",
      fixed: "right",
      width: 90,
      render: (_, rule, index) => (
        <div className="flex gap-1" {...guideFirst(index, "biaya-layanan-actions")}>
          <Tooltip title="Ubah">
            <Button size="small" icon={<EditOutlined />} onClick={() => openEditModal(rule)} />
          </Tooltip>
          {/* Aturan yang sudah dipakai pesanan tidak bisa dihapus (backend menolak 409),
              supaya pesanan lama tetap punya riwayat tarifnya. Nonaktifkan lewat Switch. */}
          {rule.orderCount > 0 ? (
            <Tooltip title={`Sudah dipakai ${rule.orderCount} pesanan, tidak bisa dihapus. Nonaktifkan saja lewat Switch di kolom Status.`}>
              <Button size="small" danger disabled icon={<DeleteOutlined />} />
            </Tooltip>
          ) : (
            <Popconfirm title="Hapus aturan ini?" onConfirm={() => deleteRule.mutate(rule.id)}>
              <Tooltip title="Hapus">
                <Button size="small" danger icon={<DeleteOutlined />} loading={deleteRule.isPending} />
              </Tooltip>
            </Popconfirm>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Biaya Layanan"
        subtitle="Tarif biaya layanan platform yang dibebankan ke dapur, dihitung dari nilai barang per transaksi."
        guide={[
          {
            target: "biaya-layanan-add",
            title: "Tambah aturan",
            description:
              "Pilih persentase dari nilai barang atau nominal tetap per transaksi. Aturan untuk dapur tertentu mengalahkan aturan untuk semua dapur, dan hanya boleh ada satu aturan aktif per sasaran.",
          },
          {
            target: "biaya-layanan-actions",
            title: "Ubah atau hapus",
            description:
              "Aturan yang sudah dipakai pesanan tidak dapat dihapus, supaya pesanan lama tetap punya riwayat tarifnya. Nonaktifkan saja lewat Switch di kolom Status.",
          },
          {
            target: "biaya-layanan-pendapatan",
            title: "Ringkasan pendapatan",
            description: "Lihat biaya layanan yang ditagihkan dan yang benar-benar diterima setelah gateway memungut bagiannya.",
          },
        ]}
        actions={
          <div className="flex flex-wrap gap-2">
            <Link to="/pendapatan" data-guide="biaya-layanan-pendapatan">
              <Button>Ringkasan Pendapatan</Button>
            </Link>
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal} data-guide="biaya-layanan-add">
              Tambah Aturan
            </Button>
          </div>
        }
      />

      <div className="ph-filters mb-4 flex flex-wrap items-center gap-2.5">
        <Select
          className="w-48"
          allowClear
          placeholder="Semua sasaran"
          value={scope}
          onChange={changeScope}
          options={[
            { value: "semua_dapur", label: BIAYA_LAYANAN_SCOPE_LABEL.semua_dapur },
            { value: "dapur_tertentu", label: BIAYA_LAYANAN_SCOPE_LABEL.dapur_tertentu },
          ]}
        />
        <Select
          className="w-40"
          allowClear
          placeholder="Semua status"
          value={isActive}
          onChange={changeIsActive}
          options={[
            { value: "true", label: "Aktif" },
            { value: "false", label: "Nonaktif" },
          ]}
        />
      </div>

      <ResponsiveTable
        rowKey="id"
        columns={columns}
        dataSource={ruleQuery.data?.items}
        loading={ruleQuery.isFetching}
        locale={{ emptyText: "Belum ada aturan biaya layanan. Tanpa aturan aktif, dapur tidak dikenai biaya layanan." }}
        scroll={{ x: "max-content" }}
        pagination={{
          current: page,
          pageSize: 10,
          total: ruleQuery.data?.meta.total,
          onChange: setPage,
          showTotal: (total, range) => `Menampilkan ${range[0]} sampai ${range[1]} dari ${total} data`,
        }}
      />

      <Modal
        title={editingRule ? "Ubah Aturan Biaya Layanan" : "Tambah Aturan Biaya Layanan"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => form.submit()}
        confirmLoading={isSaving}
        width={560}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="Nama Aturan" rules={[{ required: true, whitespace: true, message: "Nama aturan wajib diisi" }, { max: 150 }]}>
            <Input placeholder="Biaya layanan standar" />
          </Form.Item>

          <Form.Item
            name="scope"
            label="Sasaran Aturan"
            rules={[{ required: true, message: "Sasaran aturan wajib dipilih" }]}
            extra="Aturan untuk dapur tertentu mengalahkan aturan untuk semua dapur."
          >
            <Select
              onChange={handleScopeChange}
              options={[
                { value: "semua_dapur", label: BIAYA_LAYANAN_SCOPE_LABEL.semua_dapur },
                { value: "dapur_tertentu", label: BIAYA_LAYANAN_SCOPE_LABEL.dapur_tertentu },
              ]}
            />
          </Form.Item>

          {/* Backend menolak 400 kalau sasarannya semua dapur tapi kitchenId tetap dikirim. */}
          {watchedScope === "dapur_tertentu" && (
            <Form.Item name="kitchenId" label="Dapur" rules={[{ required: true, message: "Dapur wajib dipilih untuk aturan dapur tertentu" }]}>
              <Select showSearch optionFilterProp="label" placeholder="Pilih dapur" options={kitchenOptions} />
            </Form.Item>
          )}

          <Form.Item name="calculationType" label="Jenis Perhitungan" rules={[{ required: true, message: "Jenis perhitungan wajib dipilih" }]}>
            <Select
              options={[
                { value: "persentase", label: `${BIAYA_LAYANAN_TYPE_LABEL.persentase} dari nilai barang` },
                { value: "tetap", label: `${BIAYA_LAYANAN_TYPE_LABEL.tetap} per transaksi` },
              ]}
            />
          </Form.Item>

          <Form.Item
            name="value"
            label={isPersentase ? "Persentase" : "Nilai Tetap per Transaksi"}
            rules={[
              { required: true, message: "Nilai biaya layanan wajib diisi" },
              {
                validator: (_, value?: number) =>
                  value == null || value > 0
                    ? Promise.resolve()
                    : Promise.reject(new Error(isPersentase ? "Persentase harus lebih dari 0" : "Nilai tetap harus lebih dari 0")),
              },
              ...(isPersentase ? [{ type: "number" as const, max: 100, message: "Persentase tidak boleh lebih dari 100" }] : []),
            ]}
            extra="Dihitung dari nilai barang saja, di luar ongkos kirim."
          >
            <InputNumber className="w-full" min={0} max={isPersentase ? 100 : undefined} precision={2} suffix={isPersentase ? "%" : "Rp"} />
          </Form.Item>

          <Form.Item
            name="minimumFee"
            label="Biaya Minimum per Transaksi"
            rules={[{ type: "number", min: 0, message: "Biaya minimum tidak boleh negatif" }]}
            extra={
              <>
                Batas bawah biaya dalam rupiah; 0 berarti tanpa batas bawah. Ini melindungi margin pada pesanan kecil, karena gateway
                memungut QRIS 0,7% + Rp 300 dari setiap pembayaran. Dianjurkan {formatRupiah(DEFAULT_MINIMUM_FEE)}, dan itu yang terisi
                otomatis untuk aturan baru.
              </>
            }
          >
            <InputNumber className="w-full" min={0} precision={2} suffix="Rp" />
          </Form.Item>

          <Form.Item name="description" label="Keterangan (Opsional)" rules={[{ max: 1000 }]}>
            <Input.TextArea rows={2} placeholder="mis. Tarif bawaan 2,5% dari nilai barang" />
          </Form.Item>

          {editingRule && editingRule.orderCount > 0 && (
            <Alert
              type="info"
              showIcon
              title={`Aturan ini sudah dipakai ${editingRule.orderCount} pesanan.`}
              description="Pesanan yang sudah ada tidak berubah: tarifnya dibekukan saat pesanan dibuat. Perubahan di sini hanya berlaku untuk pesanan berikutnya."
            />
          )}
        </Form>
      </Modal>
    </div>
  );
}
