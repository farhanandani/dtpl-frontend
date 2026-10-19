import { z } from "zod";

export const masterSatuanSchema = z.object({
  id: z.string(),
  name: z.string(),
  symbol: z.string(),
  // Backend kadang kirim undefined (bukan null) kalau deskripsi gak diisi, jadi toleransikan dua-duanya.
  description: z.string().nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type MasterSatuan = z.infer<typeof masterSatuanSchema>;

export const createMasterSatuanPayloadSchema = z.object({
  name: z.string().min(1),
  symbol: z.string().min(1),
  description: z.string().optional(),
});
export type CreateMasterSatuanPayload = z.infer<typeof createMasterSatuanPayloadSchema>;

export const updateMasterSatuanPayloadSchema = z.object({
  name: z.string().min(1).optional(),
  symbol: z.string().min(1).optional(),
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
