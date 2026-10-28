import { DeleteOutlined, EditOutlined, EnvironmentOutlined, PlusOutlined } from "@ant-design/icons";
import { Alert, Button, Form, Input, Modal, Popconfirm, Radio, Select, Tag, Tooltip } from "antd";
import type { TableColumnsType } from "antd";
import { useForm } from "./useForm";
import type { Kitchen, KitchenMember } from "../../service/kitchen/model";
import { PageHeader } from "../../components/PageHeader";
import { guideFirst } from "../../lib/guide";
import { ResponsiveTable } from "../../components/ResponsiveTable";

// Palet warna lembut untuk avatar inisial, dipilih berdasarkan id supaya konsisten antar render.
const AVATAR_PALETTE = [
  { bg: "#eff6ff", border: "#dbeafe", text: "#2563eb" },
  { bg: "#eef2ff", border: "#e0e7ff", text: "#4f46e5" },
  { bg: "#fffbeb", border: "#fef3c7", text: "#d97706" },
  { bg: "#ecfdf5", border: "#d1fae5", text: "#059669" },
];

function paletteFor(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}

// Inisial nama dapur: huruf pertama tiap kata, maks 3 huruf (mis. "Dapur Sentral Fatmawati" -> "DSF").
function kitchenInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  return words
    .map((word) => word[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

// Inisial nama orang: 1 kata -> huruf pertama saja, >1 kata -> huruf pertama dari 2 kata pertama.
function personInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0][0]?.toUpperCase() ?? "?";
  return (words[0][0] + words[1][0]).toUpperCase();
}

