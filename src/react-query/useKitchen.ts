import { useQueryClient } from "@tanstack/react-query";
import { kitchenService } from "../service/kitchen";
import type { CreateKitchenPayload, KitchenListParams, UpdateKitchenPayload } from "../service/kitchen/model";
import { useApiMutation, useApiQuery } from "./useHook";

const kitchensKey = (params: KitchenListParams) => ["kitchens", params] as const;

export function useKitchens(params: KitchenListParams = {}, options?: { enabled?: boolean }) {
  return useApiQuery(kitchensKey(params), () => kitchenService.getAll(params), options);
}

export function useAvailableKepalaDapur() {
  return useApiQuery(["kitchens", "available-kepala-dapur"], () => kitchenService.getAvailableKepalaDapur());
}

export function useCreateKitchen() {
  const queryClient = useQueryClient();
  return useApiMutation((payload: CreateKitchenPayload) => kitchenService.create(payload), {
    successMessage: "Dapur berhasil ditambahkan",
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["kitchens"] }),
  });
}

export function useUpdateKitchen() {
  const queryClient = useQueryClient();
  return useApiMutation(({ id, payload }: { id: string; payload: UpdateKitchenPayload }) => kitchenService.update(id, payload), {
    successMessage: "Dapur berhasil diperbarui",
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["kitchens"] }),
  });
}

export function useDeleteKitchen() {
  const queryClient = useQueryClient();
  return useApiMutation((id: string) => kitchenService.remove(id), {
    successMessage: "Dapur berhasil dihapus",
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["kitchens"] }),
  });
}
