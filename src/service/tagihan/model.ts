import { z } from "zod";
import { paginationMetaSchema } from "../order/model";
import { invoiceStatusSchema } from "./status";

export { invoiceStatusSchema } from "./status";
export type { InvoiceStatus } from "./status";

const uang = z.coerce.number();
const uangNullable = z.coerce.number().nullable();

// Satu tagihan QRIS atas satu pesanan. Terbit saat tengkulak MENERIMA pesanan dan harus
// lunas sebelum tengkulak boleh mengirim barang (prabayar). Nilainya beku di jumlah yang
// dipesan: barang yang datang kurang atau koreksi sengketa tidak menurunkannya, tapi
// dikembalikan sebagai saldo kredit dapur.
export const tagihanSchema = z.object({
  id: z.string(),
  // Mis. "INV-2610-001".
  invoiceNumber: z.string(),
  status: invoiceStatusSchema,
  orderId: z.string(),
  orderNumber: z.string(),
  kitchenId: z.string(),
  kitchenName: z.string(),
  // Nilai barang dan biaya layanan yang menyusun totalAmount. Tidak dipecah di tampilan
  // dapur (biaya layanan tidak dirinci), tapi dipakai Superadmin.
  goodsAmount: uang,
  feeAmount: uang,
  // Saldo kredit dapur yang dipakai memotong tagihan ini.
  // Invarian: totalAmount === goodsAmount + feeAmount - creditApplied.
  creditApplied: uang,
  totalAmount: uang,
  dueAt: z.string(),
  paidAt: z.string().nullable(),
  paidAmount: uangNullable,
  // Dipungut gateway dan sisanya yang masuk ke platform, apa adanya dari Sumopod.
  // Baru terisi setelah link diterbitkan atau tagihan lunas.
  gatewayFee: uangNullable,
  netAmount: uangNullable,
  // Tanggal dana benar-benar cair di Sumopod (T+2), bukan tanggal dibayar.
  settledAt: z.string().nullable(),
  // true kalau nominal yang dibayar beda dari tagihan; perlu diperiksa Superadmin.
  needsReview: z.boolean(),
  paymentUrl: z.string().nullable(),
  paymentCode: z.string().nullable(),
  paymentCodeType: z.string().nullable(),
  paymentChannelUsed: z.string().nullable(),
  linkExpiresAt: z.string().nullable(),
  // Berapa kali kode pembayaran sudah diterbitkan.
  linkAttempt: z.number(),
  methodCode: z.string().nullable(),
  cancelReason: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Tagihan = z.infer<typeof tagihanSchema>;

export const paginatedTagihanSchema = z.object({
  items: z.array(tagihanSchema),
  meta: paginationMetaSchema,
});
export type PaginatedTagihan = z.infer<typeof paginatedTagihanSchema>;

export const batalkanTagihanPayloadSchema = z.object({
  reason: z.string().trim().max(500).optional(),
});
export type BatalkanTagihanPayload = z.infer<typeof batalkanTagihanPayloadSchema>;

// Dapur hanya melihat tagihan dapurnya; kitchenId hanya berpengaruh untuk Superadmin.
export interface TagihanListParams {
  page?: number;
  limit?: number;
  status?: z.infer<typeof invoiceStatusSchema>;
  kitchenId?: string;
}

// Tertunggak = menunggu pembayaran dan sudah lewat jatuh tempo. Tagihan yang ditahan
// tidak pernah tertunggak: dapur tidak bisa membayarnya selama sengketa berjalan.
// `ditahan` sendiri hanya mungkin pada tagihan warisan alur pascabayar; tagihan prabayar
// lahir langsung menunggu_pembayaran atau langsung lunas (tertutup penuh saldo kredit).
export const isTagihanJatuhTempo = (tagihan: Pick<Tagihan, "status" | "dueAt">, now: Date = new Date()) =>
  tagihan.status === "menunggu_pembayaran" && new Date(tagihan.dueAt) < now;

// Lunas tanpa lewat gateway: tertutup penuh saldo kredit dapur, atau nilainya memang nol.
// Tidak ada QRIS untuk tagihan seperti ini dan permintaan kode pembayarannya ditolak 409.
export const isLunasTanpaGateway = (tagihan: Pick<Tagihan, "status" | "methodCode">) =>
  tagihan.status === "lunas" && (tagihan.methodCode === "KREDIT" || tagihan.methodCode === "NIHIL");

// Kode pembayaran masih bisa dipakai langsung: ada URL-nya dan belum kedaluwarsa.
export const isPaymentLinkAktif = (
  tagihan: Pick<Tagihan, "paymentUrl" | "linkExpiresAt">,
  now: Date = new Date(),
) => Boolean(tagihan.paymentUrl) && (!tagihan.linkExpiresAt || new Date(tagihan.linkExpiresAt) > now);
