import { Link } from "react-router-dom";
import { formatRupiah } from "../../lib/format";
import { ArrowIcon } from "./KategoriIcon";
import { ProductMarqueeCard } from "./ProductMarqueeCard";
import { useForm, useLandingSession } from "./useForm";

export function LandingPage() {
  const { isLoading, isError, totalProducts, papanHarga, marquee, marqueeRef, marqueeHandlers, isDragging, productHref } =
    useForm();
  const { isAuthenticated, homePath } = useLandingSession();
  const loginTo = isAuthenticated ? homePath : "/login";
  const katalogKosong = !isLoading && marquee.length === 0;

  return (
    <main>
      {/* Hero */}
      <section className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-14 px-4 pt-16 pb-20 sm:px-6 sm:pt-[88px] sm:pb-24">
        <div className="min-w-0 flex-[1_1_480px]">
          <p className="mb-5 text-sm font-bold tracking-[0.08em] text-tanah uppercase">Rantai pasok untuk dapur bersama</p>
          <h1 className="m-0 font-display text-[clamp(40px,5.4vw,68px)] leading-[1.02] font-black tracking-[-0.035em] text-ladang">
            Belanja sayur dapur, langsung dari tengkulaknya.
          </h1>
          <p className="mt-7 max-w-[520px] text-[19px] leading-relaxed text-[#4A4036]">
            PanenHub mempertemukan dapur bersama dengan tengkulak sayur dan buah. Lihat harga dan stok hari ini, pesan
            untuk besok, lalu cocokkan barang saat tiba di dapur.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a
              href="#katalog"
              className="inline-flex min-h-[52px] items-center gap-2 rounded-xl bg-daun px-[26px] text-base font-bold text-white no-underline hover:text-white"
            >
              Lihat katalog <ArrowIcon direction="down" />
            </a>
            <Link
              to={loginTo}
              className="inline-flex min-h-[52px] items-center rounded-xl border border-[#CBDAC2] bg-[#E9F0E3] px-[26px] text-base font-bold text-[#244A2C] no-underline"
            >
              {isAuthenticated ? "Buka dashboard" : "Masuk ke akun"}
            </Link>
          </div>
        </div>

        {/* Papan harga */}
        <aside
          aria-label="Papan harga hari ini"
          className="max-w-[520px] min-w-0 flex-[1_1_420px] rounded-[20px] bg-ladang px-7 pt-7 pb-[22px] text-embun"
        >
          <div className="flex items-baseline justify-between gap-3 border-b border-embun/15 pb-4">
            <h2 className="m-0 font-display text-xl font-extrabold">Papan harga</h2>
            <span className="text-[13px] text-embun/70">per satuan jual</span>
          </div>
          {isLoading ? (
            <ul className="m-0 list-none p-0" aria-busy="true">
              {Array.from({ length: PAPAN_SKELETON }, (_, index) => (
                <li key={index} className="flex items-center gap-3 border-b border-dashed border-embun/15 py-4">
                  <span className="h-4 flex-1 rounded bg-embun/10" />
                  <span className="h-4 w-24 rounded bg-embun/10" />
                </li>
              ))}
            </ul>
          ) : papanHarga.length === 0 ? (
            <p className="m-0 py-6 text-[15px] text-embun/75">
              {isError ? "Harga belum bisa dimuat. Coba muat ulang halaman." : "Belum ada produk yang tersedia hari ini."}
            </p>
          ) : (
            <ul className="m-0 list-none p-0">
              {papanHarga.map((product) => (
                <li key={product.id} className="flex items-center gap-3 border-b border-dashed border-embun/15 py-3.5">
                  <div className="min-w-0 flex-auto">
                    <div className="truncate text-base font-bold">{product.name}</div>
                    <div className="mt-0.5 truncate text-[13px] text-embun/70">{product.tengkulakName}</div>
                  </div>
                  <div className="text-right whitespace-nowrap tabular-nums">
                    <span className="font-display text-lg font-extrabold text-matahari">{formatRupiah(product.price)}</span>
                    <span className="text-[13px] text-embun/70"> / {product.masterSatuanSymbol}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {!katalogKosong && (
            <a
              href="#katalog"
              className="mt-1.5 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-bold text-matahari no-underline hover:text-matahari"
            >
              Lihat semua {totalProducts} produk <ArrowIcon size={16} />
            </a>
          )}
        </aside>
      </section>

      {/* Katalog */}
      <section id="katalog" className="scroll-mt-4 border-y border-garis bg-white py-[88px]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <h2 className="m-0 font-display text-[clamp(32px,3.6vw,44px)] leading-[1.1] font-black tracking-[-0.03em] text-ladang">
            Katalog minggu ini
          </h2>
          <p className="mt-3.5 max-w-[560px] text-[17px] leading-relaxed text-tanah">
            Produk yang sedang ditawarkan tengkulak, lengkap dengan satuan dan sisa stoknya.
          </p>
        </div>

        {isLoading ? (
          <div className="mt-10 flex gap-4 overflow-hidden px-4 sm:px-6" aria-busy="true">
            {Array.from({ length: 6 }, (_, index) => (
              <div key={index} className="h-[300px] w-64 flex-none rounded-2xl bg-embun" />
            ))}
          </div>
        ) : katalogKosong ? (
          <div className="mx-auto mt-10 max-w-[1200px] px-4 sm:px-6">
            <p className="m-0 rounded-2xl border border-dashed border-garis bg-embun px-6 py-10 text-center text-[15px] text-tanah">
              {isError
                ? "Katalog belum bisa dimuat saat ini. Coba muat ulang halaman sebentar lagi."
                : "Belum ada produk yang ditawarkan di katalog."}
            </p>
          </div>
        ) : (
          <div
            ref={marqueeRef}
            {...marqueeHandlers}
            className={`ph-marquee mt-10 ${isDragging ? "cursor-grabbing select-none" : "cursor-grab"}`}
            role="region"
            aria-label="Daftar produk di katalog, bisa digeser ke samping"
          >
            <div className="ph-marquee-track py-2">
              {marquee.map((entry) => (
                <ProductMarqueeCard
                  key={entry.key}
                  product={entry.product}
                  duplicate={entry.duplicate}
                  href={productHref(entry.product.id)}
                  isAuthenticated={isAuthenticated}
                />
              ))}
            </div>
          </div>
        )}

        <div className="mx-auto mt-8 max-w-[1200px] px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[14px] border border-garis bg-embun px-6 py-[22px]">
            <p className="m-0 max-w-[640px] text-[15px] leading-relaxed text-[#4A4036]">
              Harga di atas adalah harga jual tengkulak. Di dalam aplikasi, dapur melihat harga yang sudah termasuk biaya
              layanan, jadi tidak ada tambahan saat membayar.
            </p>
            <Link
              to={loginTo}
              className="inline-flex min-h-12 items-center rounded-xl bg-daun px-[22px] text-[15px] font-bold whitespace-nowrap text-white no-underline hover:text-white"
            >
              {isAuthenticated ? "Buka dashboard" : "Masuk untuk memesan"}
            </Link>
          </div>
        </div>
      </section>

      {/* Tautan ke halaman lain */}
      <section
        aria-label="Pelajari lebih lanjut"
        className="mx-auto grid max-w-[1200px] grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-4 px-4 pt-24 sm:px-6"
      >
        <Link
          to="/cara-kerja"
          className="flex flex-col gap-3 rounded-[20px] border border-garis bg-white p-8 text-tinta no-underline hover:text-tinta"
        >
          <span className="text-sm font-bold tracking-[0.08em] text-daun uppercase">Cara kerja</span>
          <span className="font-display text-[28px] leading-[1.15] font-black tracking-tight text-ladang">
            Dari pesanan dibuat sampai barang diterima.
          </span>
          <span className="text-base leading-relaxed text-[#4A4036]">
            Empat status pesanan, pembayaran sebelum kirim, dan apa yang terjadi kalau barang tidak sesuai.
          </span>
          <span className="mt-2 inline-flex items-center gap-1.5 font-bold text-daun">
            Baca alurnya <ArrowIcon size={16} />
          </span>
        </Link>
        <Link
          to="/untuk-dapur-dan-tengkulak"
          className="flex flex-col gap-3 rounded-[20px] bg-ladang p-8 text-embun no-underline hover:text-embun"
        >
          <span className="text-sm font-bold tracking-[0.08em] text-matahari uppercase">Untuk dapur &amp; tengkulak</span>
          <span className="font-display text-[28px] leading-[1.15] font-black tracking-tight">Masing-masing melihat bagiannya.</span>
          <span className="text-base leading-relaxed text-embun/80">
            Apa yang dikerjakan akuntan dapur, kepala dapur, tengkulak, dan pengelola.
          </span>
          <span className="mt-2 inline-flex items-center gap-1.5 font-bold text-matahari">
            Lihat pembagian peran <ArrowIcon size={16} />
          </span>
        </Link>
      </section>

      {/* Penutup */}
      <section className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-8 px-4 py-24 sm:px-6">
        <div className="max-w-[620px]">
          <h2 className="m-0 font-display text-[clamp(30px,3.4vw,42px)] leading-[1.12] font-black tracking-[-0.03em] text-ladang">
            Sudah terdaftar sebagai dapur atau tengkulak?
          </h2>
          <p className="mt-3.5 text-[17px] leading-relaxed text-tanah">
            Akun dibuat oleh pengelola PanenHub. Masuk dengan email yang sudah diaktifkan.
          </p>
        </div>
        <Link
          to={loginTo}
          className="inline-flex min-h-14 items-center gap-2 rounded-xl bg-ladang px-[30px] text-[17px] font-bold text-embun no-underline hover:text-white"
        >
          {isAuthenticated ? "Buka dashboard" : "Masuk ke PanenHub"} <ArrowIcon />
        </Link>
      </section>
    </main>
  );
}

const PAPAN_SKELETON = 5;
