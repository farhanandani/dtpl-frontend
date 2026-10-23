import { api } from "../../lib/request";
import type { ApiSuccess } from "../../lib/api-envelope";
import {
  addStockPayloadSchema,
  catalogStockPayloadSchema,
  createProductPayloadSchema,
  lowStockThresholdPayloadSchema,
  paginatedMyProductsSchema,
  paginatedProductsSchema,
  paginatedStockMovementsSchema,
  productSchema,
  updateProductPayloadSchema,
  type AddStockPayload,
  type CatalogListParams,
  type CatalogStockPayload,
  type CreateProductPayload,
  type LowStockThresholdPayload,
  type PaginatedMyProducts,
  type PaginatedProducts,
  type PaginatedStockMovements,
  type Product,
  type ProductListParams,
  type StockHistoryParams,
  type UpdateProductPayload,
} from "./model";

export const productService = {
  // Produk milik tengkulak yang sedang login.
  async getMine(params: ProductListParams = {}): Promise<PaginatedMyProducts> {
    const response = await api.get<ApiSuccess<PaginatedMyProducts>>("/products/mine", { params });
    return paginatedMyProductsSchema.parse(response.data.data);
  },

  async getCatalog(params: CatalogListParams = {}): Promise<PaginatedProducts> {
    const response = await api.get<ApiSuccess<PaginatedProducts>>("/catalog", { params });
    return paginatedProductsSchema.parse(response.data.data);
  },

  // Detail produk untuk dapur, hanya produk yang tampil di katalog.
  async getCatalogProduct(id: string): Promise<Product> {
    const response = await api.get<ApiSuccess<Product>>(`/catalog/${id}`);
    return productSchema.parse(response.data.data);
  },

  async create(payload: CreateProductPayload): Promise<Product> {
    const validPayload = createProductPayloadSchema.parse(payload);
    const response = await api.post<ApiSuccess<Product>>("/products", validPayload);
    return productSchema.parse(response.data.data);
  },

  async update(id: string, payload: UpdateProductPayload): Promise<Product> {
    const validPayload = updateProductPayloadSchema.parse(payload);
    const response = await api.patch<ApiSuccess<Product>>(`/products/${id}`, validPayload);
    return productSchema.parse(response.data.data);
  },

  async setVisibility(id: string, isVisible: boolean): Promise<Product> {
    const response = await api.patch<ApiSuccess<Product>>(`/products/${id}/visibility`, { isVisible });
    return productSchema.parse(response.data.data);
  },

  // Stok masuk dari hasil panen, tercatat di riwayat stok.
  async addStock(id: string, payload: AddStockPayload): Promise<Product> {
    const validPayload = addStockPayloadSchema.parse(payload);
    const response = await api.post<ApiSuccess<Product>>(`/products/${id}/stock`, validPayload);
    return productSchema.parse(response.data.data);
  },

  async setLowStockThreshold(id: string, payload: LowStockThresholdPayload): Promise<Product> {
    const validPayload = lowStockThresholdPayloadSchema.parse(payload);
    const response = await api.patch<ApiSuccess<Product>>(`/products/${id}/low-stock-threshold`, validPayload);
    return productSchema.parse(response.data.data);
  },

  async setCatalogStock(id: string, payload: CatalogStockPayload): Promise<Product> {
    const validPayload = catalogStockPayloadSchema.parse(payload);
    const response = await api.patch<ApiSuccess<Product>>(`/products/${id}/catalog-stock`, validPayload);
    return productSchema.parse(response.data.data);
  },

  // Riwayat perubahan stok satu produk, terbaru dulu.
  async getStockHistory(id: string, params: StockHistoryParams = {}): Promise<PaginatedStockMovements> {
    const response = await api.get<ApiSuccess<PaginatedStockMovements>>(`/products/${id}/stock-history`, { params });
    return paginatedStockMovementsSchema.parse(response.data.data);
  },
};
