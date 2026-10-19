import { api } from "../../lib/request";
import type { ApiSuccess } from "../../lib/api-envelope";
import {
  createMasterKategoriPayloadSchema,
  masterKategoriSchema,
  paginatedMasterKategoriSchema,
  updateMasterKategoriPayloadSchema,
  type CreateMasterKategoriPayload,
  type MasterKategori,
  type MasterKategoriListParams,
  type PaginatedMasterKategori,
  type UpdateMasterKategoriPayload,
} from "./model";

export const masterKategoriService = {
  async getAll(params: MasterKategoriListParams = {}): Promise<PaginatedMasterKategori> {
    const response = await api.get<ApiSuccess<PaginatedMasterKategori>>("/master-kategori", { params });
    return paginatedMasterKategoriSchema.parse(response.data.data);
  },

  async create(payload: CreateMasterKategoriPayload): Promise<MasterKategori> {
    const validPayload = createMasterKategoriPayloadSchema.parse(payload);
    const response = await api.post<ApiSuccess<MasterKategori>>("/master-kategori", validPayload);
    return masterKategoriSchema.parse(response.data.data);
  },

  async update(id: string, payload: UpdateMasterKategoriPayload): Promise<MasterKategori> {
    const validPayload = updateMasterKategoriPayloadSchema.parse(payload);
    const response = await api.patch<ApiSuccess<MasterKategori>>(`/master-kategori/${id}`, validPayload);
    return masterKategoriSchema.parse(response.data.data);
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/master-kategori/${id}`);
  },
};
