import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowIcon } from "./KategoriIcon";

const STATUS = ["Menunggu Konfirmasi", "Diproses", "Dikirim", "Selesai"];

const panelClass = "max-w-[480px] min-w-0 flex-[1_1_380px] rounded-2xl border border-garis bg-embun p-[22px]";
const badgeKuning = "inline-flex rounded-full bg-[#FBEBC4] px-2.5 py-1 text-[13px] font-bold text-[#6E4605]";
const badgeHijau = "inline-flex rounded-full bg-[#E4EDDC] px-2.5 py-1 text-[13px] font-bold text-[#2F5A37]";

function Baris({ label, value, last }: { label: string; value: ReactNode; last?: boolean }) {
  return (
    <div className={`flex justify-between gap-3 py-2.5 text-[15px] ${last ? "" : "border-b border-dashed border-[#D6DACB]"}`}>
      <span>{label}</span>
      {value}
    </div>
  );
}

const LANGKAH: { pelaku: string; judul: string; isi: string; panel: ReactNode }[] = [
  {
    pelaku: "01 · Tengkulak",
    judul: "Pasang produk dan stok",
    isi: "Tengkulak mengisi harga, satuan (kg, ikat, atau sisir), dan berat per satuannya. Jumlah yang dilepas ke katalog bisa lebih kecil dari stok gudang. Setiap panen dicatat sebagai tambahan stok, dan produk yang di bawah batas minimum diberi peringatan.",
    panel: (
      <>
        <div className="flex items-baseline justify-between gap-3">
          <span className="font-display text-[17px] font-extrabold">Cabai Merah Keriting</span>
          <span className="text-sm text-tanah">Rp 45.000 / kg</span>
        </div>
        <div className="mt-3.5 rounded-[10px] bg-[#FBEBC4] px-3.5 py-3 text-sm font-bold text-[#6E4605]">
          Di bawah batas minimum: 15 dari 20 kg
        </div>
        <div className="mt-3.5 text-[13px] font-bold tracking-wide text-tanah uppercase">Riwayat stok</div>
        <Baris label="Hasil Panen · Panen blok B" value={<strong className="text-[#2F5A37] tabular-nums">+10 kg</strong>} />
        <Baris label="Stok sekarang" value={<strong className="tabular-nums">25 kg</strong>} last />
      </>
    ),
  },
  {
    pelaku: "02 · Dapur",
    judul: "Pesan untuk hari berikutnya",
    isi: "Akuntan dapur memilih produk dari katalog, mengisi jumlah dan tanggal kirim. Untuk satuan ikat atau sisir, perkiraan beratnya langsung dihitung. Jumlah yang melebihi stok katalog ditolak sejak awal, dan nomor PO terbit begitu pesanan dibuat.",
    panel: (
      <>
        <div className="flex items-baseline justify-between gap-3">
          <span className="font-display text-[17px] font-extrabold">Bayam Hijau</span>
          <span className="text-sm text-tanah">Tani Makmur</span>
        </div>
        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          {[
            ["Jumlah", "20 ikat"],
            ["Tanggal kirim", "Besok"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-[10px] border border-garis bg-white px-3.5 py-3">
              <div className="text-[13px] text-tanah">{label}</div>
              <div className="mt-0.5 text-base font-bold">{value}</div>
            </div>
          ))}
        </div>
        <p className="mt-3 mb-0 text-sm text-[#4A4036]">Perkiraan berat ± 5 kg</p>
        <div className="mt-3.5">
          <span className={badgeKuning}>Menunggu Konfirmasi</span>
        </div>
      </>
    ),
  },
  {
    pelaku: "03 · Tengkulak & dapur",
    judul: "Pesanan diterima, tagihan dibayar dulu",
    isi: "Begitu tengkulak menerima pesanan, statusnya menjadi Diproses dan tagihan untuk dapur terbit. Dapur membayar lewat QRIS. Tombol kirim di sisi tengkulak baru aktif setelah tagihan lunas, jadi barang tidak berangkat sebelum dibayar.",
    panel: (
      <>
        <div className="flex items-center justify-between gap-3">
          <span className="font-display text-[17px] font-extrabold">Tagihan pesanan</span>
          <span className={badgeHijau}>Lunas</span>
        </div>
        <div className="mt-3.5">
          <Baris label="Bayam Hijau · 20 ikat" value={<span className="text-tanah">termasuk biaya layanan</span>} />
          <Baris label="Saldo kredit" value={<span className="text-tanah">dipotong otomatis</span>} />
          <Baris label="Dibayar lewat" value={<strong>QRIS</strong>} last />
        </div>
        <div className="mt-4 flex min-h-12 items-center justify-center rounded-xl bg-daun text-[15px] font-bold text-white">
          Tandai dikirim
        </div>
      </>
    ),
  },
  {
    pelaku: "04 · Dapur",
    judul: "Cocokkan barang yang datang",
    isi: "Dapur mencatat jumlah yang benar-benar diterima beserta catatannya. Pesanan selesai, dan kalau jumlahnya kurang, selisih nilainya masuk ke saldo kredit dapur untuk memotong tagihan berikutnya.",
    panel: (
      <>
        <div className="flex items-center justify-between gap-3">
          <span className="font-display text-[17px] font-extrabold">Penerimaan</span>
          <span className={badgeKuning}>Tidak sesuai</span>
        </div>
        <p className="mt-3.5 mb-0 font-display text-[22px] font-extrabold text-ladang">Diterima 18 dari 20 ikat</p>
        <p className="mt-1 mb-0 text-[15px] text-tanah">Kurang 2 ikat</p>
        <div className="mt-3.5 rounded-[10px] border border-garis bg-white px-3.5 py-3 text-[15px] text-[#4A4036] italic">
          “Kurang 2 ikat, sebagian layu”
        </div>
      </>
    ),
  },
];

