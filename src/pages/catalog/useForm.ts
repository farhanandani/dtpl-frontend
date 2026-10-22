import { useState } from "react";
import { Form } from "antd";
import { useNavigate } from "react-router-dom";
import { useCatalog, useCatalogProduct } from "../../react-query/useProduct";
import { useCreateOrder } from "../../react-query/useOrder";
import { useMasterKategoriList } from "../../react-query/useMasterKategori";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { useMessage } from "../../hooks/useMessage";
import type { Product } from "../../service/product/model";

export const CATALOG_PAGE_SIZE = 12;

export interface OrderFormValues {
  quantity: number;
  // YYYY-MM-DD dari <input type="date">.
  deliveryDate: string;
  note?: string;
}

export function useForm() {
  const navigate = useNavigate();
  const message = useMessage();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [kategoriId, setKategoriId] = useState<string | undefined>(undefined);
  const [onlyMyKitchen, setOnlyMyKitchen] = useState(false);
  const [inStock, setInStock] = useState(false);
  const debouncedSearch = useDebouncedValue(search);
  const catalogQuery = useCatalog({
    page,
    limit: CATALOG_PAGE_SIZE,
    search: debouncedSearch || undefined,
    masterKategoriId: kategoriId,
    onlyMyKitchen: onlyMyKitchen || undefined,
    inStock: inStock || undefined,
  });
  // Dipakai buat isi dropdown filter, ambil sekalian banyak biar gak kepotong paginasi.
  const kategoriQuery = useMasterKategoriList({ page: 1, limit: 100 });
  const createOrder = useCreateOrder();

  const [openedProduct, setOpenedProduct] = useState<Product | null>(null);
  // Data terbaru (stok bisa berubah sejak daftar dimuat); sementara memuat, pakai data dari daftar.
  const detailQuery = useCatalogProduct(openedProduct?.id);
  const selectedProduct = openedProduct && (detailQuery.data?.id === openedProduct.id ? detailQuery.data : openedProduct);
  const [orderForm] = Form.useForm<OrderFormValues>();

  const kategoriOptions = (kategoriQuery.data?.items ?? []).map((kategori) => ({ value: kategori.id, label: `${kategori.icon} ${kategori.name}` }));

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleKategoriChange = (value: string | undefined) => {
    setKategoriId(value);
    setPage(1);
  };

  const handleOnlyMyKitchenChange = (value: boolean) => {
    setOnlyMyKitchen(value);
    setPage(1);
  };

  const handleInStockChange = (value: boolean) => {
    setInStock(value);
    setPage(1);
  };

  const openProduct = (product: Product) => {
    orderForm.resetFields();
    setOpenedProduct(product);
  };

  const closeProduct = () => setOpenedProduct(null);

  const handleOrderSubmit = async (values: OrderFormValues) => {
    if (!selectedProduct) return;
    const order = await createOrder.mutateAsync({
      productId: selectedProduct.id,
      quantity: values.quantity,
      deliveryDate: values.deliveryDate,
      note: values.note || undefined,
    });
    message.success(`Pesanan ${order.orderNumber} dikirim ke ${order.tengkulakName}`);
    closeProduct();
    navigate("/pesanan");
  };

  return {
    page,
    setPage,
    search,
    handleSearchChange,
    kategoriId,
    handleKategoriChange,
    onlyMyKitchen,
    handleOnlyMyKitchenChange,
    inStock,
    handleInStockChange,
    catalogQuery,
    kategoriOptions,
    selectedProduct,
    openProduct,
    closeProduct,
    orderForm,
    handleOrderSubmit,
    isOrdering: createOrder.isPending,
  };
}
