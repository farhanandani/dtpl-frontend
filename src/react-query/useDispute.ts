import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { disputeService } from "../service/dispute";
import type {
  DisputeListParams,
  DisputeMessagePayload,
  DisputeResolutionPayload,
  EscalateDisputePayload,
  OpenDisputePayload,
} from "../service/dispute/model";
import { useApiMutation, useApiQuery } from "./useHook";

// Koreksi nilai mengubah nilai akhir pesanan, dan setiap aksi memicu notifikasi baru.
// Tagihan prabayar sudah beku, jadi koreksinya mendarat di saldo kredit dapur — bukan
// menurunkan tagihan — dan saldo itu ikut di-refresh.
const invalidateDisputes = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: ["disputes"] }),
    queryClient.invalidateQueries({ queryKey: ["orders"] }),
    queryClient.invalidateQueries({ queryKey: ["notifications"] }),
    queryClient.invalidateQueries({ queryKey: ["kredit"] }),
  ]);

export function useDisputes(params: DisputeListParams = {}, enabled = true) {
  return useApiQuery(["disputes", params], () => disputeService.getAll(params), { enabled });
}

// Ikut ter-refresh setelah setiap aksi karena key-nya diawali "disputes".
export function useDisputeDetail(id: string | undefined) {
  return useApiQuery(["disputes", "detail", id], () => disputeService.getById(id!), { enabled: Boolean(id) });
}

export function useOpenDispute() {
  const queryClient = useQueryClient();
  return useApiMutation((payload: OpenDisputePayload) => disputeService.open(payload), {
    successMessage: "Sengketa diajukan",
    onSuccess: () => invalidateDisputes(queryClient),
  });
}

export function usePostDisputeMessage() {
  const queryClient = useQueryClient();
  return useApiMutation(({ id, ...payload }: { id: string } & DisputeMessagePayload) => disputeService.postMessage(id, payload), {
    onSuccess: () => invalidateDisputes(queryClient),
  });
}

export function useProposeDispute() {
  const queryClient = useQueryClient();
  return useApiMutation(({ id, ...payload }: { id: string } & DisputeResolutionPayload) => disputeService.propose(id, payload), {
    successMessage: "Usulan penyelesaian dikirim",
    onSuccess: () => invalidateDisputes(queryClient),
  });
}

export function useApproveDisputeProposal() {
  const queryClient = useQueryClient();
  return useApiMutation(({ id, entryId }: { id: string; entryId: string }) => disputeService.approveProposal(id, entryId), {
    successMessage: "Usulan disetujui, sengketa selesai",
    onSuccess: () => invalidateDisputes(queryClient),
  });
}

export function useRejectDisputeProposal() {
  const queryClient = useQueryClient();
  return useApiMutation(({ id, entryId }: { id: string; entryId: string }) => disputeService.rejectProposal(id, entryId), {
    successMessage: "Usulan ditolak",
    onSuccess: () => invalidateDisputes(queryClient),
  });
}

export function useEscalateDispute() {
  const queryClient = useQueryClient();
  return useApiMutation(({ id, ...payload }: { id: string } & EscalateDisputePayload) => disputeService.escalate(id, payload), {
    successMessage: "Sengketa dieskalasi ke Superadmin",
    onSuccess: () => invalidateDisputes(queryClient),
  });
}

export function useDecideDispute() {
  const queryClient = useQueryClient();
  return useApiMutation(({ id, ...payload }: { id: string } & DisputeResolutionPayload) => disputeService.decide(id, payload), {
    successMessage: "Putusan disimpan, sengketa selesai",
    onSuccess: () => invalidateDisputes(queryClient),
  });
}
