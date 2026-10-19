import { useState } from "react";
import { Form } from "antd";
import { useCreateUser, useDeleteUser, useUpdateUser, useUsers } from "../../react-query/useUser";
import type { CreateUserPayload, User } from "../../service/user/model";
import type { Role } from "../../store/useAuthStore";

export interface UserFormValues {
  name: string;
  email: string;
  password?: string;
  roles?: Role[];
}

export function useForm() {
  const [page, setPage] = useState(1);
  const usersQuery = useUsers({ page, limit: 10 });
  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form] = Form.useForm<UserFormValues>();

  const openCreateModal = () => {
    setEditingUser(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    form.setFieldsValue({
      name: user.name,
      email: user.email,
      roles: user.roles.map((role) => role.name),
    });
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  const handleSubmit = async (values: UserFormValues) => {
    if (editingUser) {
      await updateUser.mutateAsync({ id: editingUser.id, payload: values });
    } else {
      await createUser.mutateAsync(values as CreateUserPayload);
    }
    closeModal();
  };

  return {
    page,
    setPage,
    usersQuery,
    form,
    modalOpen,
    editingUser,
    openCreateModal,
    openEditModal,
    closeModal,
    handleSubmit,
    deleteUser,
    isSaving: createUser.isPending || updateUser.isPending,
  };
}
