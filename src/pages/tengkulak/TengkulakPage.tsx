import { EyeOutlined, PlusOutlined } from "@ant-design/icons";
import { Alert, Button, Checkbox, Descriptions, Form, Input, Modal, Table, Tag, Tooltip } from "antd";
import type { TableColumnsType } from "antd";
import { useForm } from "./useForm";
import { PHONE_PATTERN, POSTAL_CODE_PATTERN, type Tengkulak } from "../../service/tengkulak/model";
import { useRole } from "../../hooks/useRole";
import { useIsMobile } from "../../hooks/useIsMobile";
import { PageHeader } from "../../components/PageHeader";
import { guideFirst } from "../../lib/guide";
import { ReadOnlyBadge } from "../../components/ReadOnlyBadge";

const digitsOnly = (value?: string) => (value ?? "").replace(/\D/g, "");

export function TengkulakPage() {
  const {
    page,
    setPage,
    tengkulakQuery,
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
    { title: "Jenis Usaha", dataIndex: "businessType" },
    { title: "Nomor HP", dataIndex: "phone", render: (phone: string) => phone || "-" },
    { title: "Alamat", dataIndex: "address" },
    { title: "Kode Pos", dataIndex: "postalCode", render: (postalCode: string) => postalCode || "-" },
    { title: "Email", dataIndex: "email", render: (email?: string | null) => email || "-" },
    {
      title: "Aksi",
      fixed: "right",
      width: 70,
      render: (_, tengkulak, index) => (
        <Tooltip title="Detail">
          <Button size="small" icon={<EyeOutlined />} onClick={() => setDetail(tengkulak)} {...guideFirst(index, "tengkulak-detail")} />
        </Tooltip>
      ),
    },
  ];

  const twoColumns = isMobile ? "grid grid-cols-1" : "grid grid-cols-2 gap-x-3.5";

  return (
    <div>
      <PageHeader
        title="Tengkulak"
        subtitle={
          <span>
            Tengkulak yang memasok <b>{myKitchen?.name}</b>.
          </span>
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

      <Table
        rowKey="id"
        columns={columns}
        dataSource={tengkulakQuery.data?.items}
        loading={tengkulakQuery.isLoading}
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
