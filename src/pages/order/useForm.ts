import { useState } from "react";
import { Form } from "antd";
import { useAcceptOrder, useCompleteOrder, useOrders, useRejectOrder, useShipOrder } from "../../react-query/useOrder";
import type { Order } from "../../service/order/model";

export interface RejectFormValues {
  reason: string;
}

export function useForm() {
  const [page, setPage] = useState(1);
  const ordersQuery = useOrders({ page, limit: 10 });
  const acceptOrder = useAcceptOrder();
  const rejectOrder = useRejectOrder();
  const shipOrder = useShipOrder();
  const completeOrder = useCompleteOrder();

  const [detailOrder, setDetailOrder] = useState<Order | null>(null);
  const [rejectingOrder, setRejectingOrder] = useState<Order | null>(null);
  const [rejectForm] = Form.useForm<RejectFormValues>();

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
  const busyId = [acceptOrder, shipOrder, completeOrder].find((mutation) => mutation.isPending)?.variables;

  return {
    page,
    setPage,
    ordersQuery,
    detailOrder,
    setDetailOrder,
    acceptOrder,
    shipOrder,
    completeOrder,
    busyId,
    rejectingOrder,
    rejectForm,
    openRejectModal,
    closeRejectModal,
    handleRejectSubmit,
    isRejecting: rejectOrder.isPending,
  };
}
