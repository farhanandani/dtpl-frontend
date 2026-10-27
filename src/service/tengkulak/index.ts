import { z } from "zod";
import { api } from "../../lib/request";
import type { ApiSuccess } from "../../lib/api-envelope";
import {
  createTengkulakPayloadSchema,
  paginatedTengkulakSchema,
  tengkulakSchema,
  updateTengkulakPayloadSchema,
  type CreateTengkulakPayload,
  type PaginatedTengkulak,
  type Tengkulak,
  type TengkulakListParams,
  type UpdateTengkulakPayload,
} from "./model";

export const tengkulakService = {
  async getAll(params: TengkulakListParams = {}): Promise<PaginatedTengkulak> {
    const response = await api.get<ApiSuccess<PaginatedTengkulak>>("/tengkulak", { params });
    return paginatedTengkulakSchema.parse(response.data.data);
  },

  // Area operasional unik dari tengkulak yang terlihat pemanggil, untuk pilihan filter.
  async getAreas(): Promise<string[]> {
    const response = await api.get<ApiSuccess<string[]>>("/tengkulak/areas");
    return z.array(z.string()).parse(response.data.data);
  },

  // Cek nomor HP sudah terdaftar (di dapur mana pun). null kalau belum ada.
  async lookupByPhone(phone: string): Promise<Tengkulak | null> {
    const response = await api.get<ApiSuccess<Tengkulak | null>>("/tengkulak/lookup", { params: { phone } });
    return tengkulakSchema.nullable().parse(response.data.data);
  },

  async create(payload: CreateTengkulakPayload): Promise<Tengkulak> {
    const validPayload = createTengkulakPayloadSchema.parse(payload);
    const response = await api.post<ApiSuccess<Tengkulak>>("/tengkulak", validPayload);
    return tengkulakSchema.parse(response.data.data);
  },

  async update(id: string, payload: UpdateTengkulakPayload): Promise<Tengkulak> {
    const validPayload = updateTengkulakPayloadSchema.parse(payload);
    const response = await api.patch<ApiSuccess<Tengkulak>>(`/tengkulak/${id}`, validPayload);
    return tengkulakSchema.parse(response.data.data);
  },

  // Hubungkan tengkulak yang sudah terdaftar di dapur lain ke dapur pemanggil.
  async linkToMyKitchen(id: string): Promise<Tengkulak> {
    const response = await api.post<ApiSuccess<Tengkulak>>(`/tengkulak/${id}/link-kitchen`);
    return tengkulakSchema.parse(response.data.data);
  },
};
