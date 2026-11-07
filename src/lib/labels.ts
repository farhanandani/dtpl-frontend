import type { Role } from "../store/useAuthStore";
import type { PenawaranStatus, PermintaanStatus } from "../service/permintaan/model";

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Superadmin",
  akuntan_dapur: "Akuntan Dapur",
  kepala_dapur: "Kepala Dapur",
  tengkulak: "Tengkulak",
};

// Warna preset antd <Tag color>. (Sprint 1 Figma: admin=blue, akuntan_dapur=gold, kepala_dapur=green)
export const ROLE_COLOR: Record<Role, string> = {
  admin: "blue",
  akuntan_dapur: "gold",
  kepala_dapur: "green",
  tengkulak: "purple",
};

export type OrderStatus = "menunggu" | "diproses" | "dikirim" | "selesai" | "ditolak";

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  menunggu: "Menunggu Konfirmasi",
  diproses: "Diproses",
  dikirim: "Dikirim",
  selesai: "Selesai",
  ditolak: "Ditolak",
};

export const RECEIPT_CONDITION_LABEL: Record<"sesuai" | "tidak_sesuai", string> = {
  sesuai: "Sesuai",
  tidak_sesuai: "Tidak sesuai",
};

export const ORDER_STATUS_COLOR: Record<OrderStatus, string> = {
  menunggu: "orange",
  diproses: "blue",
  dikirim: "purple",
  selesai: "green",
  ditolak: "red",
};

// Permintaan kebutuhan dapur (open tender) dan penawaran tengkulak.
export const PERMINTAAN_STATUS_LABEL: Record<PermintaanStatus, string> = {
  terbuka: "Terbuka",
  terpenuhi: "Terpenuhi",
  dibatalkan: "Dibatalkan",
  kedaluwarsa: "Kedaluwarsa",
};

export const PERMINTAAN_STATUS_COLOR: Record<PermintaanStatus, string> = {
  terbuka: "blue",
  terpenuhi: "green",
  dibatalkan: "default",
  kedaluwarsa: "orange",
};

export const PENAWARAN_STATUS_LABEL: Record<PenawaranStatus, string> = {
  diajukan: "Diajukan",
  dipilih: "Dipilih",
  ditolak: "Ditolak",
  ditarik: "Ditarik",
};

export const PENAWARAN_STATUS_COLOR: Record<PenawaranStatus, string> = {
  diajukan: "blue",
  dipilih: "green",
  ditolak: "red",
  ditarik: "default",
};

export type StockMovementType = "stok_awal" | "panen" | "pesanan" | "pesanan_ditolak";

export const STOCK_MOVEMENT_LABEL: Record<StockMovementType, string> = {
  stok_awal: "Stok Awal",
  panen: "Hasil Panen",
  pesanan: "Pesanan",
  pesanan_ditolak: "Pesanan Ditolak",
};

export const STOCK_MOVEMENT_COLOR: Record<StockMovementType, string> = {
  stok_awal: "default",
  panen: "green",
  pesanan: "blue",
  pesanan_ditolak: "orange",
};

export type DisputeStatus = "terbuka" | "ditanggapi" | "eskalasi" | "selesai";

export const DISPUTE_STATUS_LABEL: Record<DisputeStatus, string> = {
  terbuka: "Terbuka",
  ditanggapi: "Ditanggapi",
  eskalasi: "Eskalasi",
  selesai: "Selesai",
};

export const DISPUTE_STATUS_COLOR: Record<DisputeStatus, string> = {
  terbuka: "orange",
  ditanggapi: "blue",
  eskalasi: "red",
  selesai: "green",
};

export const DISPUTE_REASON_LABEL: Record<"jumlah_kurang" | "kualitas_buruk" | "barang_salah" | "lainnya", string> = {
  jumlah_kurang: "Jumlah kurang",
  kualitas_buruk: "Kualitas buruk",
  barang_salah: "Barang salah",
  lainnya: "Lainnya",
};

export const DISPUTE_RESOLUTION_LABEL: Record<"koreksi_nilai" | "retur_ganti" | "tidak_dikabulkan", string> = {
  koreksi_nilai: "Koreksi nilai",
  retur_ganti: "Retur dan ganti barang",
  tidak_dikabulkan: "Tidak dikabulkan",
};

export const DISPUTE_PARTY_LABEL: Record<"dapur" | "tengkulak" | "superadmin", string> = {
  dapur: "Dapur",
  tengkulak: "Tengkulak",
  superadmin: "Superadmin",
};

export const DISPUTE_PROPOSAL_STATUS_LABEL: Record<"menunggu" | "disetujui" | "ditolak" | "dibatalkan", string> = {
  menunggu: "Menunggu tanggapan",
  disetujui: "Disetujui",
  ditolak: "Ditolak",
  dibatalkan: "Digantikan usulan baru",
};

