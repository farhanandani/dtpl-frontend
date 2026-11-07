import { z } from "zod";
import { satuanTypeSchema } from "../master-satuan/model";
import { paginationMetaSchema, productPhotoSchema } from "../product/model";

// GET /catalog/public — katalog untuk pengunjung yang belum login (landing page).
// Sengaja lebih sempit dari productSchema: tanpa alamat tengkulak, stok gudang,
// batas stok minimum, maupun tarif biaya layanan.
export const publicCatalogItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  masterKategoriName: z.string(),
  masterKategoriIcon: z.string(),
  masterSatuanName: z.string(),
  masterSatuanSymbol: z.string(),
  masterSatuanType: satuanTypeSchema,
  gramPerUnit: z.number().nullable(),
  // Harga jual tengkulak, BELUM termasuk biaya layanan dapur.
  price: z.number(),
  // Jumlah yang ditawarkan di katalog (catalogStock ?? stock).
  stock: z.number(),
  // Presigned URL yang berlaku 1 jam.
  photos: z.array(productPhotoSchema),
  tengkulakName: z.string(),
});
export type PublicCatalogItem = z.infer<typeof publicCatalogItemSchema>;

export const paginatedPublicCatalogSchema = z.object({
  items: z.array(publicCatalogItemSchema),
  meta: paginationMetaSchema,
});
export type PaginatedPublicCatalog = z.infer<typeof paginatedPublicCatalogSchema>;

export interface PublicCatalogParams {
  page?: number;
  // Maks. 100 (dibatasi backend).
  limit?: number;
  inStock?: boolean;
}
