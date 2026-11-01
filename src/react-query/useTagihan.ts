import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { tagihanService } from "../service/tagihan";
import type { BatalkanTagihanPayload, TagihanListParams } from "../service/tagihan/model";
import { useApiMutation, useApiQuery } from "./useHook";

const tagihanKey = (params: TagihanListParams) => ["tagihan", params] as const;

// Daftar dan detail pesanan memuat ringkasan tagihan, jadi "orders" ikut di-refresh
// setiap kali tagihan berubah — kalau tidak, tombol bayar di detail pesanan (dan gerbang
// tombol kirim milik tengkulak) tetap memakai data lama. Saldo kredit ikut karena
// pembatalan tagihan mengembalikan potongan kreditnya.
const invalidateTagihanAndOrders = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: ["tagihan"] }),
    queryClient.invalidateQueries({ queryKey: ["orders"] }),
    queryClient.invalidateQueries({ queryKey: ["kredit"] }),
  ]);

export function useTagihanList(params: TagihanListParams = {}, options?: { enabled?: boolean }) {
  return useApiQuery(tagihanKey(params), () => tagihanService.getAll(params), options);
}

export function useTagihanDetail(invoiceId: string | undefined) {
  return useApiQuery(["tagihan", "detail", invoiceId], () => tagihanService.getById(invoiceId!), { enabled: Boolean(invoiceId) });
}

/**
 * Tagihan dapur yang sudah lewat jatuh tempo. Dipakai untuk banner peringatan di katalog
 * dan form permintaan: selama ada tunggakan, backend menolak pesanan dan permintaan baru
 * dengan 409.
 *
 * Difilter di sini, bukan di backend: endpoint tagihan tidak punya filter "jatuh tempo",
 * dan statusnya sudah dipersempit ke menunggu_pembayaran.
 */
export function useTagihanJatuhTempo(enabled = true) {
  // limit tinggi supaya totalnya utuh; satu dapur tidak akan punya ratusan tagihan tertunggak.
  return useApiQuery(
    ["tagihan", "jatuh-tempo"],
    async () => {
      const { items } = await tagihanService.getAll({ page: 1, limit: 100, status: "menunggu_pembayaran" });
      const now = new Date();
      const tertunggak = items.filter((tagihan) => new Date(tagihan.dueAt) < now);
      return { items: tertunggak, count: tertunggak.length, total: tertunggak.reduce((sum, t) => sum + t.totalAmount, 0) };
    },
    { enabled },
  );
}

// Hanya akuntan_dapur. Bisa gagal 503 (gateway) — pesan error backend ditampilkan apa adanya
// dan aksinya aman diulang.
export function useTerbitkanLinkTagihan() {
  const queryClient = useQueryClient();
  return useApiMutation((invoiceId: string) => tagihanService.terbitkanLink(invoiceId), {
    onSuccess: () => invalidateTagihanAndOrders(queryClient),
  });
}

export function useBatalkanTagihan() {
  const queryClient = useQueryClient();
  return useApiMutation(
    ({ invoiceId, ...payload }: { invoiceId: string } & BatalkanTagihanPayload) => tagihanService.batalkan(invoiceId, payload),
    {
      successMessage: "Tagihan dibatalkan",
      onSuccess: () => invalidateTagihanAndOrders(queryClient),
    },
  );
}
