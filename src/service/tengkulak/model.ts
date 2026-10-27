import { z } from "zod";
import { kitchenRefSchema } from "../auth/model";

export const tengkulakSchema = z.object({
  id: z.string(),
  name: z.string(),
  businessType: z.string(),
  phone: z.string(),
  address: z.string(),
  postalCode: z.string(),
  email: z.string().nullable().optional(),
  // true kalau tengkulak ini punya akun login (user role tengkulak).
  hasAccount: z.boolean(),
  // Satu tengkulak bisa melayani beberapa dapur.
  kitchens: z.array(kitchenRefSchema),
  // Jumlah produk yang tampil di katalog.
  catalogProductCount: z.number().default(0),
  // false = belum terhubung ke dapur pemanggil (muncul saat mencari di semua tengkulak).
  linkedToMyKitchen: z.boolean().default(true),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Tengkulak = z.infer<typeof tengkulakSchema>;

export const PHONE_PATTERN = /^\d{10,12}$/;
export const POSTAL_CODE_PATTERN = /^\d{5}$/;

// Backend otomatis menghubungkan tengkulak baru ke dapur milik Akuntan Dapur yang membuat.
// createAccount = true: backend buat user role tengkulak + kirim link aktivasi (email wajib).
export const createTengkulakPayloadSchema = z.object({
  name: z.string().min(1),
  businessType: z.string().min(1),
  phone: z.string().regex(PHONE_PATTERN),
  postalCode: z.string().regex(POSTAL_CODE_PATTERN),
  address: z.string().min(1),
  email: z.email().optional(),
  createAccount: z.boolean(),
});
export type CreateTengkulakPayload = z.infer<typeof createTengkulakPayloadSchema>;

export const paginationMetaSchema = z.object({
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
});

export const paginatedTengkulakSchema = z.object({
  items: z.array(tengkulakSchema),
  meta: paginationMetaSchema,
});
export type PaginatedTengkulak = z.infer<typeof paginatedTengkulakSchema>;

// dapur_saya: tengkulak yang terhubung ke dapur pemanggil. semua: semua tengkulak di PanenHub.
export type TengkulakScope = "dapur_saya" | "semua";
export type TengkulakSort = "terbaru" | "nama";

export interface TengkulakListParams {
  page?: number;
  limit?: number;
  // Cocokkan nama, jenis usaha, alamat, kode pos, nomor HP, atau nama produk di katalog.
  search?: string;
  // Hanya tengkulak yang punya produk di katalog dengan kategori ini.
  masterKategoriId?: string;
  // Bawaan backend: dapur_saya.
  scope?: TengkulakScope;
  // Bawaan backend: terbaru.
  sort?: TengkulakSort;
}
