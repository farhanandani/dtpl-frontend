import { useState } from "react";
import { Form } from "antd";
import {
  useCreateTengkulak,
  useLinkTengkulak,
  useLookupTengkulak,
  useTengkulakAreas,
  useTengkulakList,
  useUpdateTengkulak,
} from "../../react-query/useTengkulak";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { PHONE_PATTERN, type Tengkulak } from "../../service/tengkulak/model";

export interface TengkulakFormValues {
  name: string;
  businessType: string;
  phone: string;
  postalCode: string;
  address: string;
  email?: string;
  operationalArea?: string;
  createAccount: boolean;
}

export function useForm() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [area, setArea] = useState<string | undefined>(undefined);
  const debouncedSearch = useDebouncedValue(search);
  const tengkulakQuery = useTengkulakList({ page, limit: 10, search: debouncedSearch || undefined, area });
  const areasQuery = useTengkulakAreas();
  const createTengkulak = useCreateTengkulak();
  const updateTengkulak = useUpdateTengkulak();
  const linkTengkulak = useLinkTengkulak();
  const lookupTengkulak = useLookupTengkulak();

  const [modalOpen, setModalOpen] = useState(false);
  // null = mode tambah tengkulak.
  const [editingTengkulak, setEditingTengkulak] = useState<Tengkulak | null>(null);
  // Disimpan id-nya saja supaya isi dialog detail ikut data terbaru dari auto-refresh.
  const [detailId, setDetailId] = useState<string | null>(null);
  // Tengkulak lain dengan nomor HP yang sama (di dapur ini atau dapur lain).
  const [duplicate, setDuplicate] = useState<Tengkulak | null>(null);
  const [form] = Form.useForm<TengkulakFormValues>();

  const items = tengkulakQuery.data?.items ?? [];
  const detail = items.find((tengkulak) => tengkulak.id === detailId) ?? null;
  const areaOptions = (areasQuery.data ?? []).map((name) => ({ value: name, label: name }));

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleAreaChange = (value: string | undefined) => {
    setArea(value);
    setPage(1);
  };

  const openCreateModal = () => {
    setEditingTengkulak(null);
    form.resetFields();
    form.setFieldsValue({ createAccount: false });
    setDuplicate(null);
    setModalOpen(true);
  };

  const openEditModal = (tengkulak: Tengkulak) => {
    setEditingTengkulak(tengkulak);
    form.resetFields();
    form.setFieldsValue({
      name: tengkulak.name,
      businessType: tengkulak.businessType,
      phone: tengkulak.phone,
      postalCode: tengkulak.postalCode,
      address: tengkulak.address,
      email: tengkulak.email ?? undefined,
      operationalArea: tengkulak.operationalArea ?? undefined,
    });
    setDuplicate(null);
    setDetailId(null);
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  const handlePhoneChange = (phone: string) => {
    setDuplicate(null);
    if (!PHONE_PATTERN.test(phone) || phone === editingTengkulak?.phone) return;
    lookupTengkulak.mutate(phone, {
      // Abaikan hasil kalau nomornya sudah diganti lagi sebelum respons datang.
      onSuccess: (found) => {
        if (form.getFieldValue("phone") === phone && found?.id !== editingTengkulak?.id) setDuplicate(found);
      },
    });
  };

  const handleLink = async (tengkulak: Tengkulak) => {
    await linkTengkulak.mutateAsync(tengkulak.id);
    closeModal();
  };

  const handleSubmit = async (values: TengkulakFormValues) => {
    const { createAccount, ...data } = values;
    if (editingTengkulak) {
      await updateTengkulak.mutateAsync({
        id: editingTengkulak.id,
        // Area dikosongkan = dihapus.
        payload: { ...data, email: data.email || undefined, operationalArea: data.operationalArea ?? "" },
      });
    } else {
      await createTengkulak.mutateAsync({
        ...data,
        createAccount,
        email: data.email || undefined,
        operationalArea: data.operationalArea || undefined,
      });
    }
    closeModal();
  };

  return {
    page,
    setPage,
    search,
    handleSearchChange,
    area,
    handleAreaChange,
    areaOptions,
    tengkulakQuery,
    form,
    modalOpen,
    editingTengkulak,
    openCreateModal,
    openEditModal,
    closeModal,
    detail,
    openDetail: (tengkulak: Tengkulak) => setDetailId(tengkulak.id),
    closeDetail: () => setDetailId(null),
    duplicate,
    handlePhoneChange,
    handleLink,
    isLinking: linkTengkulak.isPending,
    handleSubmit,
    isSaving: createTengkulak.isPending || updateTengkulak.isPending,
  };
}
