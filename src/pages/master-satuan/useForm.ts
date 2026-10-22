import { useState } from "react";
import { Form } from "antd";
import { useCreateMasterSatuan, useDeleteMasterSatuan, useMasterSatuanList, useUpdateMasterSatuan } from "../../react-query/useMasterSatuan";
import type { CreateMasterSatuanPayload, MasterSatuan, SatuanType } from "../../service/master-satuan/model";

export interface MasterSatuanFormValues {
  name: string;
  symbol: string;
  type: SatuanType;
  description?: string;
}

export function useForm() {
  const [page, setPage] = useState(1);
  const masterSatuanQuery = useMasterSatuanList({ page, limit: 10 });
  const createMasterSatuan = useCreateMasterSatuan();
  const updateMasterSatuan = useUpdateMasterSatuan();
  const deleteMasterSatuan = useDeleteMasterSatuan();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingMasterSatuan, setEditingMasterSatuan] = useState<MasterSatuan | null>(null);
  const [form] = Form.useForm<MasterSatuanFormValues>();

  const openCreateModal = () => {
    setEditingMasterSatuan(null);
    // Jenis sengaja tidak diisi otomatis: Superadmin wajib memilih sendiri.
    form.resetFields();
    setModalOpen(true);
  };

  const openEditModal = (masterSatuan: MasterSatuan) => {
    setEditingMasterSatuan(masterSatuan);
    form.setFieldsValue({
      name: masterSatuan.name,
      symbol: masterSatuan.symbol,
      type: masterSatuan.type,
      description: masterSatuan.description ?? undefined,
    });
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  // Jenis satuan dikunci begitu satuan sudah dipakai produk.
  const isTypeLocked = (editingMasterSatuan?.productCount ?? 0) > 0;

  const handleSubmit = async (values: MasterSatuanFormValues) => {
    if (editingMasterSatuan) {
      const { type, ...rest } = values;
      await updateMasterSatuan.mutateAsync({
        id: editingMasterSatuan.id,
        payload: isTypeLocked ? rest : { ...rest, type },
      });
    } else {
      await createMasterSatuan.mutateAsync(values as CreateMasterSatuanPayload);
    }
    closeModal();
  };

  return {
    page,
    setPage,
    masterSatuanQuery,
    form,
    modalOpen,
    editingMasterSatuan,
    isTypeLocked,
    openCreateModal,
    openEditModal,
    closeModal,
    handleSubmit,
    deleteMasterSatuan,
    isSaving: createMasterSatuan.isPending || updateMasterSatuan.isPending,
  };
}
