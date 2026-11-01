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

// Tagihan QRIS prabayar: terbit saat tengkulak menerima pesanan, dan harus lunas sebelum
// tengkulak boleh mengirim barang.
// Alur status: menunggu_pembayaran -> lunas; atau batal. Status `ditahan` hanya ada pada
// tagihan warisan alur pascabayar (dulu ditahan selama sengketa belum selesai).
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
  // tidak ada yang tersimpan saat gagal. Kode bisa diterbitkan ulang berkali-kali dan
  // nominalnya tidak pernah berubah; penerbitan kode TIDAK lagi menutup jalur sengketa.
  // Ditolak 409 kalau tagihannya sudah lunas atau bernilai nol.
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
