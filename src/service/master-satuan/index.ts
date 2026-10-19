import { api } from "../../lib/request";
import type { ApiSuccess } from "../../lib/api-envelope";
import {
  createMasterSatuanPayloadSchema,
  masterSatuanSchema,
  paginatedMasterSatuanSchema,
  updateMasterSatuanPayloadSchema,
  type CreateMasterSatuanPayload,
  type MasterSatuan,
  type MasterSatuanListParams,
  type PaginatedMasterSatuan,
  type UpdateMasterSatuanPayload,
} from "./model";

export const masterSatuanService = {
  async getAll(params: MasterSatuanListParams = {}): Promise<PaginatedMasterSatuan> {
    const response = await api.get<ApiSuccess<PaginatedMasterSatuan>>("/master-satuan", { params });
    return paginatedMasterSatuanSchema.parse(response.data.data);
  },

  async create(payload: CreateMasterSatuanPayload): Promise<MasterSatuan> {
    const validPayload = createMasterSatuanPayloadSchema.parse(payload);
    const response = await api.post<ApiSuccess<MasterSatuan>>("/master-satuan", validPayload);
    return masterSatuanSchema.parse(response.data.data);
  },

  async update(id: string, payload: UpdateMasterSatuanPayload): Promise<MasterSatuan> {
    const validPayload = updateMasterSatuanPayloadSchema.parse(payload);
    const response = await api.patch<ApiSuccess<MasterSatuan>>(`/master-satuan/${id}`, validPayload);
    return masterSatuanSchema.parse(response.data.data);
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/master-satuan/${id}`);
  },
};
