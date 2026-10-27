import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Form } from "antd";
import { useAcceptOrder, useOrderDetail, useOrders, useRejectOrder, useShipOrder } from "../../react-query/useOrder";
import type { Order, OrderStatus, OrderView } from "../../service/order/model";

export interface RejectFormValues {
  reason: string;
}

export function useForm() {
  const [page, setPage] = useState(1);
  const [view, setView] = useState<OrderView>("aktif");
  // undefined = semua status di tab ini.
  const [status, setStatus] = useState<OrderStatus | undefined>(undefined);
  const ordersQuery = useOrders({ page, limit: 10, view, status });
  const acceptOrder = useAcceptOrder();
  const rejectOrder = useRejectOrder();
  const shipOrder = useShipOrder();

  const [searchParams, setSearchParams] = useSearchParams();
  // Dibuka dari notifikasi: /pesanan?order=<id> langsung menampilkan detail pesanan itu.
  const linkedOrderId = searchParams.get("order") ?? undefined;
  const linkedOrderQuery = useOrderDetail(linkedOrderId);
  const linkedOrder = linkedOrderQuery.data?.id === linkedOrderId ? linkedOrderQuery.data : undefined;

  const [pickedOrder, setPickedOrder] = useState<Order | null>(null);
  const detailOrder = pickedOrder ?? linkedOrder ?? null;
  const setDetailOrder = (order: Order | null) => {
    setPickedOrder(order);
    if (linkedOrderId) setSearchParams({}, { replace: true });
  };
  // Detail + riwayat status diambil terpisah; sementara memuat, tampilkan data dari daftar.
  const detailQuery = useOrderDetail(detailOrder?.id);
  const orderDetail = detailQuery.data?.id === detailOrder?.id ? detailQuery.data : undefined;
  const [rejectingOrder, setRejectingOrder] = useState<Order | null>(null);
  const [rejectForm] = Form.useForm<RejectFormValues>();

  const changeView = (value: OrderView) => {
    setView(value);
    setStatus(undefined);
    setPage(1);
  };

  const changeStatus = (value: OrderStatus | undefined) => {
    setStatus(value);
    setPage(1);
  };

  const openRejectModal = (order: Order) => {
    rejectForm.resetFields();
    setRejectingOrder(order);
  };

  const closeRejectModal = () => setRejectingOrder(null);

  const handleRejectSubmit = async ({ reason }: RejectFormValues) => {
    if (!rejectingOrder) return;
    await rejectOrder.mutateAsync({ id: rejectingOrder.id, reason });
    closeRejectModal();
  };

  // Id pesanan yang tombol aksinya sedang loading.
  const busyId = [acceptOrder, shipOrder].find((mutation) => mutation.isPending)?.variables;

  // Pesanan yang sedang dikonfirmasi penerimaannya oleh dapur.
  const [receivingOrder, setReceivingOrder] = useState<Order | null>(null);

  return {
    page,
    setPage,
    view,
    changeView,
    status,
    changeStatus,
    ordersQuery,
    detailOrder,
    setDetailOrder,
    orderDetail,
    isLoadingDetail: detailQuery.isLoading,
    acceptOrder,
    shipOrder,
    busyId,
    receivingOrder,
    openReceiveModal: setReceivingOrder,
    closeReceiveModal: () => setReceivingOrder(null),
    rejectingOrder,
    rejectForm,
    openRejectModal,
    closeRejectModal,
    handleRejectSubmit,
    isRejecting: rejectOrder.isPending,
  };
}
