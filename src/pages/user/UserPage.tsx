import { DeleteOutlined, EditOutlined, UserAddOutlined } from "@ant-design/icons";
import { Button, Form, Input, Modal, Popconfirm, Select, Table, Tooltip } from "antd";
import type { TableColumnsType } from "antd";
import { useForm } from "./useForm";
import type { User } from "../../service/user/model";

export function UserPage() {
  const { page, setPage, usersQuery, form, modalOpen, editingUser, openCreateModal, openEditModal, closeModal, handleSubmit, deleteUser, isSaving } =
    useForm();

  const columns: TableColumnsType<User> = [
    { title: "Nama", dataIndex: "name" },
    { title: "Email", dataIndex: "email" },
    {
      title: "Role",
      dataIndex: "roles",
      render: (roles: User["roles"]) => (roles.length > 0 ? roles.map((role) => role.name).join(", ") : "-"),
    },
    {
      title: "Aksi",
      fixed: "right",
      width: 90,
      render: (_, user) => (
        <div className="flex gap-1">
          <Tooltip title="Edit">
            <Button size="small" icon={<EditOutlined />} onClick={() => openEditModal(user)} />
          </Tooltip>
          <Popconfirm title="Hapus user ini?" onConfirm={() => deleteUser.mutate(user.id)}>
            <Tooltip title="Hapus">
              <Button size="small" danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">User Management</h1>
        <Button type="primary" icon={<UserAddOutlined />} onClick={openCreateModal} />
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={usersQuery.data?.items}
        loading={usersQuery.isLoading}
        scroll={{ x: "max-content" }}
        pagination={{
          current: page,
          pageSize: 10,
          total: usersQuery.data?.meta.total,
          onChange: setPage,
        }}
      />

      <Modal
        title={editingUser ? "Edit User" : "Tambah User"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => form.submit()}
        confirmLoading={isSaving}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="Nama" rules={[{ required: true }]}>
            <Input />
          </Form.Item>

          <Form.Item name="email" label="Email" rules={[{ required: true, type: "email" }]}>
            <Input />
          </Form.Item>

          <Form.Item
            name="password"
            label="Password"
            rules={[{ required: !editingUser, min: 6 }]}
            extra={editingUser ? "Kosongkan kalau tidak ingin mengubah password" : undefined}
          >
            <Input.Password />
          </Form.Item>

          {editingUser && (
            <Form.Item name="roles" label="Role" rules={[{ required: true }]}>
              <Select
                mode="multiple"
                options={[
                  { value: "admin", label: "Admin" },
                  { value: "tengkulak", label: "Tengkulak" },
                  { value: "akuntan_dapur", label: "Akuntan Dapur" },
                  { value: "kepala_dapur", label: "Kepala Dapur" },
                ]}
              />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
}
