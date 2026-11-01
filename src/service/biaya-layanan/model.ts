import { z } from "zod";
import { paginationMetaSchema } from "../order/model";
import { biayaLayananTypeSchema } from "./tarif";

export { biayaLayananTypeSchema, tarifBiayaLayananSchema } from "./tarif";
export type { BiayaLayananType, TarifBiayaLayanan } from "./tarif";

// Sasaran aturan. Aturan dapur tertentu mengalahkan aturan semua dapur.
export const biayaLayananScopeSchema = z.enum(["semua_dapur", "dapur_tertentu"]);
export type BiayaLayananScope = z.infer<typeof biayaLayananScopeSchema>;

export const biayaLayananRuleSchema = z.object({
  id: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  name: z.string(),
  scope: biayaLayananScopeSchema,
  // Terisi hanya kalau scope = dapur_tertentu.
  kitchen: z.object({ id: z.string(), name: z.string() }).nullable(),
  calculationType: biayaLayananTypeSchema,
  // Persen (0 < v <= 100) untuk persentase, rupiah per transaksi untuk tetap.
  value: z.coerce.number(),
  // Batas bawah biaya per transaksi (rupiah); 0 = tanpa batas bawah.
  minimumFee: z.coerce.number(),
  isActive: z.boolean(),
  description: z.string().nullable(),
  // Jumlah pesanan yang sudah memakai aturan ini. > 0 berarti tidak bisa dihapus lagi.
  orderCount: z.number(),
});
export type BiayaLayananRule = z.infer<typeof biayaLayananRuleSchema>;

export const paginatedBiayaLayananSchema = z.object({
  items: z.array(biayaLayananRuleSchema),
  meta: paginationMetaSchema,
});
export type PaginatedBiayaLayanan = z.infer<typeof paginatedBiayaLayananSchema>;

// kitchenId wajib kalau scope = dapur_tertentu, dan harus kosong kalau scope = semua_dapur;
// backend menolak kombinasi lain dengan 400.
export const biayaLayananPayloadSchema = z.object({
  name: z.string().trim().min(1).max(150),
  scope: biayaLayananScopeSchema,
  kitchenId: z.string().optional(),
  calculationType: biayaLayananTypeSchema,
  value: z.number().positive(),
  minimumFee: z.number().min(0).optional(),
  description: z.string().max(1000).optional(),
});
export type BiayaLayananPayload = z.infer<typeof biayaLayananPayloadSchema>;

export const updateBiayaLayananPayloadSchema = biayaLayananPayloadSchema.partial();
export type UpdateBiayaLayananPayload = z.infer<typeof updateBiayaLayananPayloadSchema>;

export const setStatusBiayaLayananPayloadSchema = z.object({ isActive: z.boolean() });
export type SetStatusBiayaLayananPayload = z.infer<typeof setStatusBiayaLayananPayloadSchema>;

// GET /biaya-layanan/berlaku (dapur): tarif yang berlaku sekarang. Semuanya kecuali
// kitchenId bisa null kalau tidak ada aturan aktif.
export const tarifBerlakuSchema = z.object({
  kitchenId: z.string(),
  ruleId: z.string().nullable(),
  calculationType: biayaLayananTypeSchema.nullable(),
  value: z.coerce.number().nullable(),
  minimumFee: z.coerce.number().nullable(),
});
export type TarifBerlaku = z.infer<typeof tarifBerlakuSchema>;

const uang = z.coerce.number();

// GET /biaya-layanan/pendapatan. Dua blok angka yang sengaja dipisah:
// `total` = yang DITAGIHKAN (dari pesanan yang biayanya dibebankan di periode ini, yaitu
// saat tengkulak menerimanya — termasuk pesanan yang belum selesai),
// `realisasi` = yang TEREALISASI (hanya dari tagihan yang benar-benar lunas).
// Himpunannya berbeda, jadi jangan dijumlahkan.
export const pendapatanSchema = z.object({
  period: z.object({
    startDate: z.string(),
    endDate: z.string(),
    days: z.number(),
    granularity: z.enum(["day", "month"]),
  }),
  total: z.object({
    orderCount: z.number(),
    nilaiBarang: uang,
    biayaLayanan: uang,
  }),
  realisasi: z.object({
    invoiceCount: z.number(),
    biayaLayanan: uang,
    // Dipungut Sumopod (QRIS 0,7% + Rp 300).
    biayaGateway: uang,
    diterimaDariGateway: uang,
    // biayaLayanan - biayaGateway. INI pendapatan platform yang sebenarnya.
    marginPlatform: uang,
  }),
  setoranTengkulak: z.object({
    terutang: uang,
    sudahDitransfer: uang,
  }),
  perDapur: z.array(
    z.object({
      kitchenId: z.string(),
      kitchenName: z.string(),
      orderCount: z.number(),
      nilaiBarang: uang,
      biayaLayanan: uang,
    }),
  ),
  perPeriode: z.array(
    z.object({
      // YYYY-MM-DD (per hari) atau YYYY-MM (per bulan).
      date: z.string(),
      orderCount: z.number(),
      nilaiBarang: uang,
      biayaLayanan: uang,
    }),
  ),
});
export type Pendapatan = z.infer<typeof pendapatanSchema>;
export type PendapatanPerDapur = Pendapatan["perDapur"][number];
export type PendapatanPerPeriode = Pendapatan["perPeriode"][number];

export interface BiayaLayananListParams {
  page?: number;
  limit?: number;
  scope?: BiayaLayananScope;
  kitchenId?: string;
  // "true" hanya aturan aktif, "false" hanya yang nonaktif (backend memakai IsBooleanString).
  isActive?: "true" | "false";
}

// YYYY-MM-DD (WIB). Kosong = 30 hari terakhir sampai hari ini.
export interface PendapatanParams {
  startDate?: string;
  endDate?: string;
  kitchenId?: string;
}
