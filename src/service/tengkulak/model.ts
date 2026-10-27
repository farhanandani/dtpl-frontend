import { z } from "zod";
import { kitchenRefSchema } from "../auth/model";
import { userStatusSchema } from "../kitchen/model";

export const tengkulakSchema = z.object({
  id: z.string(),
  name: z.string(),
  businessType: z.string(),
  phone: z.string(),
  address: z.string(),
  postalCode: z.string(),
  email: z.string().nullable().optional(),
  // Wilayah yang dilayani, teks bebas dipisah koma, mis. "Bogor, Depok".
  operationalArea: z.string().nullable().optional(),
  // true kalau tengkulak ini punya akun login (user role tengkulak).
  hasAccount: z.boolean(),
  // Status akun login; null = tidak punya akun.
  accountStatus: userStatusSchema.nullable().default(null),
  // Satu tengkulak bisa melayani beberapa dapur. Untuk Akuntan/Kepala Dapur, backend hanya mengirim dapurnya sendiri.
  kitchens: z.array(kitchenRefSchema),
  // Jumlah produk yang tampil di katalog.
  catalogProductCount: z.number().default(0),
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
  operationalArea: z.string().max(255).optional(),
  createAccount: z.boolean(),
});
export type CreateTengkulakPayload = z.infer<typeof createTengkulakPayloadSchema>;

// Kalau tengkulak punya akun login, backend ikut mengubah nama & email akunnya.
// operationalArea "" = dikosongkan.
export const updateTengkulakPayloadSchema = createTengkulakPayloadSchema.omit({ createAccount: true }).partial();
export type UpdateTengkulakPayload = z.infer<typeof updateTengkulakPayloadSchema>;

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

// Superadmin: semua tengkulak. Akuntan/Kepala Dapur: yang terhubung ke dapur pemanggil.
export interface TengkulakListParams {
  page?: number;
  limit?: number;
  // Cocokkan nama tengkulak.
  search?: string;
  // Cocokkan area operasional.
  area?: string;
}
