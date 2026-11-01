import { z } from "zod";
import { paginationMetaSchema } from "../order/model";

// Sebab sebuah entri lahir. `type` menerangkan SEBAB, tanda `amount` menerangkan ARAH —
// `potong_tagihan` bisa negatif (kredit dipakai memotong tagihan) maupun positif
// (potongannya dikembalikan karena tagihannya dibatalkan Superadmin). Jadi jangan
// menurunkan arah dari `type`; pakai tanda `amount`.
export const kreditTypeSchema = z.enum(["penerimaan_kurang", "koreksi_sengketa", "potong_tagihan"]);
export type KreditType = z.infer<typeof kreditTypeSchema>;

// Satu baris buku saldo kredit dapur. Kelebihan bayar dari alur prabayar tidak di-refund:
// ia masuk ke sini, lalu otomatis memotong tagihan prabayar pesanan berikutnya.
export const kreditEntrySchema = z.object({
  id: z.string(),
  // Bertanda: positif masuk, negatif terpakai.
  amount: z.coerce.number(),
  type: kreditTypeSchema,
  note: z.string().nullable(),
  kitchenId: z.string(),
  kitchenName: z.string(),
  // Pesanan dan tagihan sumber/pemakaiannya; null kalau tidak menaut ke keduanya.
  orderId: z.string().nullable(),
  orderNumber: z.string().nullable(),
  invoiceId: z.string().nullable(),
  invoiceNumber: z.string().nullable(),
  createdAt: z.string(),
});
export type KreditEntry = z.infer<typeof kreditEntrySchema>;

export const kreditListSchema = z.object({
  // Jumlah SELURUH entri dapur itu — bukan halaman ini, dan tidak terpengaruh filter
  // type. null untuk Superadmin yang tidak menyaring satu dapur: saldo lintas dapur
  // tidak punya arti.
  saldo: z.coerce.number().nullable(),
  items: z.array(kreditEntrySchema),
  meta: paginationMetaSchema,
});
export type KreditList = z.infer<typeof kreditListSchema>;

// Dapur hanya melihat kreditnya sendiri; kitchenId hanya berpengaruh untuk Superadmin.
export interface KreditListParams {
  page?: number;
  limit?: number;
  type?: KreditType;
  kitchenId?: string;
}
