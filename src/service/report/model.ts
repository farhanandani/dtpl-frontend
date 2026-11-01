import { z } from "zod";
import { orderStatusSchema } from "../order/model";

// Dapur mendapat laporan pembelian, tengkulak laporan penjualan.
export const reportTypeSchema = z.enum(["pembelian", "penjualan"]);
export type ReportType = z.infer<typeof reportTypeSchema>;

export const reportProductSchema = z.object({
  productId: z.string(),
  productName: z.string(),
  satuanSymbol: z.string(),
  tengkulakName: z.string(),
  orderCount: z.number(),
  // Jumlah yang DITERIMA, bukan yang dipesan — sejalan dengan totalValue, yang juga
  // mengikuti nilai akhir pesanan. Laporan hanya menghitung pesanan selesai, jadi
  // jumlah diterima selalu sudah diketahui.
  quantity: z.number(),
  totalValue: z.number(),
});
export type ReportProduct = z.infer<typeof reportProductSchema>;

export const reportSchema = z.object({
  type: reportTypeSchema,
  // null = tanpa batas (sejak awal / sampai hari ini).
  period: z.object({
    startDate: z.string().nullable(),
    endDate: z.string().nullable(),
  }),
  // Dihitung dari pesanan selesai; status lain hanya ada di statusCounts.
  summary: z.object({
    transactionCount: z.number(),
    // Menjumlahkan jumlah yang DITERIMA, bukan yang dipesan.
    totalQuantity: z.number(),
    totalValue: z.number(),
    statusCounts: z.record(orderStatusSchema, z.number()),
  }),
  // Urut dari nilai transaksi terbesar.
  products: z.array(reportProductSchema),
});
export type Report = z.infer<typeof reportSchema>;

// YYYY-MM-DD (WIB), inklusif di kedua ujung. Kosong = tanpa batas.
export interface ReportParams {
  startDate?: string;
  endDate?: string;
}
