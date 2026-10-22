import { z } from "zod";

export const orderStatusSchema = z.enum(["menunggu", "diproses", "dikirim", "selesai", "ditolak"]);

export const orderSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  status: orderStatusSchema,
  // Backend kirim flattened, bukan objek dapur/tengkulak/produk lengkap.
  kitchenId: z.string(),
  kitchenName: z.string(),
  tengkulakId: z.string(),
  tengkulakName: z.string(),
  productId: z.string(),
  productName: z.string(),
  satuanSymbol: z.string(),
  // Berat 1 satuan dalam gram, hanya untuk satuan turunan (null untuk satuan baku).
  gramPerUnit: z.number().nullable().optional(),
  quantity: z.number(),
  // Harga dikunci saat pesanan dibuat.
  unitPrice: z.number(),
  totalPrice: z.number(),
  deliveryDate: z.string(),
  note: z.string().nullable().optional(),
  rejectionReason: z.string().nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Order = z.infer<typeof orderSchema>;

// Dapur diambil backend dari Akuntan Dapur yang login. Stok produk langsung berkurang,
// dan dikembalikan kalau pesanan ditolak.
export const createOrderPayloadSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive(),
  // YYYY-MM-DD, tidak boleh sebelum hari ini.
  deliveryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  note: z.string().optional(),
});
export type CreateOrderPayload = z.infer<typeof createOrderPayloadSchema>;

export const rejectOrderPayloadSchema = z.object({
  reason: z.string().min(1),
});
export type RejectOrderPayload = z.infer<typeof rejectOrderPayloadSchema>;

export const paginationMetaSchema = z.object({
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
});

export const paginatedOrdersSchema = z.object({
  items: z.array(orderSchema),
  meta: paginationMetaSchema,
});
export type PaginatedOrders = z.infer<typeof paginatedOrdersSchema>;

// Backend membatasi sesuai pemanggil: dapur lihat pesanan dapurnya, tengkulak lihat pesanan masuk ke dia.
// Urutan terbaru dulu.
export interface OrderListParams {
  page?: number;
  limit?: number;
}
