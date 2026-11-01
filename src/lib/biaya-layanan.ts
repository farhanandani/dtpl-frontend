import type { TarifBiayaLayanan } from "../service/biaya-layanan/tarif";

/**
 * Biaya layanan platform dari nilai barang.
 *
 * Ini salinan persis `hitungBiayaLayanan` di backend (`src/biaya-layanan/biaya-layanan.util.ts`).
 * Angka yang mengikat tetap yang dihitung backend saat pesanan dibuat dan saat pesanan
 * selesai; fungsi ini hanya untuk pratinjau, dan harus memberi hasil yang sama supaya
 * Total di UI tidak pernah berbeda dari tagihan. Kalau backend mengubah rumusnya,
 * berkas ini wajib ikut diubah.
 *
 * Urutannya penting: minimum diterapkan dulu, lalu hasilnya dibatasi pada nilai barang
 * sendiri — pesanan yang nilainya lebih kecil dari biaya minimum tidak ditagih melebihi
 * harga barangnya.
 */
export function hitungBiayaLayanan(nilaiBarang: number, tarif: TarifBiayaLayanan | null | undefined): number {
  if (!tarif) return 0;
  const value = Number(tarif.value);
  if (!Number.isFinite(value) || value <= 0) return 0;
  if (!Number.isFinite(nilaiBarang) || nilaiBarang <= 0) return 0;

  const biaya = tarif.type === "persentase" ? (nilaiBarang * value) / 100 : value;
  const minimum = Math.max(0, Number(tarif.minimum) || 0);
  return Math.min(Math.max(Math.round(biaya), Math.round(minimum)), Math.floor(nilaiBarang));
}

/**
 * Total yang akan dibayar dapur untuk sejumlah barang.
 *
 * Selalu dihitung dari `basePrice` (harga jual tengkulak), bukan dari `price` katalog
 * yang sudah bruto: harga bruto dibulatkan per satuan, sementara biaya sebenarnya
 * dihitung sekali dari total. Mengalikan harga bruto membuat Total di UI berbeda
 * beberapa rupiah dari tagihan pada setiap harga dasar yang tidak bulat.
 */
export function hitungTotalPesanan(quantity: number, basePrice: number, tarif: TarifBiayaLayanan | null | undefined) {
  const nilaiBarang = Math.round(quantity * basePrice * 100) / 100;
  const biayaLayanan = hitungBiayaLayanan(nilaiBarang, tarif);
  return { nilaiBarang, biayaLayanan, total: Math.round((nilaiBarang + biayaLayanan) * 100) / 100 };
}
