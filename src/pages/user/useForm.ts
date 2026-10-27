import { useState } from "react";
import { Form } from "antd";
import { useCreateUser, useDeleteUser, useResendActivation, useUpdateUser, useUpdateUserStatus, useUsers } from "../../react-query/useUser";
import { useKitchens } from "../../react-query/useKitchen";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { useRole } from "../../hooks/useRole";
import type { UpdateUserPayload, User } from "../../service/user/model";
import type { UserStatus } from "../../service/kitchen/model";
import { useMessage } from "../../hooks/useMessage";
import type { Role } from "../../store/useAuthStore";

export interface UserFormValues {
  name: string;
  email: string;
  password?: string;
  role: Role;
  // Akuntan/Kepala Dapur: maks. 1 dapur (select). Tengkulak: boleh banyak (checkbox).
  kitchenId?: string;
  kitchenIds?: string[];
}

export function useForm() {
  const { isAdmin, isAkuntan, myKitchen } = useRole();
  const message = useMessage();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | undefined>(undefined);
  const [statusFilter, setStatusFilter] = useState<UserStatus | undefined>(undefined);
  const debouncedSearch = useDebouncedValue(search);
  const usersQuery = useUsers({ page, limit: 10, search: debouncedSearch || undefined, role: roleFilter, status: statusFilter });
  // Pilihan dapur di form cuma muncul untuk Superadmin; Akuntan Dapur otomatis pakai dapurnya.
  const kitchensQuery = useKitchens({ page: 1, limit: 100 }, { enabled: isAdmin });
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();
  const resendActivation = useResendActivation();
  const updateUserStatus = useUpdateUserStatus();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form] = Form.useForm<UserFormValues>();

  // Superadmin kelola semua akun. Akuntan Dapur tambah/ubah akun di dapurnya. Kepala Dapur hanya baca.
  const canWrite = isAdmin || isAkuntan;

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleRoleFilterChange = (value: Role | undefined) => {
    setRoleFilter(value);
    setPage(1);
  };

  const handleStatusFilterChange = (value: UserStatus | undefined) => {
    setStatusFilter(value);
    setPage(1);
  };

  // Superadmin saja: nonaktifkan akun aktif, atau aktifkan kembali akun nonaktif.
  const toggleUserStatus = async (user: User) => {
    const status = user.status === "nonaktif" ? "aktif" : "nonaktif";
    await updateUserStatus.mutateAsync({ id: user.id, status });
    message.success(status === "nonaktif" ? `Akun ${user.name} dinonaktifkan` : `Akun ${user.name} diaktifkan kembali`);
  };

  const openCreateModal = () => {
    setEditingUser(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    form.resetFields();
    const kitchenIds = user.kitchens.map((kitchen) => kitchen.id);
    form.setFieldsValue({
      name: user.name,
      email: user.email,
      role: user.roles[0]?.name,
      kitchenId: kitchenIds[0],
      kitchenIds,
    });
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  // undefined = dapur tidak ikut dikirim (tidak berubah).
  const readKitchenIds = (values: UserFormValues): string[] | undefined => {
    if (values.role === "admin") return [];
    if (!isAdmin) return editingUser ? undefined : myKitchen ? [myKitchen.id] : [];
    // Kepala Dapur yang sudah punya dapur tidak dapat dipindah.
    if (values.role === "kepala_dapur" && editingUser && editingUser.kitchens.length > 0) return undefined;
    if (values.role === "tengkulak") return values.kitchenIds ?? [];
    return values.kitchenId ? [values.kitchenId] : [];
  };

  const handleSubmit = async (values: UserFormValues) => {
    const kitchenIds = readKitchenIds(values);
    if (editingUser) {
      const payload: UpdateUserPayload = { name: values.name, email: values.email, kitchenIds };
      if (values.password) payload.password = values.password;
      await updateUser.mutateAsync({ id: editingUser.id, payload });
    } else {
      await createUser.mutateAsync({ name: values.name, email: values.email, role: values.role, kitchenIds });
    }
    closeModal();
  };

  return {
    page,
    setPage,
    search,
    handleSearchChange,
    roleFilter,
    handleRoleFilterChange,
    statusFilter,
    handleStatusFilterChange,
    usersQuery,
    kitchens: kitchensQuery.data?.items ?? [],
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
    toggleUserStatus,
    isSaving: createUser.isPending || updateUser.isPending,
  };
}
