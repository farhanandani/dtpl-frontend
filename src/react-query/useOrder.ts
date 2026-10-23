import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { orderService } from "../service/order";
import type { CompleteOrderPayload, CreateOrderPayload, OrderListParams } from "../service/order/model";
import { useApiMutation, useApiQuery } from "./useHook";

const ordersKey = (params: OrderListParams) => ["orders", params] as const;

// Stok produk ikut berubah waktu pesanan dibuat/ditolak, jadi katalog & produk ikut di-refresh.
const invalidateOrdersAndProducts = (queryClient: QueryClient) =>
  Promise.all([queryClient.invalidateQueries({ queryKey: ["orders"] }), queryClient.invalidateQueries({ queryKey: ["products"] })]);

export function useOrders(params: OrderListParams = {}) {
  return useApiQuery(ordersKey(params), () => orderService.getAll(params));
}

// Ikut ter-refresh saat status berubah karena key-nya diawali "orders".
export function useOrderDetail(id: string | undefined) {
  return useApiQuery(["orders", "detail", id], () => orderService.getById(id!), { enabled: Boolean(id) });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useApiMutation((payload: CreateOrderPayload) => orderService.create(payload), {
    onSuccess: () => invalidateOrdersAndProducts(queryClient),
  });
}

export function useAcceptOrder() {
  const queryClient = useQueryClient();
  return useApiMutation((id: string) => orderService.accept(id), {
    successMessage: "Pesanan diterima, status Diproses",
    onSuccess: () => invalidateOrdersAndProducts(queryClient),
  });
}

export function useRejectOrder() {
  const queryClient = useQueryClient();
  return useApiMutation(({ id, reason }: { id: string; reason: string }) => orderService.reject(id, { reason }), {
    successMessage: "Pesanan ditolak",
    onSuccess: () => invalidateOrdersAndProducts(queryClient),
  });
}

export function useShipOrder() {
  const queryClient = useQueryClient();
  return useApiMutation((id: string) => orderService.ship(id), {
    successMessage: "Pesanan ditandai Dikirim",
    onSuccess: () => invalidateOrdersAndProducts(queryClient),
  });
}

export function useCompleteOrder() {
  const queryClient = useQueryClient();
  return useApiMutation(({ id, ...payload }: { id: string } & CompleteOrderPayload) => orderService.complete(id, payload), {
    successMessage: "Pesanan selesai",
    onSuccess: () => invalidateOrdersAndProducts(queryClient),
  });
}
