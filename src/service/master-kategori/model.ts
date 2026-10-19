import { z } from "zod";

export const masterKategoriSchema = z.object({
  id: z.string(),
  name: z.string(),
  // Backend kadang kirim undefined (bukan null) kalau deskripsi gak diisi, jadi toleransikan dua-duanya.
  description: z.string().nullable().optional(),
  icon: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type MasterKategori = z.infer<typeof masterKategoriSchema>;

export const createMasterKategoriPayloadSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  icon: z.string().min(1),
});
export type CreateMasterKategoriPayload = z.infer<typeof createMasterKategoriPayloadSchema>;

export const updateMasterKategoriPayloadSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  icon: z.string().min(1).optional(),
});
export type UpdateMasterKategoriPayload = z.infer<typeof updateMasterKategoriPayloadSchema>;

export const paginationMetaSchema = z.object({
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
});

export const paginatedMasterKategoriSchema = z.object({
  items: z.array(masterKategoriSchema),
  meta: paginationMetaSchema,
});
export type PaginatedMasterKategori = z.infer<typeof paginatedMasterKategoriSchema>;

export interface MasterKategoriListParams {
  page?: number;
  limit?: number;
}
