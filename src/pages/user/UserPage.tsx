import { DeleteOutlined, EditOutlined, ExclamationCircleFilled, MailOutlined, PlusOutlined, SearchOutlined } from "@ant-design/icons";
import { Alert, App, Avatar, Button, Checkbox, Form, Input, Modal, Select, Table, Tag, Tooltip } from "antd";
import type { FormInstance, TableColumnsType } from "antd";
import type { ReactNode } from "react";
import { useForm, type UserFormValues } from "./useForm";
import type { User } from "../../service/user/model";
import type { Kitchen } from "../../service/kitchen/model";
import type { Role } from "../../store/useAuthStore";
import { useRole } from "../../hooks/useRole";
import { PageHeader } from "../../components/PageHeader";
import { guideFirst } from "../../lib/guide";
import { ReadOnlyBadge } from "../../components/ReadOnlyBadge";
import { PASSWORD_MESSAGE, PASSWORD_PATTERN, ROLE_COLOR, ROLE_LABEL } from "../../lib/labels";

// Warna avatar ditentukan deterministik dari id user supaya konsisten tiap render.
const AVATAR_COLORS = ["#2563eb", "#d97706", "#16a34a", "#db2777", "#7c3aed", "#0891b2", "#64748b", "#dc2626"];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0] ?? "";
  const second = parts.length > 1 ? parts[1][0] : (parts[0][1] ?? "");
  return (first + second).toUpperCase();
}

function getAvatarColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

// Header kolom tabel ditulis kapital kecil + letter-spacing sesuai desain.
function ColumnTitle({ children }: { children: ReactNode }) {
  return <span className="text-xs font-medium uppercase tracking-wide text-gray-400">{children}</span>;
}

interface KitchenFieldProps {
  form: FormInstance<UserFormValues>;
  kitchens: Kitchen[];
  editingUser: User | null;
}

// Isi field "Dapur" tergantung role akun yang dibuat dan siapa yang membuat.
function KitchenField({ form, kitchens, editingUser }: KitchenFieldProps) {
  const { isAdmin, myKitchen } = useRole();
  const role = Form.useWatch("role", form);

  if (!role) return <div className="mb-3 text-xs text-gray-500">Pilih role untuk menentukan dapur (opsional).</div>;

  if (role === "admin") {
    return <Alert className="mb-3" type="info" showIcon title="Superadmin tidak terikat ke dapur tertentu." />;
  }

  if (!isAdmin) {
    const name = editingUser ? editingUser.kitchens.map((kitchen) => kitchen.name).join(", ") || "-" : (myKitchen?.name ?? "-");
    return (
      <Form.Item
        label="Dapur"
        extra={editingUser ? "Perpindahan dapur hanya dapat dilakukan Superadmin." : "Akun otomatis ditugaskan ke dapur Anda."}
      >
        <Input value={name} disabled />
      </Form.Item>
    );
  }

  if (role === "tengkulak") {
    return (
      <Form.Item
        name="kitchenIds"
        label={
          <span>
            Dapur <span className="text-gray-500">(boleh lebih dari satu)</span>
          </span>
        }
        extra="Tengkulak dapat melayani beberapa dapur sekaligus."
        rules={[{ required: true, type: "array", min: 1, message: "Pilih minimal 1 dapur" }]}
      >
        <Checkbox.Group options={kitchens.map((kitchen) => ({ value: kitchen.id, label: kitchen.name }))} />
      </Form.Item>
    );
  }

  if (role === "kepala_dapur" && editingUser && editingUser.kitchens.length > 0) {
    return (
      <Form.Item label="Dapur" extra="Kepala Dapur tidak dapat dipindah ke dapur lain.">
        <Input value={editingUser.kitchens[0].name} disabled />
      </Form.Item>
    );
  }

  const options = kitchens.map((kitchen) => {
    // 1 dapur = 1 Kepala Dapur: dapur yang sudah punya kepala tidak bisa dipilih.
    const blocked = role === "kepala_dapur" && Boolean(kitchen.kepalaDapurName) && kitchen.kepalaDapurId !== editingUser?.id;
    return { value: kitchen.id, label: blocked ? `${kitchen.name} (sudah ada Kepala Dapur)` : kitchen.name, disabled: blocked };
  });

  // Kepala Dapur: opsional, boleh ditugaskan belakangan. Akuntan Dapur: wajib langsung saat dibuat.
  const isOptional = role === "kepala_dapur";

  return (
    <Form.Item
      name="kitchenId"
      label={
        <span>
          Dapur {isOptional && <span className="text-gray-500">(opsional)</span>}
        </span>
      }
      rules={isOptional ? [] : [{ required: true, message: "Dapur wajib dipilih" }]}
      extra={
        role === "kepala_dapur"
          ? "1 dapur hanya 1 Kepala Dapur. Setelah ditugaskan, Kepala Dapur tidak dapat dipindah."
          : "Akuntan Dapur dapat dipindah ke dapur mana pun. Satu dapur boleh memiliki banyak Akuntan Dapur."
      }
    >
      <Select allowClear={isOptional} options={options} placeholder="Belum ditugaskan ke dapur" />
    </Form.Item>
  );
}

