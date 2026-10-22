import { api } from "../../lib/request";
import type { ApiSuccess } from "../../lib/api-envelope";
import {
  createOrderPayloadSchema,
  orderDetailSchema,
  orderSchema,
  paginatedOrdersSchema,
  rejectOrderPayloadSchema,
  type CreateOrderPayload,
  type Order,
  type OrderDetail,
  type OrderListParams,
  type PaginatedOrders,
  type RejectOrderPayload,
} from "./model";

// Alur status: menunggu -> (tengkulak terima) diproses -> (tengkulak kirim) dikirim -> (dapur konfirmasi) selesai.
// Dari menunggu, tengkulak juga bisa tolak -> ditolak.
export const orderService = {
  async getAll(params: OrderListParams = {}): Promise<PaginatedOrders> {
    const response = await api.get<ApiSuccess<PaginatedOrders>>("/orders", { params });
    return paginatedOrdersSchema.parse(response.data.data);
  },

  async getById(id: string): Promise<OrderDetail> {
    const response = await api.get<ApiSuccess<OrderDetail>>(`/orders/${id}`);
    return orderDetailSchema.parse(response.data.data);
  },

  async create(payload: CreateOrderPayload): Promise<Order> {
    const validPayload = createOrderPayloadSchema.parse(payload);
    const response = await api.post<ApiSuccess<Order>>("/orders", validPayload);
    return orderSchema.parse(response.data.data);
  },

  async accept(id: string): Promise<Order> {
    const response = await api.patch<ApiSuccess<Order>>(`/orders/${id}/accept`);
    return orderSchema.parse(response.data.data);
  },

  async reject(id: string, payload: RejectOrderPayload): Promise<Order> {
    const validPayload = rejectOrderPayloadSchema.parse(payload);
    const response = await api.patch<ApiSuccess<Order>>(`/orders/${id}/reject`, validPayload);
    return orderSchema.parse(response.data.data);
  },

  async ship(id: string): Promise<Order> {
    const response = await api.patch<ApiSuccess<Order>>(`/orders/${id}/ship`);
    return orderSchema.parse(response.data.data);
  },

  async complete(id: string): Promise<Order> {
    const response = await api.patch<ApiSuccess<Order>>(`/orders/${id}/complete`);
    return orderSchema.parse(response.data.data);
  },
};
