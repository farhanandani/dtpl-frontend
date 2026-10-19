import { useState } from "react";
import { Form } from "antd";
import {
  useCreateMasterSubKategori,
  useDeleteMasterSubKategori,
  useMasterSubKategoriList,
  useUpdateMasterSubKategori,
} from "../../react-query/useMasterSubKategori";
import { useMasterKategoriList } from "../../react-query/useMasterKategori";
import type { CreateMasterSubKategoriPayload, MasterSubKategori } from "../../service/master-sub-kategori/model";

export interface MasterSubKategoriFormValues {
  name: string;
  icon: string;
  masterKategoriId: string;
  description?: string;
}

export function useForm() {
  const [page, setPage] = useState(1);
  const [filterKategoriId, setFilterKategoriId] = useState<string | undefined>(undefined);
  const masterSubKategoriQuery = useMasterSubKategoriList({ page, limit: 10, masterKategoriId: filterKategoriId });
  // Dipakai buat isi dropdown "Kategori" (filter & form), ambil sekalian banyak biar gak kepotong paginasi.
  const masterKategoriQuery = useMasterKategoriList({ page: 1, limit: 100 });
  const createMasterSubKategori = useCreateMasterSubKategori();
  const updateMasterSubKategori = useUpdateMasterSubKategori();
  const deleteMasterSubKategori = useDeleteMasterSubKategori();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingMasterSubKategori, setEditingMasterSubKategori] = useState<MasterSubKategori | null>(null);
  const [form] = Form.useForm<MasterSubKategoriFormValues>();

  const kategoriOptions = (masterKategoriQuery.data?.items ?? []).map((kategori) => ({ value: kategori.id, label: kategori.name }));

  const handleFilterKategoriChange = (value: string | undefined) => {
    setFilterKategoriId(value);
    setPage(1);
  };

  const openCreateModal = () => {
    setEditingMasterSubKategori(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEditModal = (masterSubKategori: MasterSubKategori) => {
    setEditingMasterSubKategori(masterSubKategori);
    form.setFieldsValue({
      name: masterSubKategori.name,
      icon: masterSubKategori.icon,
      masterKategoriId: masterSubKategori.masterKategoriId,
      description: masterSubKategori.description ?? undefined,
    });
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  const handleSubmit = async (values: MasterSubKategoriFormValues) => {
    if (editingMasterSubKategori) {
      await updateMasterSubKategori.mutateAsync({ id: editingMasterSubKategori.id, payload: values });
    } else {
      await createMasterSubKategori.mutateAsync(values as CreateMasterSubKategoriPayload);
    }
    closeModal();
  };

  return {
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
    isSaving: createMasterSubKategori.isPending || updateMasterSubKategori.isPending,
  };
}
