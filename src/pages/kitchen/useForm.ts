import { useState } from "react";
import { Form } from "antd";
import { useAvailableKepalaDapur, useCreateKitchen, useDeleteKitchen, useKitchens, useUpdateKitchen } from "../../react-query/useKitchen";
import type { CreateKitchenPayload, Kitchen } from "../../service/kitchen/model";

export interface KitchenFormValues {
  name: string;
  address: string;
  // Optional: waktu edit, kosongin berarti tetap pakai kepala dapur yang sekarang.
  kepalaDapurId?: string;
}

export function useForm() {
  const [page, setPage] = useState(1);
  const kitchensQuery = useKitchens({ page, limit: 10 });
  const availableKepalaDapurQuery = useAvailableKepalaDapur();
  const createKitchen = useCreateKitchen();
  const updateKitchen = useUpdateKitchen();
  const deleteKitchen = useDeleteKitchen();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingKitchen, setEditingKitchen] = useState<Kitchen | null>(null);
  const [form] = Form.useForm<KitchenFormValues>();

  const kepalaDapurOptions = (availableKepalaDapurQuery.data ?? []).map((user) => ({
    value: user.id,
    label: `${user.name} (${user.email})`,
  }));

  const openCreateModal = () => {
    setEditingKitchen(null);
    form.resetFields();
    setModalOpen(true);
  };

  const openEditModal = (kitchen: Kitchen) => {
    setEditingKitchen(kitchen);
    // kepalaDapurId sengaja dikosongin: kepala dapur yang sekarang gak ada di list "available"
    // (karena udah ditugaskan), jadi biarin kosong kalau admin gak mau ganti.
    form.setFieldsValue({ name: kitchen.name, address: kitchen.address, kepalaDapurId: undefined });
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  const handleSubmit = async (values: KitchenFormValues) => {
    if (editingKitchen) {
      await updateKitchen.mutateAsync({ id: editingKitchen.id, payload: values });
    } else {
      await createKitchen.mutateAsync(values as CreateKitchenPayload);
    }
    closeModal();
  };

  return {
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
    isSaving: createKitchen.isPending || updateKitchen.isPending,
  };
}
