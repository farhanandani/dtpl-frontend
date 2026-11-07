import { api } from "../../lib/request";
import type { ApiSuccess } from "../../lib/api-envelope";
import { paginatedPublicCatalogSchema, type PaginatedPublicCatalog, type PublicCatalogParams } from "./model";

export const publicCatalogService = {
  // Tanpa login. Dibatasi backend 60 permintaan/menit per IP.
  async getAll(params: PublicCatalogParams = {}): Promise<PaginatedPublicCatalog> {
    const response = await api.get<ApiSuccess<PaginatedPublicCatalog>>("/catalog/public", { params });
    return paginatedPublicCatalogSchema.parse(response.data.data);
  },
};
