import { z } from "zod";
import { tarifBiayaLayananSchema } from "../biaya-layanan/tarif";
import { invoiceStatusSchema } from "../tagihan/status";

export const orderStatusSchema = z.enum(["menunggu", "diproses", "dikirim", "selesai", "ditolak"]);
export type OrderStatus = z.infer<typeof orderStatusSchema>;

export const receiptConditionSchema = z.enum(["sesuai", "tidak_sesuai"]);
export type ReceiptCondition = z.infer<typeof receiptConditionSchema>;

// aktif: masih berjalan. riwayat: sudah selesai atau ditolak.
export type OrderView = "aktif" | "riwayat";
export const ORDER_VIEW_STATUSES: Record<OrderView, OrderStatus[]> = {
  aktif: ["menunggu", "diproses", "dikirim"],
  riwayat: ["selesai", "ditolak"],
};

// Ringkasan tagihan prabayar yang menempel di pesanan. Hanya untuk peran dapur — untuk
// tengkulak key-nya tidak ada sama sekali, jadi jangan bercabang pada === null. Tagihan
// lahir saat tengkulak MENERIMA pesanan, jadi sudah ada sejak status `diproses`; null
// hanya selama pesanan masih `menunggu`. Notifikasi tagihan menaut ke detail pesanan,
// jadi ringkasan ini yang dibaca di sana.
export const orderTagihanSchema = z.object({
  id: z.string(),
  invoiceNumber: z.string(),
  status: invoiceStatusSchema,
  // Nilai barang seperti yang DIPESAN dan biaya layanan atasnya; keduanya beku sejak
  // tagihan lahir. Tidak dirinci ke dapur, hanya dipakai kalau memang perlu dihitung.
  goodsAmount: z.coerce.number(),
  feeAmount: z.coerce.number(),
  // Saldo kredit dapur yang dipakai memotong tagihan ini.
  creditApplied: z.coerce.number(),
  // goodsAmount + feeAmount - creditApplied: nominal yang benar-benar dibayar di muka.
  totalAmount: z.coerce.number(),
  dueAt: z.string(),
  paidAt: z.string().nullable(),
  paymentUrl: z.string().nullable(),
  linkExpiresAt: z.string().nullable(),
});
export type OrderTagihan = z.infer<typeof orderTagihanSchema>;

export const orderSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  status: orderStatusSchema,
  // Status tagihan prabayar pesanan ini, dikirim ke SEMUA peran. null berarti pesanan
  // belum diterima tengkulak sehingga belum punya tagihan — jadi selalu null selama
  // statusnya `menunggu`. Untuk tengkulak inilah satu-satunya info pembayaran yang
  // dikirim (nominalnya tidak, karena memuat biaya layanan), dan tombol "Tandai
  // dikirim" digerbangi `invoiceStatus === "lunas"`.
  invoiceStatus: invoiceStatusSchema.nullable(),
  // Ringkasan tagihannya; hanya untuk peran dapur, absent untuk tengkulak.
  tagihan: orderTagihanSchema.nullable().optional(),
  // Backend kirim flattened, bukan objek dapur/tengkulak/produk lengkap.
  kitchenId: z.string(),
  kitchenName: z.string(),
  tengkulakId: z.string(),
  tengkulakName: z.string(),
  productId: z.string(),
  productName: z.string(),
  satuanSymbol: z.string(),
  // Berat 1 satuan dalam gram, hanya untuk satuan turunan (null untuk satuan baku).
  gramPerUnit: z.number().nullable().optional(),
  quantity: z.number(),
  // Harga dikunci saat pesanan dibuat.
  unitPrice: z.number(),
  // Nilai seperti saat dipesan (quantity x unitPrice). Hanya dikirim ke peran dapur.
  orderedPrice: z.coerce.number().optional(),
  // Begitu pesanan `selesai`, nilainya ditulis ulang jadi unitPrice x receivedQuantity.
  // Sebelum selesai masih sama dengan nilai yang dipesan. Jadi untuk pesanan selesai,
  // angka ini adalah nilai yang DITERIMA, bukan yang dipesan — pakai orderedPrice
  // kalau yang dimaksud nilai pesanannya.
  totalPrice: z.number(),
  // Akumulasi koreksi dari sengketa; nilai akhir (finalPrice) = totalPrice - correctionAmount.
  correctionAmount: z.coerce.number().optional(),
  finalPrice: z.coerce.number().optional(),
  // Tiga field di bawah hanya dikirim untuk peran dapur (akuntan_dapur & kepala_dapur).
  // Untuk tengkulak key-nya tidak ada sama sekali, jadi jangan bercabang pada === null.
  // Dipakai untuk MENGHITUNG, bukan untuk ditampilkan sebagai baris terpisah: biaya
  // layanan sengaja tidak dirinci ke dapur.
  // Terisi sejak tengkulak menerima pesanan (biaya dibebankan bersamaan dengan lahirnya
  // tagihan prabayar), lalu dihitung ulang mengikuti jumlah yang diterima dan koreksi
  // sengketa. 0 selama pesanan masih `menunggu`.
  biayaLayanan: z.coerce.number().optional(),
  // Tarif yang dibekukan pada pesanan ini, supaya perubahan aturan tidak mengubahnya.
  tarifBiayaLayanan: tarifBiayaLayananSchema.nullable().optional(),
  // finalPrice + biayaLayanan: yang SEHARUSNYA ditanggung dapur menurut nilai akhir.
  // Beda dari `tagihan.totalAmount`, yang beku di nilai pesanan dan sudah dibayar di
  // muka. Selisihnya dikembalikan sebagai saldo kredit dapur, bukan sebagai refund.
  totalDibayar: z.coerce.number().optional(),
  deliveryDate: z.string(),
  note: z.string().nullable().optional(),
  // Terisi kalau pesanan terbentuk dari penawaran terpilih atas permintaan kebutuhan dapur.
  permintaanId: z.string().nullable().optional(),
  rejectionReason: z.string().nullable().optional(),
  // Diisi dapur saat konfirmasi penerimaan; null sebelum selesai.
  receivedQuantity: z.number().nullable().optional(),
  receiptCondition: receiptConditionSchema.nullable().optional(),
  receiptNote: z.string().nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Order = z.infer<typeof orderSchema>;

