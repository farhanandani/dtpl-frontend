import { z } from "zod";

export const masterSubKategoriSchema = z.object({
  id: z.string(),
  name: z.string(),
  // Backend kadang kirim undefined (bukan null) kalau deskripsi gak diisi, jadi toleransikan dua-duanya.
  description: z.string().nullable().optional(),
  icon: z.string(),
  // Backend kirim flattened, bukan objek kategori lengkap.
  masterKategoriId: z.string(),
  masterKategoriName: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type MasterSubKategori = z.infer<typeof masterSubKategoriSchema>;

export const createMasterSubKategoriPayloadSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  icon: z.string().min(1),
  masterKategoriId: z.string(),
});
export type CreateMasterSubKategoriPayload = z.infer<typeof createMasterSubKategoriPayloadSchema>;

export const updateMasterSubKategoriPayloadSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  icon: z.string().min(1).optional(),
  masterKategoriId: z.string().optional(),
});
export type UpdateMasterSubKategoriPayload = z.infer<typeof updateMasterSubKategoriPayloadSchema>;

export const paginationMetaSchema = z.object({
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
});

export const paginatedMasterSubKategoriSchema = z.object({
  items: z.array(masterSubKategoriSchema),
  meta: paginationMetaSchema,
});
export type PaginatedMasterSubKategori = z.infer<typeof paginatedMasterSubKategoriSchema>;

export interface MasterSubKategoriListParams {
  page?: number;
  limit?: number;
  masterKategoriId?: string;
}