export function UserPage() {
  const {
    page,
    setPage,
    search,
    handleSearchChange,
    roleFilter,
    handleRoleFilterChange,
    usersQuery,
    kitchens,
    canWrite,
    form,
    modalOpen,
    editingUser,
    openCreateModal,
    openEditModal,
    closeModal,
    handleSubmit,
    deleteUser,
    resendActivation,
    isSaving,
  } = useForm();
  const { user: me, isAdmin, isKepala, myKitchen } = useRole();
  const { modal } = App.useApp();

  const confirmDelete = (user: User) => {
    modal.confirm({
      title: "Hapus User",
      icon: <ExclamationCircleFilled />,
      content: `Akun ${user.name} (${user.roles.map((role) => ROLE_LABEL[role.name]).join(", ")}) akan dihapus. Tindakan ini tidak dapat dibatalkan.`,
      okText: "Hapus",
      okType: "danger",
      cancelText: "Batal",
      onOk: () => deleteUser.mutateAsync(user.id),
    });
  };

  const roleChoices: Role[] = isAdmin ? ["akuntan_dapur", "kepala_dapur", "tengkulak", "admin"] : ["akuntan_dapur", "kepala_dapur", "tengkulak"];
  const roleOptions = roleChoices.map((role) => ({ value: role, label: ROLE_LABEL[role] }));

  const subtitle = isAdmin ? (
    "Akun semua pengguna PanenHub."
  ) : (
    <span>
      Akun pengguna di <b>{myKitchen?.name}</b>.
    </span>
  );

  const guide = [
    ...(canWrite
      ? [
          {
            target: "user-add",
            title: "Tambah akun",
            description: isAdmin
              ? "Pemilik akun menerima link aktivasi lewat email dan membuat password sendiri. Dapur boleh dikosongkan lalu ditugaskan kemudian."
              : "Akun baru otomatis masuk dapur Anda. Pemilik akun menerima link aktivasi lewat email dan membuat password sendiri.",
          },
        ]
      : []),
    { target: "user-filter", title: "Cari akun", description: "Cari lewat nama atau email, atau saring per role." },
    {
      target: "user-status",
      title: "Status akun",
      description: "Menunggu aktivasi berarti pemilik akun belum membuka link aktivasinya." + (canWrite ? " Link bisa dikirim ulang lewat ikon amplop di kolom Aksi." : ""),
    },
    ...(canWrite
      ? [
          {
            target: "user-actions",
            title: "Kelola akun",
            description: isAdmin
              ? "Ubah data, penugasan dapur, atau hapus akun. Kepala Dapur tidak dapat dipindah dapur, Akuntan Dapur bisa."
              : "Ubah data akun di dapur Anda. Menghapus akun dan memindah dapur dilakukan Superadmin.",
          },
        ]
      : []),
  ];

  const columns: TableColumnsType<User> = [
    {
      title: <ColumnTitle>Nama</ColumnTitle>,
      dataIndex: "name",
      render: (name: string, user: User) => (
        <div className="flex items-center gap-2.5">
          <Avatar style={{ backgroundColor: getAvatarColor(user.id) }}>{getInitials(name)}</Avatar>
          <span className="font-medium">{name}</span>
        </div>
      ),
    },
    { title: <ColumnTitle>Email</ColumnTitle>, dataIndex: "email" },
    {
      title: <ColumnTitle>Role</ColumnTitle>,
      dataIndex: "roles",
      render: (roles: User["roles"]) =>
        roles.length > 0
          ? roles.map((role) => (
              <Tag key={role.id} color={ROLE_COLOR[role.name]}>
                {ROLE_LABEL[role.name]}
              </Tag>
            ))
          : "-",
    },
    {
      title: <ColumnTitle>Dapur</ColumnTitle>,
      render: (_, user) => {
        if (user.kitchens.length > 0) return user.kitchens.map((kitchen) => <Tag key={kitchen.id}>{kitchen.name}</Tag>);
        if (user.roles.some((role) => role.name === "admin")) return <Tag>Semua dapur</Tag>;
        return <Tag color="orange">Belum ditugaskan</Tag>;
      },
    },
    {
      title: <ColumnTitle>Status</ColumnTitle>,
      dataIndex: "status",
      render: (status: User["status"], _: User, index: number) => (
        <span {...guideFirst(index, "user-status")}>
          {status === "menunggu_aktivasi" ? <Tag color="orange">Menunggu aktivasi</Tag> : <Tag color="green">Aktif</Tag>}
        </span>
      ),
    },
    ...(canWrite
      ? [
          {
            title: <ColumnTitle>Aksi</ColumnTitle>,
            fixed: "right" as const,
            width: 120,
            render: (_: unknown, user: User, index: number) => (
              <div className="flex gap-1" {...guideFirst(index, "user-actions")}>
                {user.status === "menunggu_aktivasi" && (
                  <Tooltip title="Kirim ulang link aktivasi">
                    <Button
                      size="small"
                      icon={<MailOutlined />}
                      loading={resendActivation.isPending && resendActivation.variables === user.id}
                      onClick={() => resendActivation.mutate(user.id)}
                    />
                  </Tooltip>
                )}
                <Tooltip title="Edit">
                  <Button size="small" icon={<EditOutlined />} onClick={() => openEditModal(user)} />
                </Tooltip>
                {/* Hapus akun cuma Superadmin, dan tidak bisa hapus akun sendiri. */}
                {isAdmin && user.id !== me?.id && (
                  <Tooltip title="Hapus">
                    <Button size="small" danger icon={<DeleteOutlined />} onClick={() => confirmDelete(user)} />
                  </Tooltip>
                )}
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div>
      <PageHeader
        title="User Management"
        subtitle={subtitle}
        guide={guide}
        actions={
          <>
            {isKepala && <ReadOnlyBadge />}
            {canWrite && (
              <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal} data-guide="user-add">
                Tambah User
              </Button>
            )}
          </>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2.5" data-guide="user-filter">
        <Input
          className="max-w-xs"
          allowClear
          prefix={<SearchOutlined className="text-gray-400" />}
          placeholder="Cari nama atau email"
          value={search}
          onChange={(event) => handleSearchChange(event.target.value)}
        />
        <Select className="w-44" allowClear placeholder="Semua role" options={roleOptions} value={roleFilter} onChange={handleRoleFilterChange} />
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
          showTotal: (total, range) => `Menampilkan ${range[0]} sampai ${range[1]} dari ${total} user`,
        }}
      />

      <Modal
        title={editingUser ? "Edit User" : "Tambah User"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => form.submit()}
        okText={editingUser ? "Simpan" : "Tambah"}
        confirmLoading={isSaving}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="Nama" rules={[{ required: true, message: "Nama wajib diisi" }]}>
            <Input />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email"
            extra={editingUser ? undefined : "Link aktivasi akan dikirim otomatis ke email ini."}
            rules={[
              { required: true, message: "Email wajib diisi" },
              { type: "email", message: "Format email tidak valid" },
            ]}
          >
            <Input />
          </Form.Item>

          {/* Akun yang belum aktif belum punya password; password dibuat sendiri lewat link aktivasi. */}
          {editingUser?.status === "aktif" && (
            <Form.Item
              name="password"
              label="Password"
              extra="Kosongkan kalau tidak ingin mengubah password"
              rules={[{ pattern: PASSWORD_PATTERN, message: PASSWORD_MESSAGE }]}
            >
              <Input.Password />
            </Form.Item>
          )}

          <Form.Item
            name="role"
            label="Role"
            rules={[{ required: true, message: "Role wajib dipilih" }]}
            extra={editingUser ? "Role tidak dapat diubah setelah akun dibuat." : undefined}
          >
            <Select options={roleOptions} placeholder="Pilih role" disabled={Boolean(editingUser)} />
          </Form.Item>

          <KitchenField form={form} kitchens={kitchens} editingUser={editingUser} />
        </Form>
      </Modal>
    </div>
  );
}
