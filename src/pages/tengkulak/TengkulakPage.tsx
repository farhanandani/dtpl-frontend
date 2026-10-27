import { EditOutlined, EyeOutlined, PlusOutlined, SearchOutlined, SyncOutlined } from "@ant-design/icons";
import { Alert, Button, Checkbox, Descriptions, Form, Input, Modal, Select, Table, Tag, Tooltip } from "antd";
import type { TableColumnsType } from "antd";
import { useForm } from "./useForm";
import { PHONE_PATTERN, POSTAL_CODE_PATTERN, type Tengkulak } from "../../service/tengkulak/model";
import { useRole } from "../../hooks/useRole";
import { useIsMobile } from "../../hooks/useIsMobile";
import { PageHeader } from "../../components/PageHeader";
import { guideFirst } from "../../lib/guide";
import { ReadOnlyBadge } from "../../components/ReadOnlyBadge";
import { TENGKULAK_REFRESH_MS } from "../../react-query/useTengkulak";

const digitsOnly = (value?: string) => (value ?? "").replace(/\D/g, "");

const splitAreas = (value?: string | null) =>
  (value ?? "")
    .split(",")
    .map((area) => area.trim())
    .filter(Boolean);

// Status tengkulak mengikuti status akun login-nya.
function AccountStatusTag({ status }: { status: Tengkulak["accountStatus"] }) {
  if (status === "aktif") return <Tag color="green">Aktif</Tag>;
  if (status === "menunggu_aktivasi") return <Tag color="orange">Menunggu aktivasi</Tag>;
  if (status === "nonaktif") return <Tag>Nonaktif</Tag>;
  return (
    <Tooltip title="Tengkulak ini tidak punya akun login">
      <Tag variant="filled">Tanpa akun</Tag>
    </Tooltip>
  );
}

function AreaTags({ value }: { value?: string | null }) {
  const areas = splitAreas(value);
  if (areas.length === 0) return <span className="text-gray-400">-</span>;
  return (
    <div className="flex flex-wrap gap-1">
      {areas.map((area) => (
        <Tag key={area} color="geekblue" className="m-0">
          {area}
        </Tag>
      ))}
    </div>
  );
}

