import { useQueryClient } from "@tanstack/react-query";
import { masterSatuanService } from "../service/master-satuan";
import type { CreateMasterSatuanPayload, MasterSatuanListParams, UpdateMasterSatuanPayload } from "../service/master-satuan/model";
import { useApiMutation, useApiQuery } from "./useHook";

const masterSatuanKey = (params: MasterSatuanListParams) => ["master-satuan", params] as const;

export function useMasterSatuanList(params: MasterSatuanListParams = {}) {
  return useApiQuery(masterSatuanKey(params), () => masterSatuanService.getAll(params));
}

export function useCreateMasterSatuan() {
  const queryClient = useQueryClient();
  return useApiMutation((payload: CreateMasterSatuanPayload) => masterSatuanService.create(payload), {
    successMessage: "Satuan berhasil ditambahkan",
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["master-satuan"] }),
  });
}

export function useUpdateMasterSatuan() {
  const queryClient = useQueryClient();
  return useApiMutation(({ id, payload }: { id: string; payload: UpdateMasterSatuanPayload }) => masterSatuanService.update(id, payload), {
    successMessage: "Satuan berhasil diperbarui",
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["master-satuan"] }),
  });
}

export function useDeleteMasterSatuan() {
  const queryClient = useQueryClient();
  return useApiMutation((id: string) => masterSatuanService.remove(id), {
    successMessage: "Satuan berhasil dihapus",
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["master-satuan"] }),
  });
}
