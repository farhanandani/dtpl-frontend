import { z } from "zod";

export const fileItemSchema = z.object({
  id: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  fileName: z.string(),
  originalFileName: z.string(),
  extension: z.string(),
  bucket: z.string(),
  objectKey: z.string(),
  mimeType: z.string(),
  size: z.string(),
  uploadedBy: z.string().nullable(),
});
export type FileItem = z.infer<typeof fileItemSchema>;

// List item-nya sama seperti FileItem, cuma nambah viewUrl/downloadUrl (presigned URL,
// berlaku sementara) — jadi tinggal langsung dipakai untuk <img src> atau link unduh.
export const fileListItemSchema = fileItemSchema.extend({
  viewUrl: z.string(),
  downloadUrl: z.string(),
});
export type FileListItem = z.infer<typeof fileListItemSchema>;

export const paginationMetaSchema = z.object({
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
});

export const paginatedFilesSchema = z.object({
  items: z.array(fileListItemSchema),
  meta: paginationMetaSchema,
});
export type PaginatedFiles = z.infer<typeof paginatedFilesSchema>;

export interface FileListParams {
  page?: number;
  limit?: number;
}
