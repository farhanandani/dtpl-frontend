import { Link } from "react-router-dom";
import { formatConversion, formatNumber, formatRupiah } from "../../lib/format";
import type { PublicCatalogItem } from "../../service/public-catalog/model";
import { ArrowIcon, KategoriIcon } from "./KategoriIcon";
import { WARNA_KATEGORI, jenisKategori } from "./kategori";

interface Props {
  product: PublicCatalogItem;
  href: string;
  duplicate: boolean;
  isAuthenticated: boolean;
}

export function ProductMarqueeCard({ product, href, duplicate, isAuthenticated }: Props) {
  const jenis = jenisKategori(product.masterKategoriName);
  const warna = WARNA_KATEGORI[jenis];
  const habis = product.stock <= 0;
  const satuan = product.masterSatuanSymbol;
  const photo = product.photos[0];

  return (
    <div className="w-[272px] flex-none pr-4" aria-hidden={duplicate || undefined}>
      <Link
        to={href}
        tabIndex={duplicate ? -1 : undefined}
        aria-label={`${product.name}, ${formatRupiah(product.price)} per ${satuan}${isAuthenticated ? "" : ". Masuk untuk memesan"}`}
        className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-garis text-inherit no-underline transition hover:-translate-y-1 hover:border-[#9FB593] hover:shadow-[0_10px_24px_rgba(34,64,42,0.10)] focus-visible:-translate-y-1 ${
          habis ? "bg-[#FAFAF6]" : "bg-white"
        }`}
      >
        <div
          className="relative flex h-28 flex-col items-start justify-between p-4"
          style={{ background: warna.bg, color: warna.fg, opacity: habis ? 0.55 : 1 }}
        >
          {photo ? (
            <img src={photo.url} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          ) : (
            <KategoriIcon jenis={jenis} />
          )}
          <span
            className={`relative text-xs font-bold tracking-wide uppercase ${photo ? "mt-auto rounded-full bg-white/90 px-2 py-0.5" : ""}`}
          >
            {product.masterKategoriName}
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-1 px-[18px] pt-[18px] pb-5">
          <span className="font-display text-[19px] font-extrabold tracking-tight text-tinta">{product.name}</span>
          <span className="text-sm text-tanah">{product.tengkulakName}</span>
          <span className="mt-3.5 flex items-baseline gap-1 tabular-nums">
            <span className="font-display text-2xl font-black tracking-tight text-ladang">{formatRupiah(product.price)}</span>
            <span className="text-sm text-tanah">/ {satuan}</span>
          </span>
          <span className="min-h-5 text-[13px] text-tanah">{formatConversion(product.gramPerUnit, satuan)}</span>
          <span className="mt-auto flex items-center justify-between gap-2 pt-3.5">
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-1 text-[13px] font-bold ${
                habis ? "bg-[#ECEAE3] text-[#5E5A52]" : "bg-[#E4EDDC] text-[#2F5A37]"
              }`}
            >
              {habis ? "Stok habis" : `${formatNumber(product.stock)} ${satuan} tersedia`}
            </span>
            <span className="text-daun">
              <ArrowIcon />
            </span>
          </span>
        </div>
      </Link>
    </div>
  );
}
