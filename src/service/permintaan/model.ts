import { z } from "zod";
import { paginationMetaSchema } from "../order/model";
import { tarifBiayaLayananSchema } from "../biaya-layanan/tarif";

// Open tender: dapur membuka permintaan, tengkulak dari mana saja menawar, dapur memilih satu penawaran.
export const permintaanStatusSchema = z.enum(["terbuka", "terpenuhi", "dibatalkan", "kedaluwarsa"]);
export type PermintaanStatus = z.infer<typeof permintaanStatusSchema>;

export const penawaranStatusSchema = z.enum(["diajukan", "dipilih", "ditolak", "ditarik"]);
export type PenawaranStatus = z.infer<typeof penawaranStatusSchema>;

// Ringkasan penawaran milik tengkulak pemanggil pada satu permintaan.
export const myOfferSchema = z.object({
  id: z.string(),
  status: penawaranStatusSchema,
  quantity: z.number(),
  unitPrice: z.number(),
  estimatedDeliveryDate: z.string(),
});
export type MyOffer = z.infer<typeof myOfferSchema>;

export const permintaanSchema = z.object({
  id: z.string(),
  requestNumber: z.string(),
  status: permintaanStatusSchema,
  itemName: z.string(),
  kategori: z.object({ id: z.string(), name: z.string() }),
  satuan: z.object({ id: z.string(), name: z.string(), symbol: z.string() }),
  quantity: z.number(),
  minQuality: z.string(),
  // YYYY-MM-DD.
  neededDate: z.string(),
  // Hari terakhir tengkulak boleh menawar (sampai akhir hari).
  offerDeadline: z.string(),
  note: z.string().nullable(),
  cancellationReason: z.string().nullable(),
  kitchen: z.object({ id: z.string(), name: z.string(), address: z.string() }),
  createdByName: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  closedAt: z.string().nullable(),
  // Hanya untuk dapur: jumlah penawaran yang masuk (tidak termasuk yang ditarik).
  offerCount: z.number().optional(),
  // Hanya untuk tengkulak: penawarannya sendiri, kalau ada.
  myOffer: myOfferSchema.nullable().optional(),
});
export type Permintaan = z.infer<typeof permintaanSchema>;

const emptyCounts: Record<PermintaanStatus, number> = { terbuka: 0, terpenuhi: 0, dibatalkan: 0, kedaluwarsa: 0 };

export const paginatedPermintaanSchema = z.object({
  items: z.array(permintaanSchema),
  meta: paginationMetaSchema,
  // Hanya untuk dapur; null untuk tengkulak.
  summary: z
    .object({ counts: z.record(permintaanStatusSchema, z.number()) })
    .nullable()
    .transform((summary) => summary ?? { counts: emptyCounts }),
});
export type PaginatedPermintaan = z.infer<typeof paginatedPermintaanSchema>;

export const penawaranSchema = z.object({
  id: z.string(),
  permintaanId: z.string(),
  status: penawaranStatusSchema,
  tengkulak: z.object({
    id: z.string(),
    name: z.string(),
    phone: z.string().nullable(),
    address: z.string().nullable(),
  }),
  product: z.object({ id: z.string(), name: z.string() }),
  quantity: z.number(),
  unitPrice: z.number(),
  totalPrice: z.number(),
  estimatedDeliveryDate: z.string(),
  note: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  // Hanya di daftar perbandingan untuk dapur.
  coversFullQuantity: z.boolean().optional(),
  // Dua field di bawah hanya ada di perbandingan penawaran untuk dapur; tengkulak tidak
  // boleh melihat biaya layanan sama sekali. Perkiraan — nilai yang mengikat dihitung
  // backend saat pesanan dibuat dan saat pesanan selesai.
  biayaLayanan: z.coerce.number().optional(),
  totalDibayar: z.coerce.number().optional(),
});
export type Penawaran = z.infer<typeof penawaranSchema>;

// GET /permintaan/:id/penawaran (dapur): permintaan + semua penawaran yang masuk, termurah dulu.
// Ini "keranjang"-nya jalur tender, jadi total yang akan dibayar ikut dikirim.
export const offerComparisonSchema = z.object({
  permintaan: permintaanSchema,
  // Tarif yang berlaku untuk dapur ini; null kalau tidak ada aturan aktif.
  tarifBiayaLayanan: tarifBiayaLayananSchema.nullable().optional(),
  items: z.array(penawaranSchema),
});
export type OfferComparison = z.infer<typeof offerComparisonSchema>;

// GET /penawaran (tengkulak): penawaran sendiri + permintaannya + pesanan yang terbentuk kalau dipilih.
export const myPenawaranSchema = penawaranSchema.extend({
  permintaan: permintaanSchema,
  order: z.object({ id: z.string(), orderNumber: z.string() }).nullable(),
});
export type MyPenawaran = z.infer<typeof myPenawaranSchema>;

export const paginatedMyPenawaranSchema = z.object({
  items: z.array(myPenawaranSchema),
  meta: paginationMetaSchema,
});
export type PaginatedMyPenawaran = z.infer<typeof paginatedMyPenawaranSchema>;

// PATCH /permintaan/:id/penawaran/:penawaranId/select.
export const selectOfferResultSchema = z.object({
  penawaran: penawaranSchema,
  order: z.object({ id: z.string(), orderNumber: z.string(), status: z.string() }),
});
export type SelectOfferResult = z.infer<typeof selectOfferResultSchema>;

const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const permintaanPayloadSchema = z.object({
  itemName: z.string().trim().min(1).max(100),
  masterKategoriId: z.string(),
  masterSatuanId: z.string(),
  quantity: z.number().int().positive(),
  minQuality: z.string().trim().min(1).max(500),
  neededDate: dateString,
  // Antara hari ini dan tanggal dibutuhkan.
  offerDeadline: dateString,
  note: z.string().max(1000).optional(),
});
export type PermintaanPayload = z.infer<typeof permintaanPayloadSchema>;

export const cancelPermintaanPayloadSchema = z.object({
  reason: z.string().trim().min(1).max(500),
});
export type CancelPermintaanPayload = z.infer<typeof cancelPermintaanPayloadSchema>;

export const penawaranPayloadSchema = z.object({
  permintaanId: z.string(),
  // Produk milik tengkulak dengan satuan yang sama dengan permintaan.
  productId: z.string(),
  // Boleh sebagian dari jumlah permintaan.
  quantity: z.number().int().positive(),
  unitPrice: z.number().positive(),
  estimatedDeliveryDate: dateString,
  note: z.string().max(1000).optional(),
});
export type PenawaranPayload = z.infer<typeof penawaranPayloadSchema>;

export const updatePenawaranPayloadSchema = penawaranPayloadSchema.omit({ permintaanId: true }).partial();
export type UpdatePenawaranPayload = z.infer<typeof updatePenawaranPayloadSchema>;

// terdekat: batas waktu penawaran paling dekat dulu.
export type PermintaanSort = "terdekat" | "terbaru";

// Dapur: permintaan dapurnya. Tengkulak: permintaan terbuka dari semua dapur (status diabaikan).
export interface PermintaanListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: PermintaanStatus;
  masterKategoriId?: string;
  sort?: PermintaanSort;
}

export interface PenawaranListParams {
  page?: number;
  limit?: number;
  status?: PenawaranStatus;
}
