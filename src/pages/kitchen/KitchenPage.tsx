import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { Alert, Button, Form, Input, Modal, Popconfirm, Radio, Select, Table, Tag, Tooltip } from "antd";
import type { TableColumnsType } from "antd";
import { useForm } from "./useForm";
import type { Kitchen, KitchenMember } from "../../service/kitchen/model";
import { PageHeader } from "../../components/PageHeader";

function PersonList({ people }: { people: KitchenMember[] }) {
  if (people.length === 0) return <Tag>Belum ada</Tag>;
  return (
    <div className="flex flex-col gap-1.5">
      {people.map((person) => (
        <div key={person.id}>
          {person.name} {person.status === "menunggu_aktivasi" && <Tag color="orange">menunggu aktivasi</Tag>}
          <div className="text-xs text-gray-500">{person.email}</div>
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
    { title: "Nama", dataIndex: "name" },
    { title: "Alamat", dataIndex: "address" },
    { title: "Kepala Dapur", render: (_, kitchen) => <PersonList people={kepalaOf(kitchen)} /> },
    { title: "Akuntan Dapur", render: (_, kitchen) => <PersonList people={kitchen.akuntanDapur} /> },
    { title: "Tengkulak", dataIndex: "tengkulakCount" },
    {
      title: "Aksi",
      fixed: "right",
      width: 90,
      render: (_, kitchen) => (
        <div className="flex gap-1">
          <Tooltip title="Edit">
            <Button size="small" icon={<EditOutlined />} onClick={() => openEditModal(kitchen)} />
          </Tooltip>
          {/* Backend menolak hapus kalau dapur masih punya pengguna. */}
          <Popconfirm title="Hapus dapur?" description={`Dapur ${kitchen.name} akan dihapus.`} onConfirm={() => deleteKitchen.mutate(kitchen.id)}>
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
        subtitle="Satu dapur memiliki satu Kepala Dapur, serta banyak Akuntan Dapur dan Tengkulak."
        actions={<Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal} />}
      />

      <Table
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
        title={editingKitchen ? "Edit Dapur" : "Tambah Dapur"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => form.submit()}
        okText={editingKitchen ? "Simpan" : "Tambah"}
        confirmLoading={isSaving}
        width={640}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="Nama Dapur" rules={[{ required: true, message: "Nama dapur wajib diisi" }]}>
            <Input />
          </Form.Item>

          <Form.Item name="address" label="Alamat" rules={[{ required: true, message: "Alamat wajib diisi" }]}>
            <Input />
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
