import { useState } from "react";
import { Form } from "antd";
import { useAvailableKepalaDapur, useCreateKitchen, useDeleteKitchen, useKitchens, useUpdateKitchen } from "../../react-query/useKitchen";
import type { Kitchen } from "../../service/kitchen/model";

export type KepalaDapurMode = "new" | "pick";

export interface KitchenFormValues {
  name: string;
  address: string;
  // Cuma dipakai waktu tambah dapur. Kepala Dapur tidak dapat diganti lewat edit.
  kepalaMode?: KepalaDapurMode;
  kepalaDapurId?: string;
  kepalaName?: string;
  kepalaEmail?: string;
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
    form.setFieldsValue({ kepalaMode: "new" });
    setModalOpen(true);
  };

  const openEditModal = (kitchen: Kitchen) => {
    setEditingKitchen(kitchen);
    form.setFieldsValue({ name: kitchen.name, address: kitchen.address });
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  const handleSubmit = async (values: KitchenFormValues) => {
    const { name, address } = values;
    if (editingKitchen) {
      await updateKitchen.mutateAsync({ id: editingKitchen.id, payload: { name, address } });
    } else if (values.kepalaMode === "pick") {
      await createKitchen.mutateAsync({ name, address, kepalaDapurId: values.kepalaDapurId });
    } else {
      await createKitchen.mutateAsync({
        name,
        address,
        kepalaDapurBaru: { name: values.kepalaName ?? "", email: values.kepalaEmail ?? "" },
      });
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
