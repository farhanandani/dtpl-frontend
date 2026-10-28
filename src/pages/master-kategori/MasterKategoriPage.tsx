import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Form, Input, Modal, Popconfirm, Tooltip } from "antd";
import type { TableColumnsType } from "antd";
import { useForm } from "./useForm";
import type { MasterKategori } from "../../service/master-kategori/model";
import { useAuthStore } from "../../store/useAuthStore";
import { PageHeader } from "../../components/PageHeader";
import { guideFirst } from "../../lib/guide";
import { EmojiPickerInput } from "../../components/EmojiPickerInput";
import { ResponsiveTable } from "../../components/ResponsiveTable";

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
            render: (_: unknown, masterKategori: MasterKategori, index: number) => (
              <div className="flex gap-1" {...guideFirst(index, "master-actions")}>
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
      <PageHeader
        title="Kategori"
        subtitle="Kategori untuk mengelompokkan produk di katalog."
        guide={[
          ...(isAdmin
            ? [
                {
                  target: "master-add",
                  title: "Tambah kategori",
                  description: "Kategori dipilih tengkulak saat menambah produk dan dipakai dapur untuk menyaring katalog.",
                },
              ]
            : []),
          ...(isAdmin
            ? [
                {
                  target: "master-actions",
                  title: "Ubah atau hapus",
                  description: "Kategori yang sudah dipakai produk tidak bisa dihapus.",
                },
              ]
            : []),
        ]}
        actions={
          isAdmin && (
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal} data-guide="master-add">
              Tambah Kategori
            </Button>
          )
        }
      />

      <ResponsiveTable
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
