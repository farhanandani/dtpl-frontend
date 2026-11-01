import { api } from "../../lib/request";
import type { ApiSuccess } from "../../lib/api-envelope";
import {
  paginatedSetoranSchema,
  setoranSchema,
  tandaiTransferPayloadSchema,
  type PaginatedSetoran,
  type Setoran,
  type SetoranListParams,
  type TandaiTransferPayload,
} from "./model";

// Hanya Superadmin: transfernya dilakukan manual di luar sistem.
export const setoranService = {
  async getAll(params: SetoranListParams = {}): Promise<PaginatedSetoran> {
    const response = await api.get<ApiSuccess<PaginatedSetoran>>("/payments/setoran", { params });
    return paginatedSetoranSchema.parse(response.data.data);
  },

  // Ditolak 409 kalau setoran sudah pernah ditandai.
  async tandaiTransfer(setoranId: string, payload: TandaiTransferPayload = {}): Promise<Setoran> {
    const validPayload = tandaiTransferPayloadSchema.parse(payload);
    const response = await api.patch<ApiSuccess<Setoran>>(`/payments/setoran/${setoranId}/tandai-transfer`, validPayload);
    return setoranSchema.parse(response.data.data);
  },
};
