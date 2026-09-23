import { useQueryClient } from "@tanstack/react-query";
import { fileService } from "../service/file";
import type { FileListParams } from "../service/file/model";
import { useApiMutation, useApiQuery } from "./useHook";

const filesKey = (params: FileListParams) => ["files", params] as const;

export function useGetFiles(params: FileListParams = {}) {
  return useApiQuery(filesKey(params), () => fileService.getAll(params));
}

export function useUploadFile() {
  const queryClient = useQueryClient();
  return useApiMutation((file: File) => fileService.upload(file), {
    successMessage: "File berhasil diupload",
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["files"] }),
  });
}

export function useDeleteFile() {
  const queryClient = useQueryClient();
  return useApiMutation((id: string) => fileService.remove(id), {
    successMessage: "File berhasil dihapus",
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["files"] }),
  });
}
