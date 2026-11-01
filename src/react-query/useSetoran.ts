import { useQueryClient } from "@tanstack/react-query";
import { setoranService } from "../service/setoran";
import type { SetoranListParams, TandaiTransferPayload } from "../service/setoran/model";
import { useApiMutation, useApiQuery } from "./useHook";

const setoranKey = (params: SetoranListParams) => ["setoran", params] as const;

export function useSetoranList(params: SetoranListParams = {}) {
  return useApiQuery(setoranKey(params), () => setoranService.getAll(params));
}

// Ringkasan pendapatan memuat total setoran terutang, jadi ikut di-refresh.
export function useTandaiTransferSetoran() {
  const queryClient = useQueryClient();
  return useApiMutation(
    ({ setoranId, ...payload }: { setoranId: string } & TandaiTransferPayload) => setoranService.tandaiTransfer(setoranId, payload),
    {
      successMessage: "Setoran ditandai sudah ditransfer",
      onSuccess: () =>
        Promise.all([
          queryClient.invalidateQueries({ queryKey: ["setoran"] }),
          queryClient.invalidateQueries({ queryKey: ["biaya-layanan", "pendapatan"] }),
        ]),
    },
  );
}
