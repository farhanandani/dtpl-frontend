import { api } from "../../lib/request";
import type { ApiSuccess } from "../../lib/api-envelope";
import {
  createMasterSubKategoriPayloadSchema,
  masterSubKategoriSchema,
  paginatedMasterSubKategoriSchema,
  updateMasterSubKategoriPayloadSchema,
  type CreateMasterSubKategoriPayload,
  type MasterSubKategori,
  type MasterSubKategoriListParams,
  type PaginatedMasterSubKategori,
  type UpdateMasterSubKategoriPayload,
} from "./model";

export const masterSubKategoriService = {
  async getAll(params: MasterSubKategoriListParams = {}): Promise<PaginatedMasterSubKategori> {
    const response = await api.get<ApiSuccess<PaginatedMasterSubKategori>>("/master-sub-kategori", { params });
    return paginatedMasterSubKategoriSchema.parse(response.data.data);
  },

  async create(payload: CreateMasterSubKategoriPayload): Promise<MasterSubKategori> {
    const validPayload = createMasterSubKategoriPayloadSchema.parse(payload);
    const response = await api.post<ApiSuccess<MasterSubKategori>>("/master-sub-kategori", validPayload);
    return masterSubKategoriSchema.parse(response.data.data);
  },

  async update(id: string, payload: UpdateMasterSubKategoriPayload): Promise<MasterSubKategori> {
    const validPayload = updateMasterSubKategoriPayloadSchema.parse(payload);
    const response = await api.patch<ApiSuccess<MasterSubKategori>>(`/master-sub-kategori/${id}`, validPayload);
    return masterSubKategoriSchema.parse(response.data.data);
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/master-sub-kategori/${id}`);
  },
};
