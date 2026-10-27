import { api } from "../../lib/request";
import type { ApiSuccess } from "../../lib/api-envelope";
import {
  disputeDetailSchema,
  disputeMessagePayloadSchema,
  disputeResolutionPayloadSchema,
  escalateDisputePayloadSchema,
  openDisputePayloadSchema,
  paginatedDisputesSchema,
  type DisputeDetail,
  type DisputeListParams,
  type DisputeMessagePayload,
  type DisputeResolutionPayload,
  type EscalateDisputePayload,
  type OpenDisputePayload,
  type PaginatedDisputes,
} from "./model";

// Pihak sengketa: Akuntan Dapur dan tengkulak. Kepala Dapur hanya melihat.
// Superadmin hanya melihat dan memutus sengketa yang sudah dieskalasi.
// Semua aksi mengembalikan detail sengketa terbaru.
export const disputeService = {
  async getAll(params: DisputeListParams = {}): Promise<PaginatedDisputes> {
    const response = await api.get<ApiSuccess<PaginatedDisputes>>("/disputes", { params });
    return paginatedDisputesSchema.parse(response.data.data);
  },

  async getById(id: string): Promise<DisputeDetail> {
    const response = await api.get<ApiSuccess<DisputeDetail>>(`/disputes/${id}`);
    return disputeDetailSchema.parse(response.data.data);
  },

  async open(payload: OpenDisputePayload): Promise<DisputeDetail> {
    const validPayload = openDisputePayloadSchema.parse(payload);
    const response = await api.post<ApiSuccess<DisputeDetail>>("/disputes", validPayload);
    return disputeDetailSchema.parse(response.data.data);
  },

  async postMessage(id: string, payload: DisputeMessagePayload): Promise<DisputeDetail> {
    const validPayload = disputeMessagePayloadSchema.parse(payload);
    const response = await api.post<ApiSuccess<DisputeDetail>>(`/disputes/${id}/messages`, validPayload);
    return disputeDetailSchema.parse(response.data.data);
  },

  // Menggantikan usulan yang masih menunggu.
  async propose(id: string, payload: DisputeResolutionPayload): Promise<DisputeDetail> {
    const validPayload = disputeResolutionPayloadSchema.parse(payload);
    const response = await api.post<ApiSuccess<DisputeDetail>>(`/disputes/${id}/proposals`, validPayload);
    return disputeDetailSchema.parse(response.data.data);
  },

  // Hanya pihak lawan dari pengusul. Disetujui = sengketa selesai.
  async approveProposal(id: string, entryId: string): Promise<DisputeDetail> {
    const response = await api.patch<ApiSuccess<DisputeDetail>>(`/disputes/${id}/proposals/${entryId}/approve`);
    return disputeDetailSchema.parse(response.data.data);
  },

  async rejectProposal(id: string, entryId: string): Promise<DisputeDetail> {
    const response = await api.patch<ApiSuccess<DisputeDetail>>(`/disputes/${id}/proposals/${entryId}/reject`);
    return disputeDetailSchema.parse(response.data.data);
  },

  async escalate(id: string, payload: EscalateDisputePayload): Promise<DisputeDetail> {
    const validPayload = escalateDisputePayloadSchema.parse(payload);
    const response = await api.patch<ApiSuccess<DisputeDetail>>(`/disputes/${id}/escalate`, validPayload);
    return disputeDetailSchema.parse(response.data.data);
  },

  // Superadmin, hanya untuk sengketa berstatus eskalasi.
  async decide(id: string, payload: DisputeResolutionPayload): Promise<DisputeDetail> {
    const validPayload = disputeResolutionPayloadSchema.parse(payload);
    const response = await api.patch<ApiSuccess<DisputeDetail>>(`/disputes/${id}/decide`, validPayload);
    return disputeDetailSchema.parse(response.data.data);
  },
};
