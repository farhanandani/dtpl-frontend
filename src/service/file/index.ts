import { api } from "../../lib/request";
import type { ApiSuccess } from "../../lib/api-envelope";
import {
  fileItemSchema,
  paginatedFilesSchema,
  type FileItem,
  type FileListParams,
  type PaginatedFiles,
} from "./model";

export const fileService = {
  async upload(file: File): Promise<FileItem> {
    const formData = new FormData();
    formData.append("file", file);

    // Jangan set header Content-Type manual — axios/browser yang otomatis
    // menentukan boundary multipart yang benar kalau body-nya FormData.
    const response = await api.post<ApiSuccess<FileItem>>("/files", formData);
    return fileItemSchema.parse(response.data.data);
  },

  async getAll(params: FileListParams = {}): Promise<PaginatedFiles> {
    const response = await api.get<ApiSuccess<PaginatedFiles>>("/files", { params });
    return paginatedFilesSchema.parse(response.data.data);
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/files/${id}`);
  },
};
