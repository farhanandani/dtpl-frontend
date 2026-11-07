import { Link } from "react-router-dom";
import { ArrowIcon } from "./KategoriIcon";
import { useLandingSession } from "./useForm";

const FITUR_DAPUR = [
  {
    judul: "Katalog yang relevan",
    isi: "Hanya produk dari tengkulak yang ditugaskan ke dapur Anda, dengan harga yang sudah termasuk biaya layanan.",
  },
  {
    judul: "Permintaan terbuka",
    isi: "Butuh barang yang belum ada di katalog? Buat permintaan, tengkulak mengajukan penawaran, lalu pilih yang paling cocok.",
  },
  {
    judul: "Tagihan dan saldo kredit",
    isi: "Bayar lewat QRIS sebelum barang dikirim. Selisih dari barang yang kurang tersimpan sebagai saldo dan memotong tagihan berikutnya.",
  },
  {
    judul: "Laporan belanja",
    isi: "Rekap pesanan dan pengeluaran dapur, siap dibaca kepala dapur kapan saja.",
  },
];

const FITUR_TENGKULAK = [
  {
    judul: "Produk dan riwayat stok",
    isi: "Sampai tiga foto per produk. Setiap panen, pesanan, dan penolakan tercatat di riwayat stok.",
  },
  {
    judul: "Stok katalog terpisah",
    isi: "Tawarkan sebagian saja, misalnya 50 dari 100 kg kentang, tanpa mengubah catatan stok gudang.",
  },
  {
    judul: "Proses pesanan",
    isi: "Terima, tandai dikirim setelah tagihan lunas, atau tolak dengan alasan. Stok kembali otomatis saat ditolak.",
  },
  {
    judul: "Setoran",
    isi: "Pantau pembayaran dari dapur yang sudah dan belum ditransfer ke rekening Anda.",
  },
];

// Kosong = peran itu tidak punya akses. Diselaraskan dengan RoleRoute di routes/router.tsx.
const TABEL_PERAN: [string, string, string, string, string][] = [
  ["Katalog dan pesanan", "Memesan", "Melihat", "Memproses", ""],
  ["Permintaan terbuka", "Membuat", "Melihat", "Menawarkan", ""],
  ["Tagihan dan saldo kredit", "Membayar", "Melihat", "Setoran", "Mengawasi"],
  ["Produk dan stok", "", "", "Mengelola", ""],
  ["Sengketa", "Membuka", "Melihat", "Menanggapi", "Memutuskan eskalasi"],
  ["Dapur, tengkulak, pengguna", "", "", "", "Mengelola"],
];

const PERAN = ["Akuntan Dapur", "Kepala Dapur", "Tengkulak", "Pengelola"];

function DaftarFitur({ fitur, gelap }: { fitur: { judul: string; isi: string }[]; gelap?: boolean }) {
  return (
    <div className="grid min-w-0 flex-[2_1_520px] grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-x-10 gap-y-8">
      {fitur.map((item) => (
        <div key={item.judul}>
          <h3 className="m-0 font-display text-[19px] font-extrabold">{item.judul}</h3>
          <p className={`mt-2 mb-0 text-base leading-relaxed ${gelap ? "text-embun/80" : "text-[#4A4036]"}`}>{item.isi}</p>
        </div>
      ))}
    </div>
  );
}

