import { z } from "zod";
import { satuanTypeSchema } from "../master-satuan/model";

export const productPhotoSchema = z.object({
  id: z.string(),
  // Presigned URL dari storage, langsung dipakai untuk <img src>.
  url: z.string(),
});
export type ProductPhoto = z.infer<typeof productPhotoSchema>;

export const productSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable().optional(),
  // Backend kirim flattened, bukan objek kategori/satuan/tengkulak lengkap.
  masterKategoriId: z.string(),
  masterKategoriName: z.string(),
  masterKategoriIcon: z.string(),
  masterSatuanId: z.string(),
  masterSatuanName: z.string(),
  masterSatuanSymbol: z.string(),
  masterSatuanType: satuanTypeSchema,
  // Wajib diisi kalau satuannya turunan: berapa gram untuk 1 satuan.
  gramPerUnit: z.number().nullable().optional(),
  price: z.number(),
  // Satu stok per produk.
  stock: z.number(),
  // Tampil di katalog dapur atau disembunyikan.
  isVisible: z.boolean(),
  photos: z.array(productPhotoSchema).default([]),
  tengkulakId: z.string(),
  tengkulakName: z.string(),
  tengkulakAddress: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Product = z.infer<typeof productSchema>;

export const MAX_PRODUCT_PHOTOS = 3;
export const MAX_PRODUCT_PHOTO_BYTES = 2 * 1024 * 1024;

// Tengkulak pemilik produk diambil backend dari user yang login.
export const createProductPayloadSchema = z.object({
  name: z.string().min(1),
  masterKategoriId: z.string(),
  masterSatuanId: z.string(),
  gramPerUnit: z.number().positive().optional(),
  price: z.number().positive(),
  stock: z.number().int().min(0),
  description: z.string().optional(),
  isVisible: z.boolean(),
  // Id dari POST /files (upload dulu satu per satu), maks. 3 foto.
  photoFileIds: z.array(z.string()).max(MAX_PRODUCT_PHOTOS),
});
export type CreateProductPayload = z.infer<typeof createProductPayloadSchema>;

export const addStockPayloadSchema = z.object({
  quantity: z.number().int().positive(),
});
export type AddStockPayload = z.infer<typeof addStockPayloadSchema>;

export const paginationMetaSchema = z.object({
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
});

export const paginatedProductsSchema = z.object({
  items: z.array(productSchema),
  meta: paginationMetaSchema,
});
export type PaginatedProducts = z.infer<typeof paginatedProductsSchema>;

export interface ProductListParams {
  page?: number;
  limit?: number;
}

// Katalog cuma berisi produk yang isVisible = true, dari semua tengkulak.
export interface CatalogListParams {
  page?: number;
  limit?: number;
  // Cari di nama produk, nama kategori, dan deskripsi.
  search?: string;
  masterKategoriId?: string;
  // true: cuma produk dari tengkulak yang terhubung ke dapur pemanggil.
  onlyMyKitchen?: boolean;
}
