import { api } from "../../lib/request";
import type { ApiSuccess } from "../../lib/api-envelope";
import {
  addStockPayloadSchema,
  createProductPayloadSchema,
  paginatedProductsSchema,
  productSchema,
  type AddStockPayload,
  type CatalogListParams,
  type CreateProductPayload,
  type PaginatedProducts,
  type Product,
  type ProductListParams,
} from "./model";

export const productService = {
  // Produk milik tengkulak yang sedang login.
  async getMine(params: ProductListParams = {}): Promise<PaginatedProducts> {
    const response = await api.get<ApiSuccess<PaginatedProducts>>("/products/mine", { params });
    return paginatedProductsSchema.parse(response.data.data);
  },

  async getCatalog(params: CatalogListParams = {}): Promise<PaginatedProducts> {
    const response = await api.get<ApiSuccess<PaginatedProducts>>("/catalog", { params });
    return paginatedProductsSchema.parse(response.data.data);
  },

  async create(payload: CreateProductPayload): Promise<Product> {
    const validPayload = createProductPayloadSchema.parse(payload);
    const response = await api.post<ApiSuccess<Product>>("/products", validPayload);
    return productSchema.parse(response.data.data);
  },

  async setVisibility(id: string, isVisible: boolean): Promise<Product> {
    const response = await api.patch<ApiSuccess<Product>>(`/products/${id}/visibility`, { isVisible });
    return productSchema.parse(response.data.data);
  },

  async addStock(id: string, payload: AddStockPayload): Promise<Product> {
    const validPayload = addStockPayloadSchema.parse(payload);
    const response = await api.post<ApiSuccess<Product>>(`/products/${id}/stock`, validPayload);
    return productSchema.parse(response.data.data);
  },
};
