import { useQueryClient } from "@tanstack/react-query";
import { productService } from "../service/product";
import { fileService } from "../service/file";
import type { CatalogListParams, CreateProductPayload, ProductListParams } from "../service/product/model";
import { useApiMutation, useApiQuery } from "./useHook";

const myProductsKey = (params: ProductListParams) => ["products", "mine", params] as const;
const catalogKey = (params: CatalogListParams) => ["products", "catalog", params] as const;

export function useMyProducts(params: ProductListParams = {}) {
  return useApiQuery(myProductsKey(params), () => productService.getMine(params));
}

export function useCatalog(params: CatalogListParams = {}) {
  return useApiQuery(catalogKey(params), () => productService.getCatalog(params));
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

export function useSetProductVisibility() {
  const queryClient = useQueryClient();
  return useApiMutation(({ id, isVisible }: { id: string; isVisible: boolean }) => productService.setVisibility(id, isVisible), {
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
  });
}

export function useAddStock() {
  const queryClient = useQueryClient();
  return useApiMutation(({ id, quantity }: { id: string; quantity: number }) => productService.addStock(id, { quantity }), {
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
  });
}
