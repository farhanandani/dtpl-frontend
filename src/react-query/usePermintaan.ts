import { keepPreviousData, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { penawaranService, permintaanService } from "../service/permintaan";
import type {
  CancelPermintaanPayload,
  PenawaranListParams,
  PenawaranPayload,
  PermintaanListParams,
  PermintaanPayload,
  UpdatePenawaranPayload,
} from "../service/permintaan/model";
import { useApiMutation, useApiQuery } from "./useHook";

// Permintaan, penawaran, dan pesanan saling memengaruhi (memilih penawaran membentuk pesanan).
const invalidateTender = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: ["permintaan"] }),
    queryClient.invalidateQueries({ queryKey: ["penawaran"] }),
    queryClient.invalidateQueries({ queryKey: ["orders"] }),
  ]);

export function usePermintaanList(params: PermintaanListParams = {}) {
  return useApiQuery(["permintaan", params], () => permintaanService.getAll(params), { placeholderData: keepPreviousData });
}

export function useOfferComparison(id: string | undefined) {
  return useApiQuery(["permintaan", "penawaran", id], () => permintaanService.getOffers(id!), { enabled: Boolean(id) });
}

export function useCreatePermintaan() {
  const queryClient = useQueryClient();
  return useApiMutation((payload: PermintaanPayload) => permintaanService.create(payload), {
    successMessage: "Permintaan dibuka, tengkulak sudah bisa menawar",
    onSuccess: () => invalidateTender(queryClient),
  });
}

export function useUpdatePermintaan() {
  const queryClient = useQueryClient();
  return useApiMutation(({ id, ...payload }: { id: string } & PermintaanPayload) => permintaanService.update(id, payload), {
    successMessage: "Permintaan diperbarui",
    onSuccess: () => invalidateTender(queryClient),
  });
}

export function useCancelPermintaan() {
  const queryClient = useQueryClient();
  return useApiMutation(({ id, ...payload }: { id: string } & CancelPermintaanPayload) => permintaanService.cancel(id, payload), {
    successMessage: "Permintaan dibatalkan",
    onSuccess: () => invalidateTender(queryClient),
  });
}

export function useSelectOffer() {
  const queryClient = useQueryClient();
  return useApiMutation(
    ({ permintaanId, penawaranId }: { permintaanId: string; penawaranId: string }) => permintaanService.selectOffer(permintaanId, penawaranId),
    { onSuccess: () => invalidateTender(queryClient) },
  );
}

export function useMyPenawaran(params: PenawaranListParams = {}) {
  return useApiQuery(["penawaran", "mine", params], () => penawaranService.getMine(params), { placeholderData: keepPreviousData });
}

export function useCreatePenawaran() {
  const queryClient = useQueryClient();
  return useApiMutation((payload: PenawaranPayload) => penawaranService.create(payload), {
    successMessage: "Penawaran terkirim ke dapur",
    onSuccess: () => invalidateTender(queryClient),
  });
}

export function useUpdatePenawaran() {
  const queryClient = useQueryClient();
  return useApiMutation(({ id, ...payload }: { id: string } & UpdatePenawaranPayload) => penawaranService.update(id, payload), {
    successMessage: "Penawaran direvisi",
    onSuccess: () => invalidateTender(queryClient),
  });
}

export function useWithdrawPenawaran() {
  const queryClient = useQueryClient();
  return useApiMutation((id: string) => penawaranService.withdraw(id), {
    successMessage: "Penawaran ditarik",
    onSuccess: () => invalidateTender(queryClient),
  });
}
