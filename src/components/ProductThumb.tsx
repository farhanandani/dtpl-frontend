import type { Product } from "../service/product/model";

// Foto pertama produk, atau icon kategori kalau belum ada foto.
export function ProductThumb({ product, size = 36 }: { product: Product; size?: number }) {
  return (
    <div className="grid shrink-0 place-items-center overflow-hidden rounded-lg bg-green-50 text-xl" style={{ width: size, height: size }}>
      {product.photos[0] ? <img src={product.photos[0].url} alt={product.name} className="h-full w-full object-cover" /> : product.masterKategoriIcon}
    </div>
  );
}
