import { z } from "zod";

// Cara biaya layanan dihitung dari nilai barang: persen dari nilai, atau nominal per transaksi.
export const biayaLayananTypeSchema = z.enum(["persentase", "tetap"]);
export type BiayaLayananType = z.infer<typeof biayaLayananTypeSchema>;

// Tarif yang dibekukan pada satu pesanan, atau yang berlaku untuk dapur saat ini.
// Kolom decimal MySQL bisa kembali sebagai string, jadi angkanya di-coerce.
// Berkas ini sengaja tidak mengimpor apa pun selain zod: dipakai product, order, dan
// permintaan sekaligus, jadi harus bebas dari siklus impor.
export const tarifBiayaLayananSchema = z.object({
  type: biayaLayananTypeSchema,
  value: z.coerce.number(),
  // Batas bawah biaya per transaksi (rupiah). 0 = tanpa batas bawah.
  minimum: z.coerce.number(),
});
export type TarifBiayaLayanan = z.infer<typeof tarifBiayaLayananSchema>;
