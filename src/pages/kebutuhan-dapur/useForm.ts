import { useState } from "react";
import { Form } from "antd";
import {
  useCreatePenawaran,
  useMyPenawaran,
  usePermintaanList,
  useUpdatePenawaran,
  useWithdrawPenawaran,
} from "../../react-query/usePermintaan";
import { useMasterKategoriList } from "../../react-query/useMasterKategori";
import { useMyProducts } from "../../react-query/useProduct";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import type { PenawaranStatus, Permintaan, PermintaanSort } from "../../service/permintaan/model";

export type KebutuhanTab = "terbuka" | "penawaran";

export interface OfferFormValues {
  // Boleh kosong saat revisi: produk tidak diganti.
  productId?: string;
  quantity: number;
  unitPrice: number;
  estimatedDeliveryDate: string;
  note?: string;
}

// Penawaran yang sedang diajukan atau direvisi, beserta permintaannya.
export interface OfferTarget {
  permintaan: Permintaan;
  // Ada kalau merevisi penawaran yang masih diajukan.
  offerId?: string;
}

interface RevisedOffer {
  id: string;
  quantity: number;
  unitPrice: number;
  estimatedDeliveryDate: string;
  productId?: string;
  note?: string | null;
}

export function useForm() {
  const [tab, setTab] = useState<KebutuhanTab>("terbuka");

  // Permintaan terbuka dari semua dapur.
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim(), 400);
  const [kategoriId, setKategoriId] = useState<string | undefined>(undefined);
  const [sort, setSort] = useState<PermintaanSort>("terdekat");
  const openQuery = usePermintaanList({ page, limit: 10, search: debouncedSearch || undefined, masterKategoriId: kategoriId, sort });
  const kategoriQuery = useMasterKategoriList({ page: 1, limit: 100 });
  const kategoriOptions = (kategoriQuery.data?.items ?? []).map((k) => ({ value: k.id, label: k.name }));

  // Penawaran milik tengkulak sendiri.
  const [offerPage, setOfferPage] = useState(1);
  const [offerStatus, setOfferStatus] = useState<PenawaranStatus | undefined>(undefined);
  const myOffersQuery = useMyPenawaran({ page: offerPage, limit: 10, status: offerStatus });

  // Produk sendiri untuk dipilih di form penawaran; hanya yang satuannya sama dengan permintaan.
  const productsQuery = useMyProducts({ page: 1, limit: 100 });

  const createPenawaran = useCreatePenawaran();
  const updatePenawaran = useUpdatePenawaran();
  const withdrawPenawaran = useWithdrawPenawaran();

  const [target, setTarget] = useState<OfferTarget | null>(null);
  const [form] = Form.useForm<OfferFormValues>();

  const changeSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };
  const changeKategori = (value: string | undefined) => {
    setKategoriId(value);
    setPage(1);
  };
  const changeSort = (value: PermintaanSort) => {
    setSort(value);
    setPage(1);
  };
  const changeOfferStatus = (value: PenawaranStatus | undefined) => {
    setOfferStatus(value);
    setOfferPage(1);
  };

  const openOffer = (permintaan: Permintaan) => {
    form.resetFields();
    form.setFieldsValue({ quantity: permintaan.quantity });
    setTarget({ permintaan });
  };

  // Dari tab Permintaan Terbuka produk & catatan lama tidak diketahui; kosong berarti tetap seperti sebelumnya.
  const openRevise = (permintaan: Permintaan, offer: RevisedOffer) => {
    form.resetFields();
    form.setFieldsValue({
      productId: offer.productId,
      quantity: offer.quantity,
      unitPrice: offer.unitPrice,
      estimatedDeliveryDate: offer.estimatedDeliveryDate,
      note: offer.note ?? undefined,
    });
    setTarget({ permintaan, offerId: offer.id });
  };

  const closeOffer = () => setTarget(null);

  const handleSubmit = async (values: OfferFormValues) => {
    if (!target) return;
    const { productId, ...rest } = values;
    const payload = { ...rest, note: values.note?.trim() || undefined };
    if (target.offerId) {
      await updatePenawaran.mutateAsync({ id: target.offerId, ...payload, ...(productId ? { productId } : {}) });
    } else if (productId) {
      await createPenawaran.mutateAsync({ permintaanId: target.permintaan.id, productId, ...payload });
    }
    closeOffer();
  };

  const products = productsQuery.data?.items ?? [];
  const matchingProducts = target ? products.filter((p) => p.masterSatuanId === target.permintaan.satuan.id) : [];

  return {
    tab,
    setTab,
    page,
    setPage,
    search,
    changeSearch,
    kategoriId,
    changeKategori,
    kategoriOptions,
    sort,
    changeSort,
    openQuery,
    offerPage,
    setOfferPage,
    offerStatus,
    changeOfferStatus,
    myOffersQuery,
    target,
    form,
    openOffer,
    openRevise,
    closeOffer,
    handleSubmit,
    isSaving: createPenawaran.isPending || updatePenawaran.isPending,
    matchingProducts,
    isLoadingProducts: productsQuery.isLoading,
    withdraw: withdrawPenawaran.mutate,
    withdrawingId: withdrawPenawaran.isPending ? withdrawPenawaran.variables : undefined,
  };
}