export function TengkulakPage() {
  const {
    page,
    setPage,
    search,
    handleSearchChange,
    area,
    handleAreaChange,
    areaOptions,
    tengkulakQuery,
    form,
    modalOpen,
    editingTengkulak,
    openCreateModal,
    openEditModal,
    closeModal,
    detail,
    openDetail,
    closeDetail,
    duplicate,
    handlePhoneChange,
    handleLink,
    isLinking,
    handleSubmit,
    isSaving,
  } = useForm();
  const { isAdmin, isAkuntan, isKepala, myKitchen } = useRole();
  const isMobile = useIsMobile();
  const createAccount = Form.useWatch("createAccount", form);
  const duplicateInMyKitchen = duplicate?.kitchens.some((kitchen) => kitchen.id === myKitchen?.id) ?? false;
  const lastUpdated = tengkulakQuery.dataUpdatedAt
    ? new Date(tengkulakQuery.dataUpdatedAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
    : null;

  const columns: TableColumnsType<Tengkulak> = [
    {
      title: "Nama",
      render: (_, tengkulak, index) => (
        <div {...guideFirst(index, "tengkulak-row")}>
          <div className="font-medium">{tengkulak.name}</div>
          {tengkulak.businessType && <div className="text-xs text-gray-500">{tengkulak.businessType}</div>}
        </div>
      ),
    },
    {
      title: "Kontak",
      render: (_, tengkulak) => (
        <div>
          <div>{tengkulak.phone || "-"}</div>
          {tengkulak.email && <div className="text-xs text-gray-500">{tengkulak.email}</div>}
        </div>
      ),
    },
    {
      title: "Area Operasional",
      dataIndex: "operationalArea",
      render: (value: Tengkulak["operationalArea"], _, index) => (
        <div {...guideFirst(index, "tengkulak-area")}>
          <AreaTags value={value} />
        </div>
      ),
    },
    {
      title: "Status",
      dataIndex: "accountStatus",
      render: (status: Tengkulak["accountStatus"], _, index) => (
        <span {...guideFirst(index, "tengkulak-status")}>
          <AccountStatusTag status={status} />
        </span>
      ),
    },
    // Superadmin melihat semua dapur yang dilayani; dapur hanya melihat dapurnya sendiri jadi kolom ini tidak perlu.
    ...(isAdmin
      ? [
          {
            title: "Dapur",
            render: (_: unknown, tengkulak: Tengkulak) =>
              tengkulak.kitchens.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {tengkulak.kitchens.map((kitchen) => (
                    <Tag key={kitchen.id} className="m-0">
                      {kitchen.name}
                    </Tag>
                  ))}
                </div>
              ) : (
                <Tag color="orange">Belum terhubung</Tag>
              ),
          },
        ]
      : []),
    {
      title: "Aksi",
      fixed: "right",
      width: isAkuntan ? 90 : 70,
      render: (_, tengkulak, index) => (
        <div className="flex gap-1">
          <Tooltip title="Detail">
            <Button size="small" icon={<EyeOutlined />} onClick={() => openDetail(tengkulak)} {...guideFirst(index, "tengkulak-detail")} />
          </Tooltip>
          {isAkuntan && (
            <Tooltip title="Ubah data">
              <Button size="small" icon={<EditOutlined />} onClick={() => openEditModal(tengkulak)} />
            </Tooltip>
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
          isAdmin ? (
            "Seluruh tengkulak di PanenHub beserta dapur yang dilayaninya."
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
          { target: "tengkulak-filter", title: "Cari & saring", description: "Cari lewat nama tengkulak, atau saring berdasarkan area operasionalnya." },
          {
            target: "tengkulak-row",
            title: "Daftar tengkulak",
            description: isAdmin
              ? "Semua tengkulak yang terdaftar. Kolom Dapur menunjukkan dapur mana saja yang dilayaninya."
              : "Tengkulak di sini dapat menerima pesanan dari dapur Anda.",
          },
          { target: "tengkulak-area", title: "Area operasional", description: "Wilayah yang dilayani tengkulak." },
          {
            target: "tengkulak-status",
            title: "Status",
            description: "Mengikuti akun login tengkulak: Aktif, Menunggu aktivasi, Nonaktif, atau Tanpa akun bila tengkulak tidak punya login.",
          },
          {
            target: "tengkulak-detail",
            title: "Detail",
            description: isAkuntan ? "Lihat kontak, alamat, dan dapur yang terhubung. Ikon pensil untuk mengubah datanya." : "Lihat kontak, alamat, dan dapur yang terhubung.",
          },
          { target: "tengkulak-live", title: "Diperbarui otomatis", description: "Daftar dimuat ulang sendiri setiap 15 detik, jadi perubahan data tengkulak langsung terlihat." },
        ]}
        actions={
          <>
            {isKepala && <ReadOnlyBadge />}
            {isAkuntan && <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal} data-guide="tengkulak-add" />}
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <div className="flex flex-wrap gap-2.5" data-guide="tengkulak-filter">
          <Input
            className="max-w-xs"
            allowClear
            prefix={<SearchOutlined className="text-gray-400" />}
            placeholder="Cari nama tengkulak"
            value={search}
            onChange={(event) => handleSearchChange(event.target.value)}
          />
          <Select
            className="w-52"
            allowClear
            showSearch
            placeholder="Semua area"
            options={areaOptions}
            value={area}
            onChange={handleAreaChange}
            notFoundContent="Belum ada area"
          />
        </div>
        <Tooltip title={`Dimuat ulang otomatis setiap ${TENGKULAK_REFRESH_MS / 1000} detik`}>
          <span className="ml-auto flex items-center gap-1.5 text-xs text-gray-500" data-guide="tengkulak-live">
            <SyncOutlined spin={tengkulakQuery.isFetching} />
            {lastUpdated ? `Diperbarui ${lastUpdated}` : "Memuat..."}
          </span>
        </Tooltip>
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={tengkulakQuery.data?.items}
        loading={tengkulakQuery.isLoading}
        scroll={{ x: "max-content" }}
        locale={{ emptyText: search || area ? "Tidak ada tengkulak yang cocok dengan pencarian" : undefined }}
        pagination={{
          current: page,
          pageSize: 10,
          total: tengkulakQuery.data?.meta.total,
          onChange: setPage,
        }}
      />

      <Modal title="Detail Tengkulak" open={Boolean(detail)} onCancel={closeDetail} footer={null}>
        {detail && (
          <Descriptions column={1} size="small" className="mt-2">
            <Descriptions.Item label="Nama">{detail.name}</Descriptions.Item>
            <Descriptions.Item label="Jenis usaha">{detail.businessType || "-"}</Descriptions.Item>
            <Descriptions.Item label="Nomor HP">{detail.phone || "-"}</Descriptions.Item>
            <Descriptions.Item label="Email">{detail.email || "-"}</Descriptions.Item>
            <Descriptions.Item label="Alamat">
              {detail.address || "-"}, {detail.postalCode || "-"}
            </Descriptions.Item>
            <Descriptions.Item label="Area operasional">
              <AreaTags value={detail.operationalArea} />
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              <AccountStatusTag status={detail.accountStatus} />
            </Descriptions.Item>
            <Descriptions.Item label={isAdmin ? "Dapur yang dilayani" : "Terhubung ke dapur"}>
              {detail.kitchens.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {detail.kitchens.map((kitchen) => (
                    <Tag key={kitchen.id} className="m-0">
                      {kitchen.name}
                    </Tag>
                  ))}
                </div>
              ) : (
                "-"
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Produk di katalog">{detail.catalogProductCount} produk</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>

      <Modal
        title={editingTengkulak ? "Ubah Data Tengkulak" : "Tambah Tengkulak"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => form.submit()}
        okText="Simpan"
        confirmLoading={isSaving}
        width={640}
      >
        {duplicate &&
          (duplicateInMyKitchen || editingTengkulak ? (
            <Alert
              className="mb-3"
              type="warning"
              showIcon
              title={
                <span>
                  Nomor HP ini sudah dipakai <b>{duplicate.name}</b>
                  {duplicateInMyKitchen ? " di dapur ini" : ""}.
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

        {editingTengkulak?.hasAccount && (
          <Alert className="mb-3" type="info" showIcon title="Tengkulak ini punya akun login. Nama dan email akunnya ikut berubah." />
        )}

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
                    duplicate
                      ? Promise.reject(new Error(editingTengkulak ? "Nomor HP sudah dipakai tengkulak lain" : "Nomor HP sudah terdaftar. Gunakan tombol Hubungkan di atas."))
                      : Promise.resolve(),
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
            name="operationalArea"
            label="Area Operasional (Opsional)"
            extra="Wilayah yang dilayani, pisahkan dengan koma. Mis. Bogor, Depok, Cibinong"
            rules={[{ max: 255, message: "Maksimal 255 karakter" }]}
          >
            <Input placeholder="Bogor, Depok" />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email (Opsional)"
            dependencies={["createAccount"]}
            rules={[
              { type: "email", message: "Format email tidak valid" },
              { required: Boolean(createAccount) || Boolean(editingTengkulak?.hasAccount), message: "Email wajib diisi untuk akun login" },
            ]}
          >
            <Input />
          </Form.Item>

          {/* Akun login hanya bisa dibuat saat menambah tengkulak. */}
          {!editingTengkulak && (
            <Form.Item
              name="createAccount"
              valuePropName="checked"
              className="mb-0"
              extra={createAccount ? "Email wajib diisi. Link aktivasi dikirim ke email tengkulak, ia membuat password sendiri." : undefined}
            >
              <Checkbox>Buatkan akun login untuk tengkulak ini</Checkbox>
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
}
