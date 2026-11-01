import { useState } from "react";
import { Form } from "antd";
import { useSearchParams } from "react-router-dom";
import { useBatalkanTagihan, useTagihanDetail, useTagihanList, useTerbitkanLinkTagihan } from "../../react-query/useTagihan";
import { useKitchens } from "../../react-query/useKitchen";
import { useRole } from "../../hooks/useRole";
import type { InvoiceStatus, Tagihan } from "../../service/tagihan/model";

export interface BatalkanFormValues {
  reason?: string;
}

export function useForm() {
  const { isAdmin, isAkuntan } = useRole();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<InvoiceStatus | undefined>(undefined);
  const [kitchenId, setKitchenId] = useState<string | undefined>(undefined);
  // kitchenId hanya berpengaruh untuk Superadmin; dapur selalu melihat tagihan dapurnya.
  const tagihanQuery = useTagihanList({ page, limit: 10, status, kitchenId: isAdmin ? kitchenId : undefined });
  // Dropdown filter dapur hanya dipakai Superadmin.
  const kitchenQuery = useKitchens({ page: 1, limit: 100 }, { enabled: isAdmin });
  const kitchenOptions = (kitchenQuery.data?.items ?? []).map((kitchen) => ({ value: kitchen.id, label: kitchen.name }));

  const terbitkanLink = useTerbitkanLinkTagihan();
  const batalkanTagihan = useBatalkanTagihan();

  const [searchParams, setSearchParams] = useSearchParams();
  // Dibuka dari detail pesanan atau notifikasi: /tagihan?invoice=<id> langsung membuka
  // detail tagihan itu. Diambil terpisah, bukan dicari di halaman yang sedang tampil —
  // tagihannya bisa ada di halaman lain atau tersaring keluar oleh filter status.
  const linkedInvoiceId = searchParams.get("invoice") ?? undefined;
  const linkedQuery = useTagihanDetail(linkedInvoiceId);
  const linkedTagihan = linkedQuery.data?.id === linkedInvoiceId ? linkedQuery.data : null;
  const [pickedTagihan, setPickedTagihan] = useState<Tagihan | null>(null);
  const detailTagihan = pickedTagihan ?? linkedTagihan;

  const setDetailTagihan = (tagihan: Tagihan | null) => {
    setPickedTagihan(tagihan);
    if (linkedInvoiceId) setSearchParams({}, { replace: true });
  };

  // Tagihan yang kode pembayarannya baru diterbitkan. Link-nya tidak dibuka otomatis:
  // window.open setelah await kena pemblokir popup, jadi pengguna menekan tautannya sendiri.
  const [issuedTagihan, setIssuedTagihan] = useState<Tagihan | null>(null);
  const [cancellingTagihan, setCancellingTagihan] = useState<Tagihan | null>(null);
  const [batalkanForm] = Form.useForm<BatalkanFormValues>();

  const changeStatus = (value: InvoiceStatus | undefined) => {
    setStatus(value);
    setPage(1);
  };

  const changeKitchen = (value: string | undefined) => {
    setKitchenId(value);
    setPage(1);
  };

  // Hanya Akuntan Dapur; Kepala Dapur hanya baca.
  const handleTerbitkanLink = async (tagihan: Tagihan) => {
    if (!isAkuntan) return;
    const updated = await terbitkanLink.mutateAsync(tagihan.id);
    setIssuedTagihan(updated);
    // Detail yang sedang terbuka ikut memakai data terbaru supaya tombolnya berubah.
    if (detailTagihan?.id === updated.id) setPickedTagihan(updated);
  };

  const openCancelModal = (tagihan: Tagihan) => {
    batalkanForm.resetFields();
    setCancellingTagihan(tagihan);
  };

  const handleBatalkanSubmit = async ({ reason }: BatalkanFormValues) => {
    if (!cancellingTagihan) return;
    await batalkanTagihan.mutateAsync({ invoiceId: cancellingTagihan.id, reason: reason?.trim() || undefined });
    setCancellingTagihan(null);
    setDetailTagihan(null);
  };

  return {
    page,
    setPage,
    status,
    changeStatus,
    kitchenId,
    changeKitchen,
    kitchenOptions,
    tagihanQuery,
    detailTagihan,
    setDetailTagihan,
    handleTerbitkanLink,
    // Id tagihan yang tombol kodenya sedang loading.
    issuingId: terbitkanLink.isPending ? terbitkanLink.variables : undefined,
    issuedTagihan,
    closeIssuedModal: () => setIssuedTagihan(null),
    cancellingTagihan,
    openCancelModal,
    closeCancelModal: () => setCancellingTagihan(null),
    batalkanForm,
    handleBatalkanSubmit,
    isCancelling: batalkanTagihan.isPending,
  };
}
