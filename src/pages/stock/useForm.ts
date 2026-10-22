import { useState } from "react";
import { Form } from "antd";
import { useMyProducts, useSetLowStockThreshold, useStockHistory } from "../../react-query/useProduct";
import type { Product } from "../../service/product/model";

export type StockFilter = "semua" | "menipis";

export interface ThresholdFormValues {
  // Kosong = matikan peringatan stok menipis.
  lowStockThreshold?: number | null;
}

export function useForm() {
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<StockFilter>("semua");
  const productsQuery = useMyProducts({ page, limit: 10, lowStock: filter === "menipis" || undefined });

  const [stockProduct, setStockProduct] = useState<Product | null>(null);

  const [thresholdProduct, setThresholdProduct] = useState<Product | null>(null);
  const [thresholdForm] = Form.useForm<ThresholdFormValues>();
  const setLowStockThreshold = useSetLowStockThreshold();

  const [historyProduct, setHistoryProduct] = useState<Product | null>(null);
  const [historyPage, setHistoryPage] = useState(1);
  const historyQuery = useStockHistory(historyProduct?.id, { page: historyPage, limit: 10 });

  const changeFilter = (value: StockFilter) => {
    setFilter(value);
    setPage(1);
  };

  const openThresholdModal = (product: Product) => {
    thresholdForm.setFieldsValue({ lowStockThreshold: product.lowStockThreshold ?? null });
    setThresholdProduct(product);
  };

  const closeThresholdModal = () => setThresholdProduct(null);

  const handleThresholdSubmit = async ({ lowStockThreshold }: ThresholdFormValues) => {
    if (!thresholdProduct) return;
    await setLowStockThreshold.mutateAsync({ id: thresholdProduct.id, lowStockThreshold: lowStockThreshold ?? null });
    closeThresholdModal();
  };

  const openHistory = (product: Product) => {
    setHistoryPage(1);
    setHistoryProduct(product);
  };

  return {
    page,
    setPage,
    filter,
    changeFilter,
    productsQuery,
    stockProduct,
    openStockModal: setStockProduct,
    closeStockModal: () => setStockProduct(null),
    thresholdProduct,
    thresholdForm,
    openThresholdModal,
    closeThresholdModal,
    handleThresholdSubmit,
    isSavingThreshold: setLowStockThreshold.isPending,
    historyProduct,
    historyPage,
    setHistoryPage,
    historyQuery,
    openHistory,
    closeHistory: () => setHistoryProduct(null),
  };
}