const MASALAH = [
  {
    judul: "Pesanan ditolak",
    isi: "Tengkulak wajib menulis alasannya, misalnya “Tomat belum matang”. Stok yang sempat dipesan kembali ke katalog dengan sendirinya.",
  },
  {
    judul: "Barang kurang",
    isi: "Kelebihan bayar tidak dikembalikan tunai. Nilainya menjadi saldo kredit dapur dan memotong tagihan pesanan berikutnya secara otomatis.",
  },
  {
    judul: "Sengketa",
    isi: "Dapur membuka sengketa, tengkulak menanggapi. Kalau belum sepakat, sengketa dieskalasi ke pengelola PanenHub untuk diputuskan.",
    catatan: "Terbuka → Ditanggapi → Eskalasi → Selesai",
  },
];

export function CaraKerjaPage() {
  return (
    <main>
      <section className="mx-auto max-w-[1200px] px-4 pt-16 pb-14 sm:px-6 sm:pt-20">
        <p className="mb-[18px] text-sm font-bold tracking-[0.08em] text-tanah uppercase">Cara kerja</p>
        <h1 className="m-0 max-w-[820px] font-display text-[clamp(38px,5vw,62px)] leading-[1.04] font-black tracking-[-0.035em] text-ladang">
          Dari pesanan dibuat sampai barang diterima di dapur.
        </h1>
        <p className="mt-6 max-w-[600px] text-[19px] leading-relaxed text-[#4A4036]">
          Setiap pesanan melewati empat status. Dapur dan tengkulak melihat status yang sama, jadi tidak perlu saling
          menanyakan lewat telepon.
        </p>
        <ol
          aria-label="Status pesanan"
          className="mt-12 grid list-none grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-2 p-0"
        >
          {STATUS.map((status, index) => {
            const akhir = index === STATUS.length - 1;
            return (
              <li
                key={status}
                className={`rounded-xl border px-[18px] py-4 ${akhir ? "border-ladang bg-ladang text-embun" : "border-garis bg-white"}`}
              >
                <span className={`text-[13px] font-bold ${akhir ? "text-matahari" : "text-tanah"}`}>Status {index + 1}</span>
                <div className="mt-1 font-display text-lg font-extrabold">{status}</div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="border-y border-garis bg-white">
        <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6">
          {LANGKAH.map((langkah, index) => (
            <article
              key={langkah.judul}
              className={`flex flex-wrap items-center gap-12 py-14 ${index < LANGKAH.length - 1 ? "border-b border-garis" : ""}`}
            >
              <div className="min-w-0 flex-[1_1_420px]">
                <span className="font-display text-[15px] font-black text-daun">{langkah.pelaku}</span>
                <h2 className="mt-2.5 mb-0 font-display text-[32px] leading-[1.15] font-black tracking-tight text-ladang">
                  {langkah.judul}
                </h2>
                <p className="mt-4 mb-0 text-[17px] leading-[1.65] text-[#4A4036]">{langkah.isi}</p>
              </div>
              <div className={panelClass} aria-hidden="true">
                {langkah.panel}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-24 sm:px-6">
        <h2 className="m-0 max-w-[640px] font-display text-[clamp(30px,3.4vw,42px)] leading-[1.12] font-black tracking-[-0.03em] text-ladang">
          Kalau ada yang tidak sesuai
        </h2>
        <p className="mt-3.5 max-w-[600px] text-[17px] leading-relaxed text-tanah">
          Masalah di lapangan tetap tercatat di pesanan yang sama, lengkap dengan waktu dan siapa yang mengubahnya.
        </p>
        <div className="mt-10 grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-4">
          {MASALAH.map((masalah) => (
            <div key={masalah.judul} className="rounded-2xl border border-garis bg-white p-[26px]">
              <h3 className="m-0 font-display text-xl font-extrabold">{masalah.judul}</h3>
              <p className="mt-2.5 mb-0 text-base leading-relaxed text-[#4A4036]">{masalah.isi}</p>
              {masalah.catatan && <p className="mt-3.5 mb-0 text-sm font-bold text-tanah">{masalah.catatan}</p>}
            </div>
          ))}
        </div>
      </section>

      <section className="bg-ladang text-embun">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-7 px-4 py-[72px] sm:px-6">
          <h2 className="m-0 max-w-[560px] font-display text-[clamp(28px,3vw,36px)] leading-[1.15] font-black tracking-tight">
            Siapa mengerjakan apa? Lihat pembagian perannya.
          </h2>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/untuk-dapur-dan-tengkulak"
              className="inline-flex min-h-[52px] items-center gap-2 rounded-xl bg-matahari px-6 text-base font-extrabold text-ladang no-underline hover:text-ladang"
            >
              Untuk dapur &amp; tengkulak <ArrowIcon />
            </Link>
            <Link
              to="/#katalog"
              className="inline-flex min-h-[52px] items-center rounded-xl border border-embun/40 px-6 text-base font-bold text-embun no-underline hover:text-white"
            >
              Lihat katalog
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
