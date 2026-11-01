import { useQueryClient } from "@tanstack/react-query";
import { biayaLayananService } from "../service/biaya-layanan";
import type {
  BiayaLayananListParams,
  BiayaLayananPayload,
  PendapatanParams,
  UpdateBiayaLayananPayload,
} from "../service/biaya-layanan/model";
import { useApiMutation, useApiQuery } from "./useHook";

const biayaLayananKey = (params: BiayaLayananListParams) => ["biaya-layanan", params] as const;

// Mengubah aturan mengubah harga bruto di katalog dan pratinjau total, jadi katalog
// (key "products") ikut di-refresh. Pesanan yang sudah ada tidak terpengaruh: tarifnya
// dibekukan di pesanan.
const invalidateBiayaLayanan = (queryClient: ReturnType<typeof useQueryClient>) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: ["biaya-layanan"] }),
    queryClient.invalidateQueries({ queryKey: ["products"] }),
  ]);

export function useBiayaLayananList(params: BiayaLayananListParams = {}) {
  return useApiQuery(biayaLayananKey(params), () => biayaLayananService.getAll(params));
}

export function useCreateBiayaLayanan() {
  const queryClient = useQueryClient();
  return useApiMutation((payload: BiayaLayananPayload) => biayaLayananService.create(payload), {
    successMessage: "Aturan biaya layanan berhasil ditambahkan",
    onSuccess: () => invalidateBiayaLayanan(queryClient),
  });
}

export function useUpdateBiayaLayanan() {
  const queryClient = useQueryClient();
  return useApiMutation(
    ({ ruleId, payload }: { ruleId: string; payload: UpdateBiayaLayananPayload }) => biayaLayananService.update(ruleId, payload),
    {
      successMessage: "Aturan biaya layanan berhasil diperbarui",
      onSuccess: () => invalidateBiayaLayanan(queryClient),
    },
  );
}

export function useSetBiayaLayananStatus() {
  const queryClient = useQueryClient();
  return useApiMutation(({ ruleId, isActive }: { ruleId: string; isActive: boolean }) => biayaLayananService.setStatus(ruleId, isActive), {
    onSuccess: () => invalidateBiayaLayanan(queryClient),
  });
}

export function useDeleteBiayaLayanan() {
  const queryClient = useQueryClient();
  return useApiMutation((ruleId: string) => biayaLayananService.remove(ruleId), {
    successMessage: "Aturan biaya layanan berhasil dihapus",
    onSuccess: () => invalidateBiayaLayanan(queryClient),
  });
}

export function usePendapatan(params: PendapatanParams = {}) {
  return useApiQuery(["biaya-layanan", "pendapatan", params], () => biayaLayananService.getPendapatan(params));
}

// Tarif yang berlaku untuk dapur pemanggil. /catalog sudah membawa tarifnya per produk,
// jadi hook ini hanya untuk kebutuhan di luar konteks katalog (mis. jalur tender).
export function useTarifBerlaku(enabled = true) {
  return useApiQuery(["biaya-layanan", "berlaku"], () => biayaLayananService.getBerlaku(), { enabled });
}
