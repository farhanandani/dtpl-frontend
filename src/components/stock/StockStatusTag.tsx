import { Tag, Tooltip } from "antd";
import type { Product } from "../../service/product/model";
import { formatNumber } from "../../lib/format";

// Habis > Menipis (di bawah batas minimum) > Aman. Tanpa batas minimum cukup "Tersedia".
export function StockStatusTag({ product }: { product: Product }) {
  if (product.stock === 0) {
    return <Tag color="red">Habis</Tag>;
  }
  if (product.isLowStock) {
    return (
      <Tooltip title={`Di bawah batas minimum ${formatNumber(product.lowStockThreshold ?? 0)} ${product.masterSatuanSymbol}`}>
        <Tag color="orange">Menipis</Tag>
      </Tooltip>
    );
  }
  return product.lowStockThreshold != null ? <Tag color="green">Aman</Tag> : <Tag>Tersedia</Tag>;
}