export const DISPUTE_PROPOSAL_STATUS_COLOR: Record<"menunggu" | "disetujui" | "ditolak" | "dibatalkan", string> = {
  menunggu: "gold",
  disetujui: "green",
  ditolak: "red",
  dibatalkan: "default",
};

// Halaman pertama setelah login. Dapur & tengkulak ke Dashboard; Superadmin belum punya Dashboard jadi ke Dapur.
export function homePathFor(roles: Role[]): string {
  if (roles.includes("admin")) return "/kitchen";
  if (roles.includes("akuntan_dapur") || roles.includes("kepala_dapur") || roles.includes("tengkulak")) return "/dashboard";
  return "/login";
}

// Tujuan setelah login. `next` datang dari landing page (mis. /katalog?produk=<id>) dan
// hanya dipakai kalau jalurnya internal dan perannya boleh membukanya; selain itu
// kembali ke halaman awal peran.
export function postLoginPathFor(roles: Role[], next: string | null | undefined): string {
  const home = homePathFor(roles);
  // Tolak "//host" dan "/\host" (dibaca browser sebagai URL lain) supaya tidak jadi open redirect.
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return home;
  const isDapur = roles.includes("akuntan_dapur") || roles.includes("kepala_dapur");
  if (next.startsWith("/katalog") && !isDapur) return home;
  return next;
}

// Label tombol "kembali" di halaman 404/403, sesuai tujuan homePathFor.
export function homeLabelFor(roles: Role[]): string {
  const path = homePathFor(roles);
  if (path === "/dashboard") return "Kembali ke Dashboard";
  if (path === "/kitchen") return "Kembali ke halaman Dapur";
  return "Kembali ke halaman masuk";
}

// Minimal 8 karakter, memuat huruf dan angka.
export const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
export const PASSWORD_MESSAGE = "Kata sandi minimal 8 karakter serta memuat huruf dan angka";

// Tagihan QRIS prabayar: terbit saat tengkulak menerima pesanan dan harus lunas sebelum
// barang boleh dikirim. Tidak ada status "kedaluwarsa": link QRIS yang mati tidak
// menghapus kewajiban, status tetap menunggu pembayaran. "Ditahan" hanya ada pada tagihan
// warisan alur pascabayar.
export type InvoiceStatus = "ditahan" | "menunggu_pembayaran" | "lunas" | "batal";

export const INVOICE_STATUS_LABEL: Record<InvoiceStatus, string> = {
  ditahan: "Ditahan",
  menunggu_pembayaran: "Menunggu Pembayaran",
  lunas: "Lunas",
  batal: "Dibatalkan",
};

export const INVOICE_STATUS_COLOR: Record<InvoiceStatus, string> = {
  ditahan: "orange",
  menunggu_pembayaran: "blue",
  lunas: "green",
  batal: "default",
};

// Saldo kredit dapur: kelebihan bayar prabayar yang dikembalikan sebagai potongan tagihan
// berikutnya. Label menerangkan SEBAB entri; arahnya dari tanda `amount`, bukan dari type.
export type KreditType = "penerimaan_kurang" | "koreksi_sengketa" | "potong_tagihan";

export const KREDIT_TYPE_LABEL: Record<KreditType, string> = {
  penerimaan_kurang: "Barang kurang diterima",
  koreksi_sengketa: "Koreksi sengketa",
  potong_tagihan: "Potongan tagihan",
};

export const KREDIT_TYPE_COLOR: Record<KreditType, string> = {
  penerimaan_kurang: "gold",
  koreksi_sengketa: "volcano",
  potong_tagihan: "blue",
};

// Kewajiban platform meneruskan nilai barang ke tengkulak; transfernya manual.
export type SetoranStatus = "menunggu" | "sudah_ditransfer";

export const SETORAN_STATUS_LABEL: Record<SetoranStatus, string> = {
  menunggu: "Menunggu",
  sudah_ditransfer: "Sudah Ditransfer",
};

export const SETORAN_STATUS_COLOR: Record<SetoranStatus, string> = {
  menunggu: "gold",
  sudah_ditransfer: "green",
};

// Aturan biaya layanan platform (Superadmin).
export const BIAYA_LAYANAN_SCOPE_LABEL: Record<"semua_dapur" | "dapur_tertentu", string> = {
  semua_dapur: "Semua dapur",
  dapur_tertentu: "Dapur tertentu",
};

export const BIAYA_LAYANAN_TYPE_LABEL: Record<"persentase" | "tetap", string> = {
  persentase: "Persentase",
  tetap: "Nilai tetap",
};
