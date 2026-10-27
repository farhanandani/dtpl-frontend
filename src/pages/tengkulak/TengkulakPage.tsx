import { EyeOutlined, LinkOutlined, PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { Alert, Button, Checkbox, Descriptions, Empty, Form, Input, Modal, Segmented, Select, Table, Tag, Tooltip } from "antd";
import type { TableColumnsType } from "antd";
import { useForm } from "./useForm";
import { PHONE_PATTERN, POSTAL_CODE_PATTERN, type Tengkulak, type TengkulakScope, type TengkulakSort } from "../../service/tengkulak/model";
import { useRole } from "../../hooks/useRole";
import { useIsMobile } from "../../hooks/useIsMobile";
import { PageHeader } from "../../components/PageHeader";
import { guideFirst } from "../../lib/guide";
import { ReadOnlyBadge } from "../../components/ReadOnlyBadge";

const digitsOnly = (value?: string) => (value ?? "").replace(/\D/g, "");

const SCOPE_OPTIONS: { value: TengkulakScope; label: string }[] = [
  { value: "dapur_saya", label: "Dapur saya" },
  { value: "semua", label: "Semua tengkulak" },
];

const SORT_OPTIONS: { value: TengkulakSort; label: string }[] = [
  { value: "terbaru", label: "Terbaru" },
  { value: "nama", label: "Nama (A–Z)" },
];

export function TengkulakPage() {
  const {
    page,
    setPage,
    tengkulakQuery,
    search,
    handleSearchChange,
    kategoriId,
    kategoriOptions,
    handleKategoriChange,
    scope,
    handleScopeChange,
    sort,
    handleSortChange,
    isFiltering,
    resetFilters,
    linkingId,
    handleLinkFromList,
    form,
    modalOpen,
    openCreateModal,
    closeModal,
    detail,
    setDetail,
    duplicate,
    handlePhoneChange,
    handleLink,
    isLinking,
    handleSubmit,
    isSaving,
  } = useForm();
  const { isAkuntan, isKepala, myKitchen } = useRole();
  const isMobile = useIsMobile();
  const createAccount = Form.useWatch("createAccount", form);
  const duplicateInMyKitchen = duplicate?.kitchens.some((kitchen) => kitchen.id === myKitchen?.id) ?? false;
  const searchingAll = scope === "semua";

  const columns: TableColumnsType<Tengkulak> = [
    {
      title: "Nama",
      render: (_, tengkulak, index) => (
        <span {...guideFirst(index, "tengkulak-row")}>
          {tengkulak.name}{" "}
          {tengkulak.hasAccount && (
            <Tooltip title="Punya akun login">
              <Tag color="green">akun aktif</Tag>
            </Tooltip>
          )}
        </span>
      ),
    },
    { title: "Jenis Usaha", dataIndex: "businessType", render: (businessType: string) => businessType || "-" },
    { title: "Nomor HP", dataIndex: "phone", render: (phone: string) => phone || "-" },
    { title: "Alamat", dataIndex: "address" },
    { title: "Kode Pos", dataIndex: "postalCode", render: (postalCode: string) => postalCode || "-" },
    { title: "Email", dataIndex: "email", render: (email?: string | null) => email || "-" },
    { title: "Produk di Katalog", dataIndex: "catalogProductCount", align: "right" },
    // Saat mencari di semua tengkulak, tandai mana yang sudah memasok dapur ini.
    ...(searchingAll
      ? [
          {
            title: "Dapur Saya",
            render: (_: unknown, tengkulak: Tengkulak) =>
              tengkulak.linkedToMyKitchen ? <Tag color="blue">Terhubung</Tag> : <Tag>Belum terhubung</Tag>,
          },
        ]
      : []),
    {
      title: "Aksi",
      fixed: "right",
      width: searchingAll && isAkuntan ? 140 : 70,
      render: (_, tengkulak, index) => (
        <div className="flex gap-1">
          <Tooltip title="Detail">
            <Button size="small" icon={<EyeOutlined />} onClick={() => setDetail(tengkulak)} {...guideFirst(index, "tengkulak-detail")} />
          </Tooltip>
          {isAkuntan && !tengkulak.linkedToMyKitchen && (
            <Button size="small" icon={<LinkOutlined />} loading={linkingId === tengkulak.id} onClick={() => handleLinkFromList(tengkulak)}>
              Hubungkan
            </Button>
          )}
        </div>
      ),
    },
  ];

  const twoColumns = isMobile ? "grid grid-cols-1" : "grid grid-cols-2 gap-x-3.5";

  return (
    <div>
      <PageHeader
        title="Tengkulak"
        subtitle={
          searchingAll ? (
            `Semua tengkulak di PanenHub.${isAkuntan ? " Hubungkan tengkulak ke dapur Anda supaya bisa menerima pesanan." : ""}`
          ) : (
            <span>
              Tengkulak yang memasok <b>{myKitchen?.name}</b>.
            </span>
          )
        }
        guide={[
          ...(isAkuntan
            ? [
                {
                  target: "tengkulak-add",
                  title: "Tambah tengkulak",
                  description: "Isi nomor HP lebih dulu. Kalau tengkulak sudah terdaftar di dapur lain, cukup hubungkan ke dapur Anda tanpa mengisi ulang data.",
                },
              ]
            : []),
          {
            target: "tengkulak-filter",
            title: "Cari tengkulak",
            description:
              "Cari lewat nama, jenis usaha, alamat, kode pos, nomor HP, atau nama produk yang dijual. Pilih Semua tengkulak untuk mencari pemasok baru di luar dapur Anda.",
          },
          {
            target: "tengkulak-row",
            title: "Daftar tengkulak",
            description: "Tengkulak di sini dapat menerima pesanan dari dapur Anda. Label akun aktif berarti tengkulak sudah bisa login.",
          },
          { target: "tengkulak-detail", title: "Detail", description: "Lihat kontak, alamat, dan jumlah produknya di katalog." },
        ]}
        actions={
          <>
            {isKepala && <ReadOnlyBadge />}
            {isAkuntan && <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal} data-guide="tengkulak-add" />}
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2.5" data-guide="tengkulak-filter">
        <Segmented options={SCOPE_OPTIONS} value={scope} onChange={handleScopeChange} />
        <Input
          className="max-w-xs"
          allowClear
          prefix={<SearchOutlined className="text-gray-400" />}
          placeholder="Cari nama, lokasi, atau produk"
          value={search}
          onChange={(event) => handleSearchChange(event.target.value)}
        />
        <Select className="w-48" allowClear placeholder="Semua kategori produk" options={kategoriOptions} value={kategoriId} onChange={handleKategoriChange} />
        <Select className="w-36" options={SORT_OPTIONS} value={sort} onChange={handleSortChange} />
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={tengkulakQuery.data?.items}
        loading={tengkulakQuery.isFetching}
        locale={{
          emptyText: isFiltering ? (
            <Empty description={<span className="font-semibold">Tengkulak tidak ditemukan</span>}>
              <div className="mb-2">{searchingAll ? "Coba kata kunci atau kategori lain." : "Coba cari di Semua tengkulak, atau ubah kata kunci."}</div>
              <Button size="small" onClick={resetFilters}>
                Hapus filter
              </Button>
            </Empty>
          ) : undefined,
        }}
        scroll={{ x: "max-content" }}
        pagination={{
          current: page,
          pageSize: 10,
          total: tengkulakQuery.data?.meta.total,
          onChange: setPage,
        }}
      />

      <Modal title="Detail Tengkulak" open={Boolean(detail)} onCancel={() => setDetail(null)} footer={null}>
        {detail && (
          <Descriptions column={1} size="small" className="mt-2">
            <Descriptions.Item label="Nama">{detail.name}</Descriptions.Item>
            <Descriptions.Item label="Jenis usaha">{detail.businessType}</Descriptions.Item>
            <Descriptions.Item label="Nomor HP">{detail.phone || "-"}</Descriptions.Item>
            <Descriptions.Item label="Alamat">
              {detail.address}, {detail.postalCode || "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Email">{detail.email || "-"}</Descriptions.Item>
            <Descriptions.Item label="Akun login">{detail.hasAccount ? "Aktif" : "Belum ada"}</Descriptions.Item>
            <Descriptions.Item label="Produk di katalog">{detail.catalogProductCount} produk</Descriptions.Item>
            <Descriptions.Item label="Dapur saya">{detail.linkedToMyKitchen ? "Terhubung" : "Belum terhubung"}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>

      <Modal title="Tambah Tengkulak" open={modalOpen} onCancel={closeModal} onOk={() => form.submit()} okText="Simpan" confirmLoading={isSaving} width={640}>
        {duplicate &&
          (duplicateInMyKitchen ? (
            <Alert
              className="mb-3"
              type="warning"
              showIcon
              title={
                <span>
                  <b>{duplicate.name}</b> sudah terdaftar di dapur ini.
                </span>
              }
            />
          ) : (
            <Alert
              className="mb-3"
              type="info"
              showIcon
              title={
                <span>
                  <b>{duplicate.name}</b> ({duplicate.businessType}) sudah terdaftar di dapur lain. Hubungkan ke dapur Anda tanpa mengisi ulang
                  data.
                </span>
              }
              action={
                <Button size="small" type="primary" loading={isLinking} onClick={() => handleLink(duplicate)}>
                  Hubungkan ke dapur ini
                </Button>
              }
            />
          ))}

        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <div className={twoColumns}>
            <Form.Item name="name" label="Nama" rules={[{ required: true, message: "Wajib diisi" }]}>
              <Input />
            </Form.Item>
            <Form.Item name="businessType" label="Jenis Usaha" rules={[{ required: true, message: "Wajib diisi" }]}>
              <Input placeholder="mis. Sayuran segar" />
            </Form.Item>
          </div>

          <div className={twoColumns}>
            <Form.Item
              name="phone"
              label="Nomor HP"
              extra="10 sampai 12 digit angka"
              normalize={digitsOnly}
              rules={[
                { required: true, message: "Nomor HP wajib diisi" },
                { pattern: PHONE_PATTERN, message: "Nomor HP harus 10 sampai 12 digit angka" },
                {
                  validator: () =>
                    duplicate ? Promise.reject(new Error("Nomor HP sudah terdaftar. Gunakan tombol Hubungkan di atas.")) : Promise.resolve(),
                },
              ]}
            >
              <Input inputMode="numeric" maxLength={12} placeholder="081234567890" onChange={(event) => handlePhoneChange(digitsOnly(event.target.value))} />
            </Form.Item>
            <Form.Item
              name="postalCode"
              label="Kode Pos"
              normalize={digitsOnly}
              rules={[
                { required: true, message: "Kode pos wajib diisi" },
                { pattern: POSTAL_CODE_PATTERN, message: "Kode pos harus 5 digit" },
              ]}
            >
              <Input inputMode="numeric" maxLength={5} placeholder="12345" />
            </Form.Item>
          </div>

          <Form.Item name="address" label="Alamat" rules={[{ required: true, message: "Wajib diisi" }]}>
            <Input />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email (Opsional)"
            dependencies={["createAccount"]}
            rules={[
              { type: "email", message: "Format email tidak valid" },
              { required: Boolean(createAccount), message: "Email wajib diisi untuk membuat akun" },
            ]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            name="createAccount"
            valuePropName="checked"
            className="mb-0"
            extra={createAccount ? "Email wajib diisi. Link aktivasi dikirim ke email tengkulak, ia membuat password sendiri." : undefined}
          >
            <Checkbox>Buatkan akun login untuk tengkulak ini</Checkbox>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
