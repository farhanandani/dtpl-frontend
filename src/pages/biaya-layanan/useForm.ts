import { useState } from "react";
import { Form } from "antd";
import {
  useBiayaLayananList,
  useCreateBiayaLayanan,
  useDeleteBiayaLayanan,
  useSetBiayaLayananStatus,
  useUpdateBiayaLayanan,
} from "../../react-query/useBiayaLayanan";
import { useKitchens } from "../../react-query/useKitchen";
import type { BiayaLayananRule, BiayaLayananScope, BiayaLayananType } from "../../service/biaya-layanan/model";

// Isian awal biaya minimum untuk aturan baru. Backend sendiri berbawaan 0; Rp 500 adalah
// nilai yang dianjurkan karena gateway memungut QRIS 0,7% + Rp 300, jadi tanpa batas bawah
// pesanan kecil membuat margin platform negatif.
export const DEFAULT_MINIMUM_FEE = 500;

export interface BiayaLayananFormValues {
  name: string;
  scope: BiayaLayananScope;
  kitchenId?: string;
  calculationType: BiayaLayananType;
  value: number;
  minimumFee?: number;
  description?: string;
}

export function useForm() {
  const [page, setPage] = useState(1);
  const [scope, setScope] = useState<BiayaLayananScope | undefined>(undefined);
  const [isActive, setIsActive] = useState<"true" | "false" | undefined>(undefined);
  const ruleQuery = useBiayaLayananList({ page, limit: 10, scope, isActive });
  // Dipakai buat dropdown dapur di form; ambil banyak sekalian biar tidak kepotong paginasi.
  const kitchenQuery = useKitchens({ page: 1, limit: 100 });

  const createRule = useCreateBiayaLayanan();
  const updateRule = useUpdateBiayaLayanan();
  const setStatus = useSetBiayaLayananStatus();
  const deleteRule = useDeleteBiayaLayanan();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<BiayaLayananRule | null>(null);
  const [form] = Form.useForm<BiayaLayananFormValues>();
  // Dibaca komponen untuk menampilkan field dapur dan suffix nilai yang tepat.
  const watchedScope = Form.useWatch("scope", form);
  const watchedType = Form.useWatch("calculationType", form);

  const kitchenOptions = (kitchenQuery.data?.items ?? []).map((kitchen) => ({ value: kitchen.id, label: kitchen.name }));

  const changeScope = (value: BiayaLayananScope | undefined) => {
    setScope(value);
    setPage(1);
  };

  const changeIsActive = (value: "true" | "false" | undefined) => {
    setIsActive(value);
    setPage(1);
  };

  const openCreateModal = () => {
    setEditingRule(null);
    form.resetFields();
    form.setFieldsValue({ scope: "semua_dapur", calculationType: "persentase", minimumFee: DEFAULT_MINIMUM_FEE });
    setModalOpen(true);
  };

  const openEditModal = (rule: BiayaLayananRule) => {
    setEditingRule(rule);
    form.setFieldsValue({
      name: rule.name,
      scope: rule.scope,
      kitchenId: rule.kitchen?.id,
      calculationType: rule.calculationType,
      value: rule.value,
      minimumFee: rule.minimumFee,
      description: rule.description ?? undefined,
    });
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  // Backend menolak 400 kalau scope semua_dapur tetap membawa kitchenId, jadi dibuang di sini.
  const handleScopeChange = (value: BiayaLayananScope) => {
    if (value === "semua_dapur") form.setFieldValue("kitchenId", undefined);
  };

  const handleSubmit = async (values: BiayaLayananFormValues) => {
    const payload = {
      ...values,
      kitchenId: values.scope === "dapur_tertentu" ? values.kitchenId : undefined,
      minimumFee: values.minimumFee ?? 0,
      description: values.description || undefined,
    };
    if (editingRule) {
      await updateRule.mutateAsync({ ruleId: editingRule.id, payload });
    } else {
      await createRule.mutateAsync(payload);
    }
    closeModal();
  };

  const toggleStatus = (rule: BiayaLayananRule) => setStatus.mutate({ ruleId: rule.id, isActive: !rule.isActive });

  return {
    page,
    setPage,
    scope,
    changeScope,
    isActive,
    changeIsActive,
    ruleQuery,
    kitchenOptions,
    form,
    modalOpen,
    editingRule,
    watchedScope,
    watchedType,
    openCreateModal,
    openEditModal,
    closeModal,
    handleScopeChange,
    handleSubmit,
    toggleStatus,
    togglingId: setStatus.isPending ? setStatus.variables?.ruleId : undefined,
    deleteRule,
    isSaving: createRule.isPending || updateRule.isPending,
  };
}