export const orderStatusLogSchema = z.object({
  status: orderStatusSchema,
  // Mis. alasan penolakan.
  note: z.string().nullable(),
  changedAt: z.string(),
  changedByName: z.string().nullable(),
});
export type OrderStatusLog = z.infer<typeof orderStatusLogSchema>;

// GET /orders/:id: pesanan + riwayat perubahan status, urut dari yang pertama.
export const orderDetailSchema = orderSchema.extend({
  timeline: z.array(orderStatusLogSchema),
});
export type OrderDetail = z.infer<typeof orderDetailSchema>;

// Dapur diambil backend dari Akuntan Dapur yang login. Stok produk langsung berkurang,
// dan dikembalikan kalau pesanan ditolak.
export const createOrderPayloadSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive(),
  // YYYY-MM-DD, tidak boleh sebelum hari ini.
  deliveryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  note: z.string().optional(),
});
export type CreateOrderPayload = z.infer<typeof createOrderPayloadSchema>;

export const completeOrderPayloadSchema = z.object({
  receivedQuantity: z.number().int().min(0),
  condition: receiptConditionSchema,
  // Wajib kalau tidak sesuai.
  note: z.string().max(1000).optional(),
});
export type CompleteOrderPayload = z.infer<typeof completeOrderPayloadSchema>;

export const rejectOrderPayloadSchema = z.object({
  reason: z.string().trim().min(1).max(500),
});
export type RejectOrderPayload = z.infer<typeof rejectOrderPayloadSchema>;

export const paginationMetaSchema = z.object({
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
});

const emptyCounts: Record<OrderStatus, number> = { menunggu: 0, diproses: 0, dikirim: 0, selesai: 0, ditolak: 0 };

export const paginatedOrdersSchema = z.object({
  items: z.array(orderSchema),
  meta: paginationMetaSchema,
  // Dihitung dari semua pesanan pemanggil, tidak terpengaruh filter & paginasi.
  summary: z
    .object({
      counts: z.record(orderStatusSchema, z.number()),
      // Total nilai pesanan berstatus selesai (penjualan untuk tengkulak, pembelian untuk dapur).
      completedValue: z.number(),
    })
    .default({ counts: emptyCounts, completedValue: 0 }),
});
export type PaginatedOrders = z.infer<typeof paginatedOrdersSchema>;

// Backend membatasi sesuai pemanggil: dapur lihat pesanan dapurnya, tengkulak lihat pesanan masuk ke dia.
// Urutan terbaru dulu.
export interface OrderListParams {
  page?: number;
  limit?: number;
  view?: OrderView;
  status?: OrderStatus;
}
