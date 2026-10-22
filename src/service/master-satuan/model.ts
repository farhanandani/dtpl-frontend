import { z } from "zod";

// Baku: satuan standar (kg, liter). Turunan: satuan non-standar (ikat, butir) yang
// waktu dipakai di produk wajib diisi konversinya ke gram oleh tengkulak.
export const satuanTypeSchema = z.enum(["baku", "turunan"]);
export type SatuanType = z.infer<typeof satuanTypeSchema>;

export const masterSatuanSchema = z.object({
  id: z.string(),
  name: z.string(),
  symbol: z.string(),
  // Default supaya tetap jalan dengan backend yang belum kirim field ini.
  type: satuanTypeSchema.default("baku"),
  // Backend kadang kirim undefined (bukan null) kalau deskripsi gak diisi, jadi toleransikan dua-duanya.
  description: z.string().nullable().optional(),
  // Jumlah produk yang memakai satuan ini. > 0 berarti jenis satuan sudah tidak bisa diubah.
  productCount: z.number().default(0),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type MasterSatuan = z.infer<typeof masterSatuanSchema>;

export const createMasterSatuanPayloadSchema = z.object({
  name: z.string().min(1),
  symbol: z.string().min(1),
  type: satuanTypeSchema,
  description: z.string().optional(),
});
export type CreateMasterSatuanPayload = z.infer<typeof createMasterSatuanPayloadSchema>;

export const updateMasterSatuanPayloadSchema = z.object({
  name: z.string().min(1).optional(),
  symbol: z.string().min(1).optional(),
  // Backend menolak perubahan jenis kalau satuan sudah dipakai produk.
  type: satuanTypeSchema.optional(),
  description: z.string().optional(),
});
export type UpdateMasterSatuanPayload = z.infer<typeof updateMasterSatuanPayloadSchema>;

export const paginationMetaSchema = z.object({
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
});

export const paginatedMasterSatuanSchema = z.object({
  items: z.array(masterSatuanSchema),
  meta: paginationMetaSchema,
});
export type PaginatedMasterSatuan = z.infer<typeof paginatedMasterSatuanSchema>;

export interface MasterSatuanListParams {
  page?: number;
  limit?: number;
}
