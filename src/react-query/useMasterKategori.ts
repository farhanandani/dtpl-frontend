import { useQueryClient } from "@tanstack/react-query";
import { masterKategoriService } from "../service/master-kategori";
import type { CreateMasterKategoriPayload, MasterKategoriListParams, UpdateMasterKategoriPayload } from "../service/master-kategori/model";
import { useApiMutation, useApiQuery } from "./useHook";

const masterKategoriKey = (params: MasterKategoriListParams) => ["master-kategori", params] as const;

export function useMasterKategoriList(params: MasterKategoriListParams = {}) {
  return useApiQuery(masterKategoriKey(params), () => masterKategoriService.getAll(params));
}

export function useCreateMasterKategori() {
  const queryClient = useQueryClient();
  return useApiMutation((payload: CreateMasterKategoriPayload) => masterKategoriService.create(payload), {
    successMessage: "Kategori berhasil ditambahkan",
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["master-kategori"] }),
  });
}

export function useUpdateMasterKategori() {
  const queryClient = useQueryClient();
  return useApiMutation(({ id, payload }: { id: string; payload: UpdateMasterKategoriPayload }) => masterKategoriService.update(id, payload), {
    successMessage: "Kategori berhasil diperbarui",
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["master-kategori"] }),
  });
}

export function useDeleteMasterKategori() {
  const queryClient = useQueryClient();
  return useApiMutation((id: string) => masterKategoriService.remove(id), {
    successMessage: "Kategori berhasil dihapus",
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["master-kategori"] }),
  });
}
