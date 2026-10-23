import { useQueryClient } from "@tanstack/react-query";
import { productService } from "../service/product";
import { fileService } from "../service/file";
import type {
  AddStockPayload,
  CatalogListParams,
  CreateProductPayload,
  ProductListParams,
  StockHistoryParams,
  UpdateProductPayload,
} from "../service/product/model";
import { useApiMutation, useApiQuery } from "./useHook";

const myProductsKey = (params: ProductListParams) => ["products", "mine", params] as const;
const catalogKey = (params: CatalogListParams) => ["products", "catalog", params] as const;

export function useMyProducts(params: ProductListParams = {}) {
  return useApiQuery(myProductsKey(params), () => productService.getMine(params));
}

export function useCatalog(params: CatalogListParams = {}) {
  return useApiQuery(catalogKey(params), () => productService.getCatalog(params));
}

export function useCatalogProduct(productId: string | undefined) {
  return useApiQuery(["products", "catalog", "detail", productId], () => productService.getCatalogProduct(productId!), {
    enabled: Boolean(productId),
  });
}

export interface CreateProductInput extends Omit<CreateProductPayload, "photoFileIds"> {
  photos: File[];
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useApiMutation(
    async ({ photos, ...payload }: CreateProductInput) => {
      // Foto di-upload dulu lewat /files, lalu id-nya dikirim bareng data produk.
      const uploaded = await Promise.all(photos.map((photo) => fileService.upload(photo)));
      return productService.create({ ...payload, photoFileIds: uploaded.map((file) => file.id) });
    },
    {
      successMessage: "Produk berhasil ditambahkan",
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
    },
  );
}

// Foto lama dikirim ulang lewat fileId-nya; foto baru di-upload dulu. Urutan array = urutan tampil.
export type ProductPhotoInput = { fileId: string } | { file: File };

export interface UpdateProductInput extends Omit<UpdateProductPayload, "photoFileIds"> {
  id: string;
  photos: ProductPhotoInput[];
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useApiMutation(
    async ({ id, photos, ...payload }: UpdateProductInput) => {
      const photoFileIds = await Promise.all(
        photos.map(async (photo) => ("fileId" in photo ? photo.fileId : (await fileService.upload(photo.file)).id)),
      );
      return productService.update(id, { ...payload, photoFileIds });
    },
    {
      successMessage: "Produk berhasil diubah",
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
    },
  );
}

export function useSetProductVisibility() {
  const queryClient = useQueryClient();
  return useApiMutation(({ id, isVisible }: { id: string; isVisible: boolean }) => productService.setVisibility(id, isVisible), {
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useAddStock() {
  const queryClient = useQueryClient();
  return useApiMutation(({ id, ...payload }: { id: string } & AddStockPayload) => productService.addStock(id, payload), {
    // Riwayat stok ikut di-refresh karena ada baris baru.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useSetLowStockThreshold() {
  const queryClient = useQueryClient();
  return useApiMutation(
    ({ id, lowStockThreshold }: { id: string; lowStockThreshold: number | null }) =>
      productService.setLowStockThreshold(id, { lowStockThreshold }),
    {
      successMessage: "Batas stok minimum disimpan",
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
    },
  );
}

export function useSetCatalogStock() {
  const queryClient = useQueryClient();
  return useApiMutation(
    ({ id, catalogStock }: { id: string; catalogStock: number | null }) => productService.setCatalogStock(id, { catalogStock }),
    {
      successMessage: "Jumlah di katalog disimpan",
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
    },
  );
}

export function useStockHistory(productId: string | undefined, params: StockHistoryParams = {}) {
  return useApiQuery(["products", "stock-history", productId, params], () => productService.getStockHistory(productId!, params), {
    enabled: Boolean(productId),
  });
}
