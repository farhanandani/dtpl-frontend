import { api } from "../../lib/request";
import type { ApiSuccess } from "../../lib/api-envelope";
import {
  cancelPermintaanPayloadSchema,
  offerComparisonSchema,
  paginatedMyPenawaranSchema,
  paginatedPermintaanSchema,
  penawaranPayloadSchema,
  penawaranSchema,
  permintaanPayloadSchema,
  permintaanSchema,
  selectOfferResultSchema,
  updatePenawaranPayloadSchema,
  type CancelPermintaanPayload,
  type OfferComparison,
  type PaginatedMyPenawaran,
  type PaginatedPermintaan,
  type Penawaran,
  type PenawaranListParams,
  type PenawaranPayload,
  type Permintaan,
  type PermintaanListParams,
  type PermintaanPayload,
  type SelectOfferResult,
  type UpdatePenawaranPayload,
} from "./model";

// Permintaan kebutuhan dapur (SCM#37). Ubah/batal hanya selama belum ada penawaran.
export const permintaanService = {
  async getAll(params: PermintaanListParams = {}): Promise<PaginatedPermintaan> {
    const response = await api.get<ApiSuccess<PaginatedPermintaan>>("/permintaan", { params });
    return paginatedPermintaanSchema.parse(response.data.data);
  },

  async getById(id: string): Promise<Permintaan> {
    const response = await api.get<ApiSuccess<Permintaan>>(`/permintaan/${id}`);
    return permintaanSchema.parse(response.data.data);
  },

  async create(payload: PermintaanPayload): Promise<Permintaan> {
    const validPayload = permintaanPayloadSchema.parse(payload);
    const response = await api.post<ApiSuccess<Permintaan>>("/permintaan", validPayload);
    return permintaanSchema.parse(response.data.data);
  },

  async update(id: string, payload: PermintaanPayload): Promise<Permintaan> {
    const validPayload = permintaanPayloadSchema.parse(payload);
    const response = await api.patch<ApiSuccess<Permintaan>>(`/permintaan/${id}`, validPayload);
    return permintaanSchema.parse(response.data.data);
  },

  async cancel(id: string, payload: CancelPermintaanPayload): Promise<Permintaan> {
    const validPayload = cancelPermintaanPayloadSchema.parse(payload);
    const response = await api.patch<ApiSuccess<Permintaan>>(`/permintaan/${id}/cancel`, validPayload);
    return permintaanSchema.parse(response.data.data);
  },

  async getOffers(id: string): Promise<OfferComparison> {
    const response = await api.get<ApiSuccess<OfferComparison>>(`/permintaan/${id}/penawaran`);
    return offerComparisonSchema.parse(response.data.data);
  },

  // Penawaran lain otomatis ditolak dan pesanan terbentuk.
  async selectOffer(id: string, penawaranId: string): Promise<SelectOfferResult> {
    const response = await api.patch<ApiSuccess<SelectOfferResult>>(`/permintaan/${id}/penawaran/${penawaranId}/select`);
    return selectOfferResultSchema.parse(response.data.data);
  },
};

// Penawaran tengkulak (SCM#38). Satu penawaran aktif per permintaan; revisi/tarik selama permintaan terbuka.
export const penawaranService = {
  async getMine(params: PenawaranListParams = {}): Promise<PaginatedMyPenawaran> {
    const response = await api.get<ApiSuccess<PaginatedMyPenawaran>>("/penawaran", { params });
    return paginatedMyPenawaranSchema.parse(response.data.data);
  },

  async create(payload: PenawaranPayload): Promise<Penawaran> {
    const validPayload = penawaranPayloadSchema.parse(payload);
    const response = await api.post<ApiSuccess<Penawaran>>("/penawaran", validPayload);
    return penawaranSchema.parse(response.data.data);
  },

  async update(id: string, payload: UpdatePenawaranPayload): Promise<Penawaran> {
    const validPayload = updatePenawaranPayloadSchema.parse(payload);
    const response = await api.patch<ApiSuccess<Penawaran>>(`/penawaran/${id}`, validPayload);
    return penawaranSchema.parse(response.data.data);
  },

  async withdraw(id: string): Promise<Penawaran> {
    const response = await api.patch<ApiSuccess<Penawaran>>(`/penawaran/${id}/withdraw`);
    return penawaranSchema.parse(response.data.data);
  },
};
