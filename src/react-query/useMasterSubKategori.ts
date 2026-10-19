import { useQueryClient } from "@tanstack/react-query";
import { masterSubKategoriService } from "../service/master-sub-kategori";
import type { CreateMasterSubKategoriPayload, MasterSubKategoriListParams, UpdateMasterSubKategoriPayload } from "../service/master-sub-kategori/model";
import { useApiMutation, useApiQuery } from "./useHook";

const masterSubKategoriKey = (params: MasterSubKategoriListParams) => ["master-sub-kategori", params] as const;

export function useMasterSubKategoriList(params: MasterSubKategoriListParams = {}) {
  return useApiQuery(masterSubKategoriKey(params), () => masterSubKategoriService.getAll(params));
}

export function useCreateMasterSubKategori() {
  const queryClient = useQueryClient();
  return useApiMutation((payload: CreateMasterSubKategoriPayload) => masterSubKategoriService.create(payload), {
    successMessage: "Sub kategori berhasil ditambahkan",
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["master-sub-kategori"] }),
  });
}

export function useUpdateMasterSubKategori() {
  const queryClient = useQueryClient();
  return useApiMutation(
    ({ id, payload }: { id: string; payload: UpdateMasterSubKategoriPayload }) => masterSubKategoriService.update(id, payload),
    {
      successMessage: "Sub kategori berhasil diperbarui",
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["master-sub-kategori"] }),
    },
  );
}

export function useDeleteMasterSubKategori() {
  const queryClient = useQueryClient();
  return useApiMutation((id: string) => masterSubKategoriService.remove(id), {
    successMessage: "Sub kategori berhasil dihapus",
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["master-sub-kategori"] }),
  });
}
