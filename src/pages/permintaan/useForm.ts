import { useState } from "react";
import { Form } from "antd";
import {
  useCancelPermintaan,
  useCreatePermintaan,
  useOfferComparison,
  usePermintaanList,
  useSelectOffer,
  useUpdatePermintaan,
} from "../../react-query/usePermintaan";
import { useMasterKategoriList } from "../../react-query/useMasterKategori";
import { useMasterSatuanList } from "../../react-query/useMasterSatuan";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import type { Permintaan, PermintaanStatus, SelectOfferResult } from "../../service/permintaan/model";

export interface PermintaanFormValues {
  itemName: string;
  masterKategoriId: string;
  masterSatuanId: string;
  quantity: number;
  minQuality: string;
  neededDate: string;
  offerDeadline: string;
  note?: string;
}

export interface CancelFormValues {
  reason: string;
}

export function useForm() {
  const [page, setPage] = useState(1);
  // undefined = semua status.
  const [status, setStatus] = useState<PermintaanStatus | undefined>(undefined);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim(), 400);
  const listQuery = usePermintaanList({ page, limit: 10, status, search: debouncedSearch || undefined, sort: "terbaru" });

  const kategoriQuery = useMasterKategoriList({ page: 1, limit: 100 });
  const satuanQuery = useMasterSatuanList({ page: 1, limit: 100 });
  const kategoriOptions = (kategoriQuery.data?.items ?? []).map((k) => ({ value: k.id, label: k.name }));
  const satuanOptions = (satuanQuery.data?.items ?? []).map((s) => ({ value: s.id, label: `${s.name} (${s.symbol})` }));

  const createPermintaan = useCreatePermintaan();
  const updatePermintaan = useUpdatePermintaan();
  const cancelPermintaan = useCancelPermintaan();
  const selectOffer = useSelectOffer();

  // null = tutup, "new" = buka permintaan baru, Permintaan = ubah.
  const [editing, setEditing] = useState<Permintaan | "new" | null>(null);
  const [form] = Form.useForm<PermintaanFormValues>();
  const [cancelling, setCancelling] = useState<Permintaan | null>(null);
  const [cancelForm] = Form.useForm<CancelFormValues>();
  // Permintaan yang penawarannya sedang dibandingkan.
  const [comparing, setComparing] = useState<Permintaan | null>(null);
  const comparisonQuery = useOfferComparison(comparing?.id);
  // Pesanan yang baru terbentuk dari penawaran terpilih.
  const [selected, setSelected] = useState<SelectOfferResult | null>(null);

  const changeStatus = (value: PermintaanStatus | undefined) => {
    setStatus(value);
    setPage(1);
  };

  const changeSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const openCreate = () => {
    form.resetFields();
    setEditing("new");
  };

  const openEdit = (permintaan: Permintaan) => {
    form.setFieldsValue({
      itemName: permintaan.itemName,
      masterKategoriId: permintaan.kategori.id,
      masterSatuanId: permintaan.satuan.id,
      quantity: permintaan.quantity,
      minQuality: permintaan.minQuality,
      neededDate: permintaan.neededDate,
      offerDeadline: permintaan.offerDeadline,
      note: permintaan.note ?? undefined,
    });
    setEditing(permintaan);
  };

  const closeForm = () => setEditing(null);

  const handleSubmit = async (values: PermintaanFormValues) => {
    const payload = { ...values, note: values.note?.trim() || undefined };
    if (editing === "new") {
      await createPermintaan.mutateAsync(payload);
    } else if (editing) {
      await updatePermintaan.mutateAsync({ id: editing.id, ...payload });
    }
    closeForm();
  };

  const openCancel = (permintaan: Permintaan) => {
    cancelForm.resetFields();
    setCancelling(permintaan);
  };

  const handleCancelSubmit = async ({ reason }: CancelFormValues) => {
    if (!cancelling) return;
    await cancelPermintaan.mutateAsync({ id: cancelling.id, reason });
    setCancelling(null);
  };

  const handleSelectOffer = async (penawaranId: string) => {
    if (!comparing) return;
    try {
      const result = await selectOffer.mutateAsync({ permintaanId: comparing.id, penawaranId });
      setComparing(null);
      setSelected(result);
    } catch {
      // Pesan galat sudah ditampilkan useApiMutation; modal perbandingan tetap terbuka.
    }
  };

  return {
    page,
    setPage,
    status,
    changeStatus,
    search,
    changeSearch,
    listQuery,
    kategoriOptions,
    satuanOptions,
    isLoadingMasters: kategoriQuery.isLoading || satuanQuery.isLoading,
    editing,
    form,
    openCreate,
    openEdit,
    closeForm,
    handleSubmit,
    isSaving: createPermintaan.isPending || updatePermintaan.isPending,
    cancelling,
    cancelForm,
    openCancel,
    closeCancel: () => setCancelling(null),
    handleCancelSubmit,
    isCancelling: cancelPermintaan.isPending,
    comparing,
    openComparison: setComparing,
    closeComparison: () => setComparing(null),
    comparisonQuery,
    handleSelectOffer,
    selectingId: selectOffer.isPending ? selectOffer.variables?.penawaranId : undefined,
    selected,
    closeSelected: () => setSelected(null),
  };
}
