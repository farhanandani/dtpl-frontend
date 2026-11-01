import { api } from "../../lib/request";
import type { ApiSuccess } from "../../lib/api-envelope";
import {
  biayaLayananPayloadSchema,
  biayaLayananRuleSchema,
  paginatedBiayaLayananSchema,
  pendapatanSchema,
  setStatusBiayaLayananPayloadSchema,
  tarifBerlakuSchema,
  updateBiayaLayananPayloadSchema,
  type BiayaLayananListParams,
  type BiayaLayananPayload,
  type BiayaLayananRule,
  type PaginatedBiayaLayanan,
  type Pendapatan,
  type PendapatanParams,
  type TarifBerlaku,
  type UpdateBiayaLayananPayload,
} from "./model";

// Aturan biaya layanan platform. Pengelolaan dan laporan pendapatan hanya Superadmin;
// satu-satunya endpoint untuk dapur adalah getBerlaku.
export const biayaLayananService = {
  async getAll(params: BiayaLayananListParams = {}): Promise<PaginatedBiayaLayanan> {
    const response = await api.get<ApiSuccess<PaginatedBiayaLayanan>>("/biaya-layanan", { params });
    return paginatedBiayaLayananSchema.parse(response.data.data);
  },

  async getById(ruleId: string): Promise<BiayaLayananRule> {
    const response = await api.get<ApiSuccess<BiayaLayananRule>>(`/biaya-layanan/${ruleId}`);
    return biayaLayananRuleSchema.parse(response.data.data);
  },

  async create(payload: BiayaLayananPayload): Promise<BiayaLayananRule> {
    const validPayload = biayaLayananPayloadSchema.parse(payload);
    const response = await api.post<ApiSuccess<BiayaLayananRule>>("/biaya-layanan", validPayload);
    return biayaLayananRuleSchema.parse(response.data.data);
  },

  async update(ruleId: string, payload: UpdateBiayaLayananPayload): Promise<BiayaLayananRule> {
    const validPayload = updateBiayaLayananPayloadSchema.parse(payload);
    const response = await api.patch<ApiSuccess<BiayaLayananRule>>(`/biaya-layanan/${ruleId}`, validPayload);
    return biayaLayananRuleSchema.parse(response.data.data);
  },

  async setStatus(ruleId: string, isActive: boolean): Promise<BiayaLayananRule> {
    const validPayload = setStatusBiayaLayananPayloadSchema.parse({ isActive });
    const response = await api.patch<ApiSuccess<BiayaLayananRule>>(`/biaya-layanan/${ruleId}/status`, validPayload);
    return biayaLayananRuleSchema.parse(response.data.data);
  },

  // Ditolak 409 kalau aturan sudah dipakai pesanan.
  async remove(ruleId: string): Promise<void> {
    await api.delete(`/biaya-layanan/${ruleId}`);
  },

  async getPendapatan(params: PendapatanParams = {}): Promise<Pendapatan> {
    const response = await api.get<ApiSuccess<Pendapatan>>("/biaya-layanan/pendapatan", { params });
    return pendapatanSchema.parse(response.data.data);
  },

  async getBerlaku(): Promise<TarifBerlaku> {
    const response = await api.get<ApiSuccess<TarifBerlaku>>("/biaya-layanan/berlaku");
    return tarifBerlakuSchema.parse(response.data.data);
  },
};
