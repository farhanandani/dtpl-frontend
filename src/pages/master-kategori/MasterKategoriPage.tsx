import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Form, Input, Modal, Popconfirm, Table, Tooltip } from "antd";
import type { TableColumnsType } from "antd";
import { useForm } from "./useForm";
import type { MasterKategori } from "../../service/master-kategori/model";
import { useAuthStore } from "../../store/useAuthStore";
import { EmojiPickerInput } from "../../components/EmojiPickerInput";

export function MasterKategoriPage() {
  const {
    page,
    setPage,
    masterKategoriQuery,
    form,
    modalOpen,
    editingMasterKategori,
    openCreateModal,
    openEditModal,
    closeModal,
    handleSubmit,
    deleteMasterKategori,
    isSaving,
  } = useForm();
  const roles = useAuthStore((state) => state.user?.roles ?? []);
  const isAdmin = roles.some((role) => role.name === "admin");

  const columns: TableColumnsType<MasterKategori> = [
    { title: "Nama", dataIndex: "name" },
    { title: "Icon", dataIndex: "icon" },
    { title: "Deskripsi", dataIndex: "description", render: (description: string | null) => description ?? "-" },
    ...(isAdmin
      ? [
          {
            title: "Aksi",
            fixed: "right" as const,
            width: 90,
            render: (_: unknown, masterKategori: MasterKategori) => (
              <div className="flex gap-1">
                <Tooltip title="Edit">
                  <Button size="small" icon={<EditOutlined />} onClick={() => openEditModal(masterKategori)} />
                </Tooltip>
                <Popconfirm title="Hapus kategori ini?" onConfirm={() => deleteMasterKategori.mutate(masterKategori.id)}>
                  <Tooltip title="Hapus">
                    <Button size="small" danger icon={<DeleteOutlined />} loading={deleteMasterKategori.isPending} />
                  </Tooltip>
                </Popconfirm>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Kategori</h1>
        {isAdmin && (
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
            Tambah Kategori
          </Button>
        )}
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={masterKategoriQuery.data?.items}
        loading={masterKategoriQuery.isLoading}
        scroll={{ x: "max-content" }}
        pagination={{
          current: page,
          pageSize: 10,
          total: masterKategoriQuery.data?.meta.total,
          onChange: setPage,
        }}
      />

      <Modal
        title={editingMasterKategori ? "Edit Kategori" : "Tambah Kategori"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => form.submit()}
        confirmLoading={isSaving}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="Nama Kategori" rules={[{ required: true }]}>
            <Input placeholder="Makanan" />
          </Form.Item>

          <Form.Item name="icon" label="Icon" rules={[{ required: true }]}>
            <EmojiPickerInput />
          </Form.Item>

          <Form.Item name="description" label="Deskripsi">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
