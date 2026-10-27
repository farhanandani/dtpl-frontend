import { z } from "zod";
import { orderStatusSchema } from "../order/model";

// Dapur melihat pembelian, tengkulak melihat penjualan.
export const dashboardPerspectiveSchema = z.enum(["pembelian", "penjualan"]);
export type DashboardPerspective = z.infer<typeof dashboardPerspectiveSchema>;

export const dashboardSummarySchema = z.object({
  // Nilai pesanan selesai dalam periode.
  totalValue: z.number(),
  orderCount: z.number(),
  completedCount: z.number(),
  // Pesanan menunggu, diproses, dan dikirim.
  activeCount: z.number(),
  activeValue: z.number(),
  rejectedCount: z.number(),
  averageOrderValue: z.number(),
  // Selesai dibagi (selesai + ditolak); null kalau belum ada yang tuntas.
  completionRatePct: z.number().nullable(),
  previous: z.object({
    totalValue: z.number(),
    orderCount: z.number(),
    completedCount: z.number(),
  }),
  // null kalau periode sebelumnya 0 (tidak bisa dibandingkan).
  totalValueChangePct: z.number().nullable(),
  orderCountChangePct: z.number().nullable(),
});
export type DashboardSummary = z.infer<typeof dashboardSummarySchema>;

export const dashboardTrendPointSchema = z.object({
  // YYYY-MM-DD (per hari) atau YYYY-MM (per bulan).
  date: z.string(),
  orderCount: z.number(),
  totalValue: z.number(),
});
export type DashboardTrendPoint = z.infer<typeof dashboardTrendPointSchema>;

export const dashboardTopProductSchema = z.object({
  productId: z.string(),
  productName: z.string(),
  satuanSymbol: z.string(),
  quantity: z.number(),
  orderCount: z.number(),
  totalValue: z.number(),
});
export type DashboardTopProduct = z.infer<typeof dashboardTopProductSchema>;

export const dashboardTopPartnerSchema = z.object({
  // tengkulak (untuk dapur) atau kitchen (untuk tengkulak).
  type: z.enum(["tengkulak", "kitchen"]),
  id: z.string(),
  name: z.string(),
  orderCount: z.number(),
  totalValue: z.number(),
});
export type DashboardTopPartner = z.infer<typeof dashboardTopPartnerSchema>;

export const dashboardSchema = z.object({
  perspective: dashboardPerspectiveSchema,
  period: z.object({
    startDate: z.string(),
    endDate: z.string(),
    days: z.number(),
    granularity: z.enum(["day", "month"]),
    previousStartDate: z.string(),
    previousEndDate: z.string(),
  }),
  summary: dashboardSummarySchema,
  statusCounts: z.record(orderStatusSchema, z.number()),
  trend: z.array(dashboardTrendPointSchema),
  topProducts: z.array(dashboardTopProductSchema),
  topPartners: z.array(dashboardTopPartnerSchema),
  // Hanya untuk tengkulak.
  stockAlerts: z
    .object({
      productCount: z.number(),
      lowStockCount: z.number(),
      outOfStockCount: z.number(),
    })
    .nullable(),
});
export type Dashboard = z.infer<typeof dashboardSchema>;

// YYYY-MM-DD (WIB). Kosong = 30 hari terakhir sampai hari ini.
export interface DashboardParams {
  startDate?: string;
  endDate?: string;
}
