import { useState } from "react";
import { Form } from "antd";
import {
  useCreateTengkulak,
  useLinkTengkulak,
  useLookupTengkulak,
  useTengkulakAreas,
  useTengkulakList,
} from "../../react-query/useTengkulak";
import { useMasterKategoriList } from "../../react-query/useMasterKategori";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { PHONE_PATTERN, type Tengkulak, type TengkulakScope, type TengkulakSort } from "../../service/tengkulak/model";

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
  const [kategoriId, setKategoriId] = useState<string | undefined>(undefined);
  const [scope, setScope] = useState<TengkulakScope>("dapur_saya");
  const [sort, setSort] = useState<TengkulakSort>("terbaru");
  const debouncedSearch = useDebouncedValue(search.trim());
  const tengkulakQuery = useTengkulakList({ page, limit: 10, search: debouncedSearch || undefined, area, masterKategoriId: kategoriId, scope, sort });
  const areasQuery = useTengkulakAreas();
  // Dipakai buat isi dropdown filter, ambil sekalian banyak biar gak kepotong paginasi.
  const kategoriQuery = useMasterKategoriList({ page: 1, limit: 100 });
  const kategoriOptions = (kategoriQuery.data?.items ?? []).map((kategori) => ({ value: kategori.id, label: `${kategori.icon} ${kategori.name}` }));
  const isFiltering = Boolean(debouncedSearch || area || kategoriId);
  const createTengkulak = useCreateTengkulak();
  const linkTengkulak = useLinkTengkulak();
  const lookupTengkulak = useLookupTengkulak();

  // Tengkulak yang sedang dihubungkan dari daftar hasil pencarian.
  const [linkingId, setLinkingId] = useState<string | null>(null);

  // Dapur hanya bisa menambah tengkulak; data tengkulak diubah oleh tengkulak sendiri.
  const [modalOpen, setModalOpen] = useState(false);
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

  const handleKategoriChange = (value: string | undefined) => {
    setKategoriId(value);
    setPage(1);
  };

  const handleScopeChange = (value: TengkulakScope) => {
    setScope(value);
    setPage(1);
  };

  const handleSortChange = (value: TengkulakSort) => {
    setSort(value);
    setPage(1);
  };

  const resetFilters = () => {
    setSearch("");
    setArea(undefined);
    setKategoriId(undefined);
    setPage(1);
  };

  const handleLinkFromList = async (tengkulak: Tengkulak) => {
    setLinkingId(tengkulak.id);
    try {
      await linkTengkulak.mutateAsync(tengkulak.id);
    } catch {
      // Pesan error sudah ditampilkan oleh useApiMutation.
    } finally {
      setLinkingId(null);
    }
  };

  const openCreateModal = () => {
    form.resetFields();
    form.setFieldsValue({ createAccount: false });
    setDuplicate(null);
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  const handlePhoneChange = (phone: string) => {
    setDuplicate(null);
    if (!PHONE_PATTERN.test(phone)) return;
    lookupTengkulak.mutate(phone, {
      // Abaikan hasil kalau nomornya sudah diganti lagi sebelum respons datang.
      onSuccess: (found) => {
        if (form.getFieldValue("phone") === phone) setDuplicate(found);
      },
    });
  };

  const handleLink = async (tengkulak: Tengkulak) => {
    await linkTengkulak.mutateAsync(tengkulak.id);
    closeModal();
  };

  const handleSubmit = async (values: TengkulakFormValues) => {
    const { createAccount, ...data } = values;
    await createTengkulak.mutateAsync({
      ...data,
      createAccount,
      email: data.email || undefined,
      operationalArea: data.operationalArea || undefined,
    });
    closeModal();
  };

  return {
    page,
    setPage,
    tengkulakQuery,
    search,
    handleSearchChange,
    area,
    handleAreaChange,
    areaOptions,
    kategoriId,
    kategoriOptions,
    handleKategoriChange,
    scope,
    handleScopeChange,
    sort,
    handleSortChange,
    isFiltering,
    resetFilters,
    linkingId,
    handleLinkFromList,
    form,
    modalOpen,
    openCreateModal,
    closeModal,
    detail,
    openDetail: (tengkulak: Tengkulak) => setDetailId(tengkulak.id),
    closeDetail: () => setDetailId(null),
    duplicate,
    handlePhoneChange,
    handleLink,
    isLinking: linkTengkulak.isPending,
    handleSubmit,
    isSaving: createTengkulak.isPending,
  };
}
