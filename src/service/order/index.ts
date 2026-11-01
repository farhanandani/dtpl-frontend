import { api } from "../../lib/request";
import type { ApiSuccess } from "../../lib/api-envelope";
import {
  completeOrderPayloadSchema,
  createOrderPayloadSchema,
  orderDetailSchema,
  orderSchema,
  paginatedOrdersSchema,
  rejectOrderPayloadSchema,
  type CompleteOrderPayload,
  type CreateOrderPayload,
  type Order,
  type OrderDetail,
  type OrderListParams,
  type PaginatedOrders,
  type RejectOrderPayload,
} from "./model";

// Alur status: menunggu -> (tengkulak terima) diproses -> (dapur bayar tagihan prabayar)
// -> (tengkulak kirim) dikirim -> (dapur konfirmasi) selesai.
// Dari menunggu, tengkulak juga bisa tolak -> ditolak.
// Tagihan prabayar lahir bersamaan dengan `accept`, dan `ship` ditolak 400 selama tagihan
// itu belum lunas — jadi gerbangnya ada di backend, tombolnya cuma ikut.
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

  // Ditolak 400 kalau tagihan prabayar pesanan ini belum lunas.
  async ship(id: string): Promise<Order> {
    const response = await api.patch<ApiSuccess<Order>>(`/orders/${id}/ship`);
    return orderSchema.parse(response.data.data);
  },

  async complete(id: string, payload: CompleteOrderPayload): Promise<Order> {
    const validPayload = completeOrderPayloadSchema.parse(payload);
    const response = await api.patch<ApiSuccess<Order>>(`/orders/${id}/complete`, validPayload);
    return orderSchema.parse(response.data.data);
  },
};
