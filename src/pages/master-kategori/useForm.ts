import { useState } from "react";
import { Form } from "antd";
import { useCreateMasterKategori, useDeleteMasterKategori, useMasterKategoriList, useUpdateMasterKategori } from "../../react-query/useMasterKategori";
import type { CreateMasterKategoriPayload, MasterKategori } from "../../service/master-kategori/model";

export interface MasterKategoriFormValues {
  name: string;
  icon: string;
  description?: string;
}

export function useForm() {
  const [page, setPage] = useState(1);
  const masterKategoriQuery = useMasterKategoriList({ page, limit: 10 });
  const createMasterKategori = useCreateMasterKategori();
  const updateMasterKategori = useUpdateMasterKategori();
  const deleteMasterKategori = useDeleteMasterKategori();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingMasterKategori, setEditingMasterKategori] = useState<MasterKategori | null>(null);
  const [form] = Form.useForm<MasterKategoriFormValues>();

  const openCreateModal = () => {
    setEditingMasterKategori(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEditModal = (masterKategori: MasterKategori) => {
    setEditingMasterKategori(masterKategori);
    form.setFieldsValue({
      name: masterKategori.name,
      icon: masterKategori.icon,
      description: masterKategori.description ?? undefined,
    });
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  const handleSubmit = async (values: MasterKategoriFormValues) => {
    if (editingMasterKategori) {
      await updateMasterKategori.mutateAsync({ id: editingMasterKategori.id, payload: values });
    } else {
      await createMasterKategori.mutateAsync(values as CreateMasterKategoriPayload);
    }
    closeModal();
  };

  return {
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
    isSaving: createMasterKategori.isPending || updateMasterKategori.isPending,
  };
}
