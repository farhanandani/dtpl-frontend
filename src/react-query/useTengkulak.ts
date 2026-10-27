import { keepPreviousData, useQueryClient } from "@tanstack/react-query";
import { tengkulakService } from "../service/tengkulak";
import type { CreateTengkulakPayload, TengkulakListParams, UpdateTengkulakPayload } from "../service/tengkulak/model";
import { useApiMutation, useApiQuery } from "./useHook";
import { useAuthStore } from "../store/useAuthStore";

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

// Tengkulak baru terhubung setelah menyetujui, jadi di sini hanya permintaan yang terkirim.
export function useLinkTengkulak() {
  const queryClient = useQueryClient();
  return useApiMutation((id: string) => tengkulakService.linkToMyKitchen(id), {
    successMessage: "Permintaan terkirim. Tengkulak akan terhubung setelah menyetujui.",
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tengkulak"] }),
  });
}

const myProfileKey = ["tengkulak", "me"] as const;

export function useMyTengkulakProfile() {
  return useApiQuery(myProfileKey, () => tengkulakService.getMe());
}

export function useUpdateMyTengkulakProfile() {
  const queryClient = useQueryClient();
  return useApiMutation((payload: UpdateTengkulakPayload) => tengkulakService.updateMe(payload), {
    successMessage: "Profil berhasil disimpan",
    onSuccess: (profile) => {
      queryClient.setQueryData(myProfileKey, profile);
      // Nama & email akun ikut berubah, jadi yang tampil di header ikut diperbarui.
      useAuthStore.setState((state) => ({ user: state.user ? { ...state.user, name: profile.name, email: profile.email ?? state.user.email } : null }));
    },
  });
}

// Dipakai juga untuk lencana jumlah permintaan di menu, jadi diperiksa berkala.
export const LINK_REQUEST_REFRESH_MS = 30_000;

export function useLinkRequests(enabled = true) {
  return useApiQuery(["tengkulak", "link-requests"], () => tengkulakService.getLinkRequests(), {
    enabled,
    refetchInterval: LINK_REQUEST_REFRESH_MS,
  });
}

export function useRespondLinkRequest() {
  const queryClient = useQueryClient();
  return useApiMutation(({ id, accept }: { id: string; accept: boolean }) => tengkulakService.respondLinkRequest(id, accept), {
    onSuccess: (_, { accept }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["tengkulak", "link-requests"] }),
        // Dapur yang disetujui ikut tampil di profil.
        ...(accept ? [queryClient.invalidateQueries({ queryKey: myProfileKey })] : []),
      ]),
  });
}
