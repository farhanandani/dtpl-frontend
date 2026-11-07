import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { usePublicCatalog } from "../../react-query/usePublicCatalog";
import { useAuthStore } from "../../store/useAuthStore";
import { homePathFor, postLoginPathFor } from "../../lib/labels";
import type { PublicCatalogItem } from "../../service/public-catalog/model";
import { useMarquee } from "./useMarquee";

// Cukup untuk mengisi marquee dan papan harga; landing bukan tempat menelusuri katalog.
const LANDING_CATALOG_LIMIT = 24;
const PAPAN_HARGA_COUNT = 5;
// Daftar diulang sampai minimal sepanjang ini supaya marquee tidak bolong di layar lebar.
const MIN_MARQUEE_ITEMS = 8;

export interface MarqueeEntry {
  key: string;
  product: PublicCatalogItem;
  // Salinan kedua hanya untuk menyambung animasi: disembunyikan dari pembaca layar dan Tab.
  duplicate: boolean;
}

function buildMarquee(products: PublicCatalogItem[]): MarqueeEntry[] {
  if (products.length === 0) return [];
  let base = products;
  while (base.length < MIN_MARQUEE_ITEMS) base = base.concat(products);
  return [...base, ...base].map((product, index) => ({
    key: `${product.id}-${index}`,
    product,
    duplicate: index >= base.length,
  }));
}

// Status login untuk tombol di header dan tujuan klik produk.
export function useLandingSession() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  // Jangan pakai `?? []` di dalam selector: array baru tiap render bikin zustand re-render terus.
  const user = useAuthStore((state) => state.user);
  const roles = user?.roles.map((role) => role.name) ?? [];
  return { isAuthenticated, roles, homePath: homePathFor(roles) };
}

export function useForm() {
  const location = useLocation();
  const { isAuthenticated, roles } = useLandingSession();
  const catalogQuery = usePublicCatalog({ page: 1, limit: LANDING_CATALOG_LIMIT });
  const products = catalogQuery.data?.items ?? [];
  const marquee = buildMarquee(products);
  const { marqueeRef, marqueeHandlers, isDragging } = useMarquee(marquee.length);

  // Tautan "Katalog" dari halaman lain mengarah ke /#katalog; react-router tidak menggulir sendiri.
  useEffect(() => {
    if (location.hash !== "#katalog" || !catalogQuery.isFetched) return;
    document.getElementById("katalog")?.scrollIntoView({ behavior: "smooth" });
  }, [location.hash, catalogQuery.isFetched]);

  // Sudah login: langsung ke produknya di katalog (atau halaman awal kalau perannya bukan dapur).
  // Belum login: ke halaman login, lalu kembali ke produk itu setelah berhasil masuk.
  const productHref = (productId: string) => {
    const target = `/katalog?produk=${encodeURIComponent(productId)}`;
    return isAuthenticated ? postLoginPathFor(roles, target) : `/login?next=${encodeURIComponent(target)}`;
  };

  return {
    isLoading: catalogQuery.isLoading,
    isError: catalogQuery.isError,
    totalProducts: catalogQuery.data?.meta.total ?? products.length,
    papanHarga: products.filter((product) => product.stock > 0).slice(0, PAPAN_HARGA_COUNT),
    marquee,
    marqueeRef,
    marqueeHandlers,
    isDragging,
    productHref,
  };
}
