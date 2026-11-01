import { z } from "zod";
import { paginationMetaSchema } from "../order/model";

export const setoranStatusSchema = z.enum(["menunggu", "sudah_ditransfer"]);
export type SetoranStatus = z.infer<typeof setoranStatusSchema>;

// Kewajiban platform meneruskan nilai barang ke tengkulak. Dananya ditarik manual dari
// dashboard Sumopod lalu ditransfer Superadmin; sistem hanya mencatat statusnya.
// Lahir saat pesanan SELESAI (bukan saat tagihan lunas) sebesar nilai yang benar-benar
// diterima dapur: dana prabayar ditahan platform sampai barangnya sampai.
export const setoranSchema = z.object({
  id: z.string(),
  status: setoranStatusSchema,
  amount: z.coerce.number(),
  tengkulakId: z.string(),
  tengkulakName: z.string(),
  tengkulakPhone: z.string().nullable(),
  invoiceId: z.string(),
  invoiceNumber: z.string(),
  orderNumber: z.string(),
  invoicePaidAt: z.string().nullable(),
  // Dana baru cair T+2 di Sumopod; sebelum tanggal ini uangnya belum bisa ditransfer.
  invoiceSettledAt: z.string().nullable(),
  // Kapan Superadmin menandai transfernya, dan siapa.
  settledAt: z.string().nullable(),
  settledByName: z.string().nullable(),
  // true kalau koreksi sengketa menurunkan nilai barang SETELAH dananya ditransfer ke
  // tengkulak. Nominalnya tidak diturunkan (uangnya sudah keluar); `note` menjelaskan
  // berapa kelebihannya, dan Superadmin menagihnya di luar sistem.
  needsReview: z.boolean(),
  note: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Setoran = z.infer<typeof setoranSchema>;

export const paginatedSetoranSchema = z.object({
  items: z.array(setoranSchema),
  meta: paginationMetaSchema,
  // Dihitung dari seluruh hasil filter, bukan cuma halaman ini.
  summary: z.object({
    totalMenunggu: z.coerce.number(),
    totalSudahDitransfer: z.coerce.number(),
  }),
});
export type PaginatedSetoran = z.infer<typeof paginatedSetoranSchema>;

export const tandaiTransferPayloadSchema = z.object({
  note: z.string().trim().max(500).optional(),
});
export type TandaiTransferPayload = z.infer<typeof tandaiTransferPayloadSchema>;

export interface SetoranListParams {
  page?: number;
  limit?: number;
  status?: SetoranStatus;
  tengkulakId?: string;
  // YYYY-MM-DD (WIB). Kosong = tanpa batas.
  startDate?: string;
  endDate?: string;
}

// Dana belum cair di Sumopod, jadi belum bisa ditransfer ke tengkulak.
export const isDanaBelumCair = (setoran: Pick<Setoran, "invoiceSettledAt">, now: Date = new Date()) =>
  !setoran.invoiceSettledAt || new Date(setoran.invoiceSettledAt) > now;
