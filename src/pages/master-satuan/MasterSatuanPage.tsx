import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Form, Input, Modal, Popconfirm, Table, Tooltip } from "antd";
import type { TableColumnsType } from "antd";
import { useForm } from "./useForm";
import type { MasterSatuan } from "../../service/master-satuan/model";
import { useAuthStore } from "../../store/useAuthStore";

export function MasterSatuanPage() {
  const {
    page,
    setPage,
    masterSatuanQuery,
    form,
    modalOpen,
    editingMasterSatuan,
    openCreateModal,
    openEditModal,
    closeModal,
    handleSubmit,
    deleteMasterSatuan,
    isSaving,
  } = useForm();
  const roles = useAuthStore((state) => state.user?.roles ?? []);
  const isAdmin = roles.some((role) => role.name === "admin");

  const columns: TableColumnsType<MasterSatuan> = [
    { title: "Nama", dataIndex: "name" },
    { title: "Simbol", dataIndex: "symbol" },
    { title: "Deskripsi", dataIndex: "description", render: (description: string | null) => description ?? "-" },
    ...(isAdmin
      ? [
          {
            title: "Aksi",
            fixed: "right" as const,
            width: 90,
            render: (_: unknown, masterSatuan: MasterSatuan) => (
              <div className="flex gap-1">
                <Tooltip title="Edit">
                  <Button size="small" icon={<EditOutlined />} onClick={() => openEditModal(masterSatuan)} />
                </Tooltip>
                <Popconfirm title="Hapus satuan ini?" onConfirm={() => deleteMasterSatuan.mutate(masterSatuan.id)}>
                  <Tooltip title="Hapus">
                    <Button size="small" danger icon={<DeleteOutlined />} loading={deleteMasterSatuan.isPending} />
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
        <h1 className="text-2xl font-semibold">Satuan</h1>
        {isAdmin && <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal} />}
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={masterSatuanQuery.data?.items}
        loading={masterSatuanQuery.isLoading}
        scroll={{ x: "max-content" }}
        pagination={{
          current: page,
          pageSize: 10,
          total: masterSatuanQuery.data?.meta.total,
          onChange: setPage,
        }}
      />

      <Modal
        title={editingMasterSatuan ? "Edit Satuan" : "Tambah Satuan"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => form.submit()}
        confirmLoading={isSaving}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="Nama Satuan" rules={[{ required: true }]}>
            <Input placeholder="Kilogram" />
          </Form.Item>

          <Form.Item name="symbol" label="Simbol" rules={[{ required: true }]}>
            <Input placeholder="kg" />
          </Form.Item>

          <Form.Item name="description" label="Deskripsi">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
