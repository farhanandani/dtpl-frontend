import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Form, Input, Modal, Popconfirm, Select, Table, Tooltip } from "antd";
import type { TableColumnsType } from "antd";
import { useForm } from "./useForm";
import type { MasterSubKategori } from "../../service/master-sub-kategori/model";
import { useAuthStore } from "../../store/useAuthStore";
import { EmojiPickerInput } from "../../components/EmojiPickerInput";

export function MasterSubKategoriPage() {
  const {
    page,
    setPage,
    filterKategoriId,
    handleFilterKategoriChange,
    masterSubKategoriQuery,
    kategoriOptions,
    form,
    modalOpen,
    editingMasterSubKategori,
    openCreateModal,
    openEditModal,
    closeModal,
    handleSubmit,
    deleteMasterSubKategori,
    isSaving,
  } = useForm();
  const roles = useAuthStore((state) => state.user?.roles ?? []);
  const isAdmin = roles.some((role) => role.name === "admin");

  const columns: TableColumnsType<MasterSubKategori> = [
    { title: "Nama", dataIndex: "name" },
    { title: "Kategori", dataIndex: "masterKategoriName" },
    { title: "Icon", dataIndex: "icon" },
    { title: "Deskripsi", dataIndex: "description", render: (description: string | null) => description ?? "-" },
    ...(isAdmin
      ? [
          {
            title: "Aksi",
            fixed: "right" as const,
            width: 90,
            render: (_: unknown, masterSubKategori: MasterSubKategori) => (
              <div className="flex gap-1">
                <Tooltip title="Edit">
                  <Button size="small" icon={<EditOutlined />} onClick={() => openEditModal(masterSubKategori)} />
                </Tooltip>
                <Popconfirm title="Hapus sub kategori ini?" onConfirm={() => deleteMasterSubKategori.mutate(masterSubKategori.id)}>
                  <Tooltip title="Hapus">
                    <Button size="small" danger icon={<DeleteOutlined />} loading={deleteMasterSubKategori.isPending} />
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
        <h1 className="text-2xl font-semibold">Sub Kategori</h1>
        {isAdmin && <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal} />}
      </div>

      <Select
        className="mb-4 w-full max-w-xs"
        allowClear
        placeholder="Filter berdasarkan kategori"
        options={kategoriOptions}
        value={filterKategoriId}
        onChange={handleFilterKategoriChange}
      />

      <Table
        rowKey="id"
        columns={columns}
        dataSource={masterSubKategoriQuery.data?.items}
        loading={masterSubKategoriQuery.isLoading}
        scroll={{ x: "max-content" }}
        pagination={{
          current: page,
          pageSize: 10,
          total: masterSubKategoriQuery.data?.meta.total,
          onChange: setPage,
        }}
      />

      <Modal
        title={editingMasterSubKategori ? "Edit Sub Kategori" : "Tambah Sub Kategori"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => form.submit()}
        confirmLoading={isSaving}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="Nama Sub Kategori" rules={[{ required: true }]}>
            <Input placeholder="Minuman Dingin" />
          </Form.Item>

          <Form.Item name="masterKategoriId" label="Kategori" rules={[{ required: true }]}>
            <Select options={kategoriOptions} placeholder="Pilih kategori induk" />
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
