import { api } from "../../lib/request";
import type { ApiSuccess } from "../../lib/api-envelope";
import {
  batalkanTagihanPayloadSchema,
  paginatedTagihanSchema,
  tagihanSchema,
  type BatalkanTagihanPayload,
  type PaginatedTagihan,
  type Tagihan,
  type TagihanListParams,
} from "./model";

// Tagihan QRIS atas pesanan yang sudah selesai.
// Alur status: ditahan (masih ada sengketa) -> menunggu_pembayaran -> lunas; atau batal.
export const tagihanService = {
  async getAll(params: TagihanListParams = {}): Promise<PaginatedTagihan> {
    const response = await api.get<ApiSuccess<PaginatedTagihan>>("/payments/tagihan", { params });
    return paginatedTagihanSchema.parse(response.data.data);
  },

  async getById(invoiceId: string): Promise<Tagihan> {
    const response = await api.get<ApiSuccess<Tagihan>>(`/payments/tagihan/${invoiceId}`);
    return tagihanSchema.parse(response.data.data);
  },

  // Hanya akuntan_dapur. Bisa gagal 503 kalau gateway bermasalah — aman diulang,
  // tidak ada yang tersimpan saat gagal. Setelah kode terbit, sengketa baru atas
  // pesanan itu tidak bisa diajukan lagi.
  async terbitkanLink(invoiceId: string): Promise<Tagihan> {
    const response = await api.post<ApiSuccess<Tagihan>>(`/payments/tagihan/${invoiceId}/link`);
    return tagihanSchema.parse(response.data.data);
  },

  // Hanya Superadmin, dan hanya selama tagihan belum lunas.
  async batalkan(invoiceId: string, payload: BatalkanTagihanPayload = {}): Promise<Tagihan> {
    const validPayload = batalkanTagihanPayloadSchema.parse(payload);
    const response = await api.patch<ApiSuccess<Tagihan>>(`/payments/tagihan/${invoiceId}/batal`, validPayload);
    return tagihanSchema.parse(response.data.data);
  },
};
