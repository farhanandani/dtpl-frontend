import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useDisputes } from "../../react-query/useDispute";
import type { DisputeStatus } from "../../service/dispute/model";

export function useForm() {
  const [page, setPage] = useState(1);
  // undefined = semua status.
  const [status, setStatus] = useState<DisputeStatus | undefined>(undefined);

  const [searchParams, setSearchParams] = useSearchParams();
  // Dari notifikasi: /sengketa?order=<id> menyaring sengketa pesanan itu dan membuka yang terbaru.
  // Dari pengajuan baru: /sengketa?dispute=<id> langsung membuka sengketanya.
  const linkedOrderId = searchParams.get("order") ?? undefined;
  const linkedDisputeId = searchParams.get("dispute") ?? undefined;

  const disputesQuery = useDisputes({ page, limit: 10, status, orderId: linkedOrderId });

  const [pickedId, setPickedId] = useState<string | null>(null);
  const firstLinkedId = linkedOrderId && !status ? disputesQuery.data?.items[0]?.id : undefined;
  const openId = pickedId ?? linkedDisputeId ?? firstLinkedId ?? null;
  // Setelah sengketa dari tautan ditutup, jangan dibuka otomatis lagi.
  const [dismissedLinkId, setDismissedLinkId] = useState<string | null>(null);
  const detailId = pickedId ?? (openId && openId !== dismissedLinkId ? openId : null);

  const openDetail = (id: string) => setPickedId(id);
  const closeDetail = () => {
    if (!pickedId && openId) setDismissedLinkId(openId);
    setPickedId(null);
    if (linkedDisputeId) setSearchParams(linkedOrderId ? { order: linkedOrderId } : {}, { replace: true });
  };

  const clearOrderFilter = () => {
    setSearchParams({}, { replace: true });
    setPage(1);
  };

  const changeStatus = (value: DisputeStatus | undefined) => {
    setStatus(value);
    setPage(1);
  };

  return {
    page,
    setPage,
    status,
    changeStatus,
    disputesQuery,
    linkedOrderId,
    clearOrderFilter,
    detailId,
    openDetail,
    closeDetail,
  };
}