export function PeranPage() {
  const { isAuthenticated, homePath } = useLandingSession();

  return (
    <main>
      <section className="mx-auto max-w-[1200px] px-4 pt-16 pb-16 sm:px-6 sm:pt-20">
        <p className="mb-[18px] text-sm font-bold tracking-[0.08em] text-tanah uppercase">Untuk dapur &amp; tengkulak</p>
        <h1 className="m-0 max-w-[820px] font-display text-[clamp(38px,5vw,62px)] leading-[1.04] font-black tracking-[-0.035em] text-ladang">
          Satu aplikasi, masing-masing melihat bagiannya.
        </h1>
        <p className="mt-6 max-w-[620px] text-[19px] leading-relaxed text-[#4A4036]">
          Dapur mengurus belanja dan pembayaran, tengkulak mengurus stok dan pengiriman. Data tiap dapur dan tengkulak
          terpisah, jadi tidak ada yang melihat pesanan milik pihak lain.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href="#dapur"
            className="inline-flex min-h-12 items-center rounded-xl bg-ladang px-[22px] text-[15px] font-bold text-embun no-underline hover:text-white"
          >
            Saya dari dapur
          </a>
          <a
            href="#tengkulak"
            className="inline-flex min-h-12 items-center rounded-xl border border-[#CBDAC2] bg-[#E9F0E3] px-[22px] text-[15px] font-bold text-[#244A2C] no-underline"
          >
            Saya tengkulak
          </a>
        </div>
      </section>

      <section id="dapur" className="scroll-mt-4 border-y border-garis bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap gap-14 px-4 py-[88px] sm:px-6">
          <div className="max-w-[420px] min-w-0 flex-[1_1_340px]">
            <p className="m-0 text-sm font-bold tracking-[0.08em] text-daun uppercase">Untuk dapur</p>
            <h2 className="mt-3 mb-0 font-display text-[clamp(30px,3.2vw,40px)] leading-[1.12] font-black tracking-[-0.03em] text-ladang">
              Belanja tercatat, tagihan jelas.
            </h2>
            <p className="mt-4 mb-0 text-[17px] leading-[1.65] text-[#4A4036]">
              Akuntan dapur yang memesan dan membayar. Kepala dapur bisa membuka semua halaman yang sama untuk memantau,
              tanpa bisa mengubah apa pun.
            </p>
          </div>
          <DaftarFitur fitur={FITUR_DAPUR} />
        </div>
      </section>

      <section id="tengkulak" className="scroll-mt-4 bg-ladang text-embun">
        <div className="mx-auto flex max-w-[1200px] flex-wrap gap-14 px-4 py-[88px] sm:px-6">
          <div className="max-w-[420px] min-w-0 flex-[1_1_340px]">
            <p className="m-0 text-sm font-bold tracking-[0.08em] text-matahari uppercase">Untuk tengkulak</p>
            <h2 className="mt-3 mb-0 font-display text-[clamp(30px,3.2vw,40px)] leading-[1.12] font-black tracking-[-0.03em]">
              Pesanan rutin, stok terkendali.
            </h2>
            <p className="mt-4 mb-0 text-[17px] leading-[1.65] text-embun/80">
              Satu akun tengkulak bisa melayani beberapa dapur sekaligus. Pesanan dari tiap dapur masuk ke satu daftar.
            </p>
          </div>
          <DaftarFitur fitur={FITUR_TENGKULAK} gelap />
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-4 py-24 sm:px-6">
        <h2 className="m-0 max-w-[640px] font-display text-[clamp(30px,3.4vw,42px)] leading-[1.12] font-black tracking-[-0.03em] text-ladang">
          Siapa bisa melakukan apa
        </h2>
        <p className="mt-3.5 max-w-[620px] text-[17px] leading-relaxed text-tanah">
          Akun dibuat dan diberi peran oleh pengelola PanenHub. Satu orang bisa memegang lebih dari satu peran.
        </p>
        <div className="mt-9 overflow-x-auto rounded-2xl border border-garis bg-white">
          <table className="w-full min-w-[720px] border-collapse text-left text-[15px]">
            <thead>
              <tr className="bg-[#F1F3E9] text-[13px] font-bold tracking-wide text-tanah uppercase">
                <th scope="col" className="border-b border-garis px-4 py-3.5">
                  Kegiatan
                </th>
                {PERAN.map((peran) => (
                  <th key={peran} scope="col" className="border-b border-garis px-4 py-3.5">
                    {peran}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TABEL_PERAN.map(([kegiatan, ...akses], index) => {
                const garis = index < TABEL_PERAN.length - 1 ? "border-b border-garis" : "";
                return (
                  <tr key={kegiatan}>
                    <th scope="row" className={`px-4 py-3.5 align-top font-bold ${garis}`}>
                      {kegiatan}
                    </th>
                    {akses.map((nilai, kolom) => (
                      <td
                        key={PERAN[kolom]}
                        className={`px-4 py-3.5 align-top ${garis} ${!nilai || nilai === "Melihat" ? "text-tanah" : ""}`}
                      >
                        {nilai || <span aria-label="Tidak ada akses">—</span>}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="border-t border-garis">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-7 px-4 py-[72px] sm:px-6">
          <h2 className="m-0 max-w-[560px] font-display text-[clamp(28px,3vw,36px)] leading-[1.15] font-black tracking-tight text-ladang">
            Sudah punya akun? Langsung lihat stok hari ini.
          </h2>
          <div className="flex flex-wrap gap-3">
            <Link
              to={isAuthenticated ? homePath : "/login"}
              className="inline-flex min-h-[52px] items-center gap-2 rounded-xl bg-ladang px-6 text-base font-bold text-embun no-underline hover:text-white"
            >
              {isAuthenticated ? "Buka dashboard" : "Masuk ke PanenHub"} <ArrowIcon />
            </Link>
            <Link
              to="/cara-kerja"
              className="inline-flex min-h-[52px] items-center rounded-xl border border-[#CBDAC2] bg-[#E9F0E3] px-6 text-base font-bold text-[#244A2C] no-underline"
            >
              Lihat cara kerja
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