function PersonList({ people }: { people: KitchenMember[] }) {
  if (people.length === 0) return <Tag>Belum ada</Tag>;
  return (
    <div className="flex flex-col gap-2">
      {people.map((person) => (
        <div key={person.id} className="flex items-center gap-2.5">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[11px] font-semibold text-slate-600">
            {personInitials(person.name)}
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-800">
              {person.name} {person.status === "menunggu_aktivasi" && <Tag color="orange">menunggu aktivasi</Tag>}
              {person.status === "nonaktif" && <Tag>nonaktif</Tag>}
            </div>
            <div className="text-[11px] text-gray-400">{person.email}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

const kepalaOf = (kitchen: Kitchen): KitchenMember[] =>
  kitchen.kepalaDapurName
    ? [{ id: kitchen.kepalaDapurId ?? kitchen.id, name: kitchen.kepalaDapurName, email: kitchen.kepalaDapurEmail ?? "", status: kitchen.kepalaDapurStatus }]
    : [];

// Halaman ini khusus Superadmin (dibatasi di router).
export function KitchenPage() {
  const {
    page,
    setPage,
    kitchensQuery,
    kepalaDapurOptions,
    form,
    modalOpen,
    editingKitchen,
    openCreateModal,
    openEditModal,
    closeModal,
    handleSubmit,
    deleteKitchen,
    isSaving,
  } = useForm();
  const kepalaMode = Form.useWatch("kepalaMode", form);

  const columns: TableColumnsType<Kitchen> = [
    {
      title: "Nama Dapur",
      dataIndex: "name",
      render: (name: string, kitchen) => {
        const palette = paletteFor(kitchen.id);
        return (
          <div className="flex items-center gap-3">
            <div
              className="flex size-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
              style={{ backgroundColor: palette.bg, border: `1px solid ${palette.border}`, color: palette.text }}
            >
              {kitchenInitials(name)}
            </div>
            <span className="font-bold text-slate-900">{name}</span>
          </div>
        );
      },
    },
    {
      title: "Alamat Lokasi",
      dataIndex: "address",
      render: (address: string) => (
        <div className="flex items-start gap-1.5 text-xs text-slate-600">
          <EnvironmentOutlined className="mt-0.5 shrink-0 text-slate-400" />
          <span>{address}</span>
        </div>
      ),
    },
    {
      title: "Kepala Dapur",
      render: (_, kitchen, index) => (
        <div {...guideFirst(index, "kitchen-head")}>
          <PersonList people={kepalaOf(kitchen)} />
        </div>
      ),
    },
    { title: "Akuntan Dapur", render: (_, kitchen) => <PersonList people={kitchen.akuntanDapur} /> },
    { title: "Tengkulak", dataIndex: "tengkulakCount" },
    {
      title: "Aksi",
      fixed: "right",
      width: 90,
      render: (_, kitchen, index) => (
        <div className="flex gap-1" {...guideFirst(index, "kitchen-actions")}>
          <Tooltip title="Edit">
            <Button
              size="small"
              icon={<EditOutlined />}
              style={{ borderColor: "#bfdbfe" }}
              onClick={() => openEditModal(kitchen)}
            />
          </Tooltip>
          {/* Backend menolak hapus kalau dapur masih punya pengguna. */}
          <Popconfirm title="Hapus dapur ini?" onConfirm={() => deleteKitchen.mutate(kitchen.id)}>
            <Tooltip title="Hapus">
              <Button size="small" danger icon={<DeleteOutlined />} loading={deleteKitchen.isPending} />
            </Tooltip>
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Dapur"
        subtitle="Daftar dapur yang terdaftar di PanenHub."
        guide={[
          {
            target: "kitchen-add",
            title: "Tambah dapur",
            description: "Isi nama, alamat, dan Kepala Dapur. Kepala Dapur bisa dipilih dari akun yang ada atau dibuat baru.",
          },
          {
            target: "kitchen-head",
            title: "Kepala Dapur",
            description: "Setiap dapur punya satu Kepala Dapur. Kepala Dapur tidak dapat diganti lewat edit dapur dan tidak dapat dipindah ke dapur lain.",
          },
          { target: "kitchen-actions", title: "Ubah atau hapus", description: "Dapur yang masih punya pengguna tidak bisa dihapus." },
        ]}
        actions={
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal} data-guide="kitchen-add">
            Tambah Dapur
          </Button>
        }
      />

      <ResponsiveTable
        rowKey="id"
        columns={columns}
        dataSource={kitchensQuery.data?.items}
        loading={kitchensQuery.isLoading}
        scroll={{ x: "max-content" }}
        pagination={{
          current: page,
          pageSize: 10,
          total: kitchensQuery.data?.meta.total,
          onChange: setPage,
        }}
      />

      <Modal
        title={editingKitchen ? "Edit Dapur" : "Tambah Dapur Baru"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => form.submit()}
        okText={editingKitchen ? "Simpan" : "Tambah"}
        confirmLoading={isSaving}
        width={512}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="Nama Dapur" rules={[{ required: true, message: "Nama dapur wajib diisi" }]}>
            <Input placeholder="Nama Dapur" />
          </Form.Item>

          <Form.Item name="address" label="Alamat" rules={[{ required: true, message: "Alamat wajib diisi" }]}>
            <Input.TextArea rows={2} placeholder="Alamat lengkap dapur" />
          </Form.Item>

          {editingKitchen ? (
            <Alert
              className="mb-3"
              type="info"
              showIcon
              title={
                <span>
                  Kepala Dapur: <b>{editingKitchen.kepalaDapurName ?? "-"}</b> ({editingKitchen.kepalaDapurEmail ?? "-"})
                  {editingKitchen.kepalaDapurStatus === "menunggu_aktivasi" && " · menunggu aktivasi"}. Kepala Dapur tidak dapat dipindah ke
                  dapur lain.
                </span>
              }
            />
          ) : (
            <>
              <div className="mb-2 font-semibold">
                Kepala Dapur <span className="font-normal text-gray-500">(1 dapur = 1 Kepala Dapur)</span>
              </div>
              <Form.Item name="kepalaMode">
                <Radio.Group
                  options={[
                    { value: "new", label: "Buat akun baru" },
                    {
                      value: "pick",
                      label: kepalaDapurOptions.length
                        ? "Pilih akun yang sudah ada"
                        : "Pilih akun yang sudah ada (belum ada Kepala Dapur tanpa dapur)",
                      disabled: kepalaDapurOptions.length === 0,
                    },
                  ]}
                />
              </Form.Item>

              {kepalaMode === "pick" ? (
                <Form.Item
                  name="kepalaDapurId"
                  label="Akun Kepala Dapur"
                  rules={[{ required: true, message: "Pilih Kepala Dapur" }]}
                  extra="Hanya Kepala Dapur yang belum ditugaskan ke dapur mana pun."
                >
                  <Select options={kepalaDapurOptions} placeholder="Pilih user dengan role kepala_dapur" />
                </Form.Item>
              ) : (
                <>
                  <Form.Item name="kepalaName" label="Nama Kepala Dapur" rules={[{ required: true, message: "Nama Kepala Dapur wajib diisi" }]}>
                    <Input />
                  </Form.Item>
                  <Form.Item
                    name="kepalaEmail"
                    label="Email Kepala Dapur"
                    extra="Link aktivasi akun dikirim otomatis ke email ini."
                    rules={[
                      { required: true, message: "Email wajib diisi" },
                      { type: "email", message: "Format email tidak valid" },
                    ]}
                  >
                    <Input />
                  </Form.Item>
                </>
              )}
            </>
          )}

          <Alert
            type="info"
            showIcon
            title={
              <span>
                Akuntan Dapur dan Tengkulak ditugaskan ke dapur ini lewat <b>User Management</b>.
              </span>
            }
          />
        </Form>
      </Modal>
    </div>
  );
}
