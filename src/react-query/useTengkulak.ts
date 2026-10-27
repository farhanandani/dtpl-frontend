import { keepPreviousData, useQueryClient } from "@tanstack/react-query";
import { tengkulakService } from "../service/tengkulak";
import type { CreateTengkulakPayload, TengkulakListParams } from "../service/tengkulak/model";
import { useApiMutation, useApiQuery } from "./useHook";

const tengkulakKey = (params: TengkulakListParams) => ["tengkulak", params] as const;

// Hasil lama tetap tampil saat kata kunci/filter berubah supaya tabel tidak berkedip kosong.
export function useTengkulakList(params: TengkulakListParams = {}) {
  return useApiQuery(tengkulakKey(params), () => tengkulakService.getAll(params), { placeholderData: keepPreviousData });
}

// Dipanggil manual waktu nomor HP valid diketik, jadi tidak pakai useQuery.
export function useLookupTengkulak() {
  return useApiMutation((phone: string) => tengkulakService.lookupByPhone(phone), { silent: true });
}

export function useCreateTengkulak() {
  const queryClient = useQueryClient();
  return useApiMutation((payload: CreateTengkulakPayload) => tengkulakService.create(payload), {
    successMessage: "Tengkulak berhasil ditambahkan",
    onSuccess: () => Promise.all([queryClient.invalidateQueries({ queryKey: ["tengkulak"] }), queryClient.invalidateQueries({ queryKey: ["users"] })]),
  });
}

export function useLinkTengkulak() {
  const queryClient = useQueryClient();
  return useApiMutation((id: string) => tengkulakService.linkToMyKitchen(id), {
    successMessage: "Tengkulak dihubungkan ke dapur Anda",
    onSuccess: () => Promise.all([queryClient.invalidateQueries({ queryKey: ["tengkulak"] }), queryClient.invalidateQueries({ queryKey: ["users"] })]),
  });
}
