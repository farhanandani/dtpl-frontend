import { z } from "zod";
import { orderStatusSchema, paginationMetaSchema, receiptConditionSchema } from "../order/model";

// terbuka -> ditanggapi (pihak lawan merespons) -> eskalasi (minta Superadmin) -> selesai.
// Terpisah dari status pesanan; satu pesanan hanya boleh punya satu sengketa yang belum selesai.
export const disputeStatusSchema = z.enum(["terbuka", "ditanggapi", "eskalasi", "selesai"]);
export type DisputeStatus = z.infer<typeof disputeStatusSchema>;

export const disputeReasonSchema = z.enum(["jumlah_kurang", "kualitas_buruk", "barang_salah", "lainnya"]);
export type DisputeReason = z.infer<typeof disputeReasonSchema>;

// Koreksi nilai mengurangi nilai akhir pesanan (dihitung di laporan dan dashboard).
export const disputeResolutionSchema = z.enum(["koreksi_nilai", "retur_ganti", "tidak_dikabulkan"]);
export type DisputeResolution = z.infer<typeof disputeResolutionSchema>;

// Superadmin hanya terlibat setelah eskalasi.
export const disputePartySchema = z.enum(["dapur", "tengkulak", "superadmin"]);
export type DisputeParty = z.infer<typeof disputePartySchema>;

export const disputeEntryKindSchema = z.enum(["pesan", "usulan", "eskalasi", "putusan"]);
export type DisputeEntryKind = z.infer<typeof disputeEntryKindSchema>;

// Usulan baru membatalkan usulan lama yang masih menunggu.
export const disputeProposalStatusSchema = z.enum(["menunggu", "disetujui", "ditolak", "dibatalkan"]);
export type DisputeProposalStatus = z.infer<typeof disputeProposalStatusSchema>;

// Kolom decimal bisa datang sebagai string dari database.
const money = z.coerce.number();

export const disputeSummarySchema = z.object({
  id: z.string(),
  status: disputeStatusSchema,
  reason: disputeReasonSchema,
  description: z.string(),
  openedByParty: disputePartySchema,
  escalatedAt: z.string().nullable(),
  escalatedByParty: disputePartySchema.nullable(),
  // Hasil akhir; terisi setelah usulan disetujui atau Superadmin memutus.
  resolution: disputeResolutionSchema.nullable(),
  correctionAmount: money.nullable(),
  resolutionNote: z.string().nullable(),
  resolvedBySuperadmin: z.boolean(),
  resolvedAt: z.string().nullable(),
  orderId: z.string(),
  orderNumber: z.string(),
  kitchenName: z.string(),
  tengkulakName: z.string(),
  productName: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type DisputeSummary = z.infer<typeof disputeSummarySchema>;

export const disputeEntrySchema = z.object({
  id: z.string(),
  kind: disputeEntryKindSchema,
  authorParty: disputePartySchema,
  authorName: z.string().nullable(),
  message: z.string().nullable(),
  // Hanya untuk usulan dan putusan.
  resolution: disputeResolutionSchema.nullable(),
  amount: money.nullable(),
  proposalStatus: disputeProposalStatusSchema.nullable(),
  respondedByName: z.string().nullable(),
  respondedAt: z.string().nullable(),
  postedAt: z.string(),
});
export type DisputeEntry = z.infer<typeof disputeEntrySchema>;

// Isi pesanan untuk menilai sengketa (Superadmin hanya melihat pesanan lewat sini).
export const disputeOrderSchema = z.object({
  id: z.string(),
  orderNumber: z.string(),
  status: orderStatusSchema,
  kitchenName: z.string(),
  tengkulakName: z.string(),
  productName: z.string(),
  satuanSymbol: z.string(),
  quantity: z.number(),
  unitPrice: money,
  totalPrice: money,
  correctionAmount: money,
  // totalPrice - correctionAmount: sisa nilai yang masih bisa dikoreksi.
  finalPrice: money,
  deliveryDate: z.string(),
  receivedQuantity: z.number().nullable(),
  receiptCondition: receiptConditionSchema.nullable(),
  receiptNote: z.string().nullable(),
});
export type DisputeOrder = z.infer<typeof disputeOrderSchema>;

export const disputeDetailSchema = disputeSummarySchema.extend({
  // Sudut pandang pemanggil, menentukan aksi yang boleh dilakukan.
  myParty: disputePartySchema,
  order: disputeOrderSchema,
  // Urut dari yang pertama.
  entries: z.array(disputeEntrySchema),
});
export type DisputeDetail = z.infer<typeof disputeDetailSchema>;

export const paginatedDisputesSchema = z.object({
  items: z.array(disputeSummarySchema),
  meta: paginationMetaSchema,
});
export type PaginatedDisputes = z.infer<typeof paginatedDisputesSchema>;

// Dapur dan tengkulak melihat sengketa pesanannya; Superadmin hanya yang sudah dieskalasi.
export interface DisputeListParams {
  page?: number;
  limit?: number;
  status?: DisputeStatus;
  orderId?: string;
}

// Hanya untuk pesanan berstatus dikirim atau selesai.
export const openDisputePayloadSchema = z.object({
  orderId: z.string(),
  reason: disputeReasonSchema,
  description: z.string().trim().min(1).max(2000),
});
export type OpenDisputePayload = z.infer<typeof openDisputePayloadSchema>;

export const disputeMessagePayloadSchema = z.object({
  message: z.string().trim().min(1).max(2000),
});
export type DisputeMessagePayload = z.infer<typeof disputeMessagePayloadSchema>;

// Usulan (dapur/tengkulak) dan putusan Superadmin. amount wajib untuk koreksi nilai,
// maksimal sisa nilai pesanan.
export const disputeResolutionPayloadSchema = z.object({
  resolution: disputeResolutionSchema,
  amount: z.number().positive().optional(),
  note: z.string().trim().min(1).max(2000),
});
export type DisputeResolutionPayload = z.infer<typeof disputeResolutionPayloadSchema>;

export const escalateDisputePayloadSchema = z.object({
  reason: z.string().trim().min(1).max(2000),
});
export type EscalateDisputePayload = z.infer<typeof escalateDisputePayloadSchema>;
