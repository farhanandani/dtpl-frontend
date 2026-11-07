import { publicCatalogService } from "../service/public-catalog";
import type { PublicCatalogParams } from "../service/public-catalog/model";
import { useApiQuery } from "./useHook";

// Diawali "products" supaya ikut ter-invalidate bersama data produk lain.
const publicCatalogKey = (params: PublicCatalogParams) => ["products", "public", params] as const;

export function usePublicCatalog(params: PublicCatalogParams = {}) {
  return useApiQuery(publicCatalogKey(params), () => publicCatalogService.getAll(params), {
    // URL foto berlaku 1 jam; ambil ulang sebelum itu supaya gambar tidak putus.
    staleTime: 5 * 60_000,
    refetchInterval: 45 * 60_000,
  });
}
