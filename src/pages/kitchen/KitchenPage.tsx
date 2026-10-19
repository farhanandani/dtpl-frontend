import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Form, Input, Modal, Popconfirm, Select, Table, Tooltip } from "antd";
import type { TableColumnsType } from "antd";
import { useForm } from "./useForm";
import type { Kitchen } from "../../service/kitchen/model";
import { useAuthStore } from "../../store/useAuthStore";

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
  const roles = useAuthStore((state) => state.user?.roles ?? []);
  // Backend cuma izinkan admin buat create/update/delete dapur, role lain read-only.
  const isAdmin = roles.some((role) => role.name === "admin");

  const columns: TableColumnsType<Kitchen> = [
    { title: "Nama", dataIndex: "name" },
    { title: "Alamat", dataIndex: "address" },
    {
      title: "Kepala Dapur",
      render: (_, kitchen) => (
        <div>
          <div>{kitchen.kepalaDapurName}</div>
          <div className="text-xs text-gray-500">{kitchen.kepalaDapurEmail}</div>
        </div>
      ),
    },
    ...(isAdmin
      ? [
          {
            title: "Aksi",
            fixed: "right" as const,
            width: 90,
            render: (_: unknown, kitchen: Kitchen) => (
              <div className="flex gap-1">
                <Tooltip title="Edit">
                  <Button size="small" icon={<EditOutlined />} onClick={() => openEditModal(kitchen)} />
                </Tooltip>
                <Popconfirm title="Hapus dapur ini?" onConfirm={() => deleteKitchen.mutate(kitchen.id)}>
                  <Tooltip title="Hapus">
                    <Button size="small" danger icon={<DeleteOutlined />} loading={deleteKitchen.isPending} />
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
        <h1 className="text-2xl font-semibold">Dapur</h1>
        {isAdmin && <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal} />}
      </div>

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
        confirmLoading={isSaving}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="Nama Dapur" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <Form.Item name="address" label="Alamat" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <Form.Item
            name="kepalaDapurId"
            label="Kepala Dapur"
            rules={editingKitchen ? [] : [{ required: true }]}
            extra={editingKitchen ? `Kosongkan kalau tidak ingin ganti kepala dapur (sekarang: ${editingKitchen.kepalaDapurName})` : undefined}
          >
            <Select
              allowClear
              options={kepalaDapurOptions}
              placeholder="Pilih user dengan role kepala_dapur"
              notFoundContent="Tidak ada kepala dapur yang tersedia"
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
