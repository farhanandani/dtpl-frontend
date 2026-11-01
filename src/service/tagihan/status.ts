import { z } from "zod";

// Dipisah dari model.ts supaya order/model.ts bisa memakainya tanpa siklus impor
// (model.ts tagihan sendiri mengimpor paginationMetaSchema dari order/model.ts).
export const invoiceStatusSchema = z.enum(["ditahan", "menunggu_pembayaran", "lunas", "batal"]);
export type InvoiceStatus = z.infer<typeof invoiceStatusSchema>;
