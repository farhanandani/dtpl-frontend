import { keepPreviousData, useQueryClient } from "@tanstack/react-query";
import { tengkulakService } from "../service/tengkulak";
import type { CreateTengkulakPayload, TengkulakListParams, UpdateTengkulakPayload } from "../service/tengkulak/model";
import { useApiMutation, useApiQuery } from "./useHook";

const tengkulakKey = (params: TengkulakListParams) => ["tengkulak", params] as const;

// Daftar tengkulak dipantau: dimuat ulang otomatis berkala dan saat tab kembali dibuka.
export const TENGKULAK_REFRESH_MS = 15_000;
const liveOptions = {
  refetchInterval: TENGKULAK_REFRESH_MS,
  staleTime: 0,
  // Hasil lama tetap tampil saat kata kunci/filter/halaman berubah supaya tabel tidak berkedip kosong.
  placeholderData: keepPreviousData,
};

export function useTengkulakList(params: TengkulakListParams = {}) {
  return useApiQuery(tengkulakKey(params), () => tengkulakService.getAll(params), liveOptions);
}

export function useTengkulakAreas() {
  return useApiQuery(["tengkulak", "areas"], () => tengkulakService.getAreas(), liveOptions);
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

export function useUpdateTengkulak() {
  const queryClient = useQueryClient();
  return useApiMutation(({ id, payload }: { id: string; payload: UpdateTengkulakPayload }) => tengkulakService.update(id, payload), {
    successMessage: "Data tengkulak berhasil diperbarui",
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
