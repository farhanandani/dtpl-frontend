import { api } from "../../lib/request";
import type { ApiSuccess } from "../../lib/api-envelope";
import {
  availableKepalaDapurSchema,
  createKitchenPayloadSchema,
  kitchenSchema,
  paginatedKitchensSchema,
  updateKitchenPayloadSchema,
  type AvailableKepalaDapur,
  type CreateKitchenPayload,
  type Kitchen,
  type KitchenListParams,
  type PaginatedKitchens,
  type UpdateKitchenPayload,
} from "./model";

export const kitchenService = {
  async getAll(params: KitchenListParams = {}): Promise<PaginatedKitchens> {
    const response = await api.get<ApiSuccess<PaginatedKitchens>>("/kitchen", { params });
    return paginatedKitchensSchema.parse(response.data.data);
  },

  async getAvailableKepalaDapur(): Promise<AvailableKepalaDapur> {
    const response = await api.get<ApiSuccess<AvailableKepalaDapur>>("/kitchen/available-kepala-dapur");
    return availableKepalaDapurSchema.parse(response.data.data);
  },

  async create(payload: CreateKitchenPayload): Promise<Kitchen> {
    const validPayload = createKitchenPayloadSchema.parse(payload);
    const response = await api.post<ApiSuccess<Kitchen>>("/kitchen", validPayload);
    return kitchenSchema.parse(response.data.data);
  },

  async update(id: string, payload: UpdateKitchenPayload): Promise<Kitchen> {
    const validPayload = updateKitchenPayloadSchema.parse(payload);
    const response = await api.patch<ApiSuccess<Kitchen>>(`/kitchen/${id}`, validPayload);
    return kitchenSchema.parse(response.data.data);
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/kitchen/${id}`);
  },
};
