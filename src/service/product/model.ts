import { z } from "zod";
import { satuanTypeSchema } from "../master-satuan/model";
import { tarifBiayaLayananSchema } from "../biaya-layanan/tarif";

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
  // Di /catalog (dapur) ini HARGA BRUTO: harga jual tengkulak yang sudah termasuk biaya
  // layanan, supaya dapur tidak terkejut saat membayar. Di /products (tengkulak) tetap
  // harga jual aslinya.
  price: z.number(),
  // Dua field di bawah hanya dikirim di /catalog, tidak ada di /products.
  // Harga jual tengkulak yang sebenarnya. TIDAK ditampilkan ke dapur (biaya layanan
  // tidak dirinci); hanya dipakai untuk menghitung total pesanan lewat hitungTotalPesanan.
  basePrice: z.number().optional(),
  // Tarif yang berlaku untuk dapur pemanggil; null kalau tidak ada aturan aktif.
  tarifBiayaLayanan: tarifBiayaLayananSchema.nullable().optional(),
  // Tengkulak: stok gudang. Dapur (katalog): jumlah yang bisa dipesan.
  stock: z.number(),
  // Jumlah yang ditawarkan di katalog; null = seluruh stok. Hanya dikirim ke tengkulak pemilik.
  catalogStock: z.number().nullable().optional(),
  // Yang bisa dipesan dapur (catalogStock ?? stock). Hanya dikirim ke tengkulak pemilik.
  availableStock: z.number().optional(),
  // Batas stok minimum yang diatur tengkulak; null = tanpa peringatan.
  lowStockThreshold: z.number().nullable().optional(),
  // true kalau stok di bawah batas minimum.
  isLowStock: z.boolean().default(false),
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
  lowStockThreshold: z.number().int().min(0).optional(),
  isVisible: z.boolean(),
  // Id dari POST /files (upload dulu satu per satu), maks. 3 foto.
  photoFileIds: z.array(z.string()).max(MAX_PRODUCT_PHOTOS),
});
export type CreateProductPayload = z.infer<typeof createProductPayloadSchema>;

// Stok tidak diubah lewat sini (pakai tambah stok). photoFileIds menggantikan semua foto, urutannya = urutan tampil.
export const updateProductPayloadSchema = createProductPayloadSchema
  .omit({ stock: true })
  .partial()
  .extend({
    // null = matikan peringatan stok menipis.
    lowStockThreshold: z.number().int().min(0).nullable().optional(),
  });
export type UpdateProductPayload = z.infer<typeof updateProductPayloadSchema>;

export const addStockPayloadSchema = z.object({
  quantity: z.number().int().positive(),
  // Mis. "Panen kebun blok A". Tercatat di riwayat stok.
  note: z.string().max(255).optional(),
});
export type AddStockPayload = z.infer<typeof addStockPayloadSchema>;

export const lowStockThresholdPayloadSchema = z.object({
  // null = matikan peringatan stok menipis.
  lowStockThreshold: z.number().int().min(0).nullable(),
});
export type LowStockThresholdPayload = z.infer<typeof lowStockThresholdPayloadSchema>;

export const catalogStockPayloadSchema = z.object({
  // null = seluruh stok ditawarkan di katalog.
  catalogStock: z.number().int().min(0).nullable(),
});
export type CatalogStockPayload = z.infer<typeof catalogStockPayloadSchema>;

export const stockMovementTypeSchema = z.enum(["stok_awal", "panen", "pesanan", "pesanan_ditolak"]);
export type StockMovementType = z.infer<typeof stockMovementTypeSchema>;

export const stockMovementSchema = z.object({
  id: z.string(),
  type: stockMovementTypeSchema,
  // Positif = stok bertambah, negatif = berkurang.
  quantity: z.number(),
  stockAfter: z.number(),
  note: z.string().nullable(),
  orderId: z.string().nullable(),
  orderNumber: z.string().nullable(),
  kitchenName: z.string().nullable(),
  createdAt: z.string(),
});
export type StockMovement = z.infer<typeof stockMovementSchema>;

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

// GET /products/mine juga mengirim ringkasan dari semua produk (bukan cuma halaman ini).
export const paginatedMyProductsSchema = paginatedProductsSchema.extend({
  summary: z.object({ lowStockCount: z.number(), outOfStockCount: z.number() }).default({ lowStockCount: 0, outOfStockCount: 0 }),
});
export type PaginatedMyProducts = z.infer<typeof paginatedMyProductsSchema>;

export const paginatedStockMovementsSchema = z.object({
  items: z.array(stockMovementSchema),
  meta: paginationMetaSchema,
});
export type PaginatedStockMovements = z.infer<typeof paginatedStockMovementsSchema>;

export interface ProductListParams {
  page?: number;
  limit?: number;
  // true: hanya produk yang stoknya di bawah batas minimum.
  lowStock?: boolean;
}

export interface StockHistoryParams {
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
  // true: hanya produk yang masih bisa dipesan.
  inStock?: boolean;
}
