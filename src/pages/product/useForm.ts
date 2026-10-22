import { useState } from "react";
import { Form, type UploadFile } from "antd";
import { useCreateProduct, useMyProducts, useSetProductVisibility } from "../../react-query/useProduct";
import { useMasterKategoriList } from "../../react-query/useMasterKategori";
import { useMasterSatuanList } from "../../react-query/useMasterSatuan";
import { useMessage } from "../../hooks/useMessage";
import type { Product } from "../../service/product/model";

export interface ProductFormValues {
  name: string;
  masterKategoriId: string;
  masterSatuanId: string;
  gramPerUnit?: number;
  price: number;
  stock: number;
  lowStockThreshold?: number;
  description?: string;
  isVisible: boolean;
}

export function useForm() {
  const message = useMessage();
  const [page, setPage] = useState(1);
  const productsQuery = useMyProducts({ page, limit: 10 });
  // Dipakai buat isi dropdown, ambil sekalian banyak biar gak kepotong paginasi.
  const kategoriQuery = useMasterKategoriList({ page: 1, limit: 100 });
  const satuanQuery = useMasterSatuanList({ page: 1, limit: 100 });
  const createProduct = useCreateProduct();
  const setVisibility = useSetProductVisibility();

  const [modalOpen, setModalOpen] = useState(false);
  const [photos, setPhotos] = useState<UploadFile[]>([]);
  const [form] = Form.useForm<ProductFormValues>();

  const [stockProduct, setStockProduct] = useState<Product | null>(null);
  const [catalogProduct, setCatalogProduct] = useState<Product | null>(null);

  const satuanList = satuanQuery.data?.items ?? [];
  const kategoriOptions = (kategoriQuery.data?.items ?? []).map((kategori) => ({ value: kategori.id, label: `${kategori.icon} ${kategori.name}` }));
  const satuanOptions = satuanList.map((satuan) => ({
    value: satuan.id,
    label: `${satuan.name} (${satuan.symbol}) · ${satuan.type}`,
  }));
  const findSatuan = (id?: string) => satuanList.find((satuan) => satuan.id === id);

  const openCreateModal = () => {
    form.resetFields();
    form.setFieldsValue({ isVisible: true });
    setPhotos([]);
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  const handleSubmit = async (values: ProductFormValues) => {
    const isTurunan = findSatuan(values.masterSatuanId)?.type === "turunan";
    await createProduct.mutateAsync({
      ...values,
      gramPerUnit: isTurunan ? values.gramPerUnit : undefined,
      description: values.description || undefined,
      photos: photos.flatMap((photo) => (photo.originFileObj ? [photo.originFileObj] : [])),
    });
    closeModal();
  };

  const handleVisibilityChange = (product: Product, isVisible: boolean) => {
    setVisibility.mutate(
      { id: product.id, isVisible },
      {
        onSuccess: () => message.info(isVisible ? `${product.name} tampil di katalog` : `${product.name} disembunyikan dari katalog`),
      },
    );
  };

  return {
    page,
    setPage,
    productsQuery,
    kategoriOptions,
    satuanOptions,
    findSatuan,
    form,
    modalOpen,
    openCreateModal,
    closeModal,
    photos,
    setPhotos,
    handleSubmit,
    isSaving: createProduct.isPending,
    handleVisibilityChange,
    isTogglingId: setVisibility.isPending ? setVisibility.variables?.id : undefined,
    stockProduct,
    openStockModal: setStockProduct,
    closeStockModal: () => setStockProduct(null),
    catalogProduct,
    openCatalogModal: setCatalogProduct,
    closeCatalogModal: () => setCatalogProduct(null),
  };
}
