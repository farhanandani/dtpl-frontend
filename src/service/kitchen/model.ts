import { z } from "zod";

// nonaktif: dinonaktifkan Superadmin, tidak bisa login.
export const userStatusSchema = z.enum(["menunggu_aktivasi", "aktif", "nonaktif"]);
export type UserStatus = z.infer<typeof userStatusSchema>;

export const kitchenMemberSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  status: userStatusSchema.default("aktif"),
});
export type KitchenMember = z.infer<typeof kitchenMemberSchema>;

export const kitchenSchema = z.object({
  id: z.string(),
  name: z.string(),
  address: z.string(),
  // Backend cuma kirim nama & email kepala dapur (flattened), bukan objek user lengkap.
  kepalaDapurId: z.string().nullable().optional(),
  kepalaDapurName: z.string().nullable(),
  kepalaDapurEmail: z.string().nullable(),
  kepalaDapurStatus: userStatusSchema.default("aktif"),
  // Default supaya tetap jalan dengan backend yang belum kirim field ini.
  akuntanDapur: z.array(kitchenMemberSchema).default([]),
  tengkulakCount: z.number().default(0),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Kitchen = z.infer<typeof kitchenSchema>;

// 1 dapur = 1 Kepala Dapur, wajib saat buat dapur: pilih akun yang sudah ada (kepalaDapurId)
// atau buat akun baru (kepalaDapurBaru, link aktivasi dikirim ke email-nya). Isi salah satu saja.
export const createKitchenPayloadSchema = z
  .object({
    name: z.string().min(1),
    address: z.string().min(1),
    kepalaDapurId: z.string().optional(),
    kepalaDapurBaru: z.object({ name: z.string().min(1), email: z.email() }).optional(),
  })
  .refine((payload) => Boolean(payload.kepalaDapurId) !== Boolean(payload.kepalaDapurBaru), {
    message: "Isi salah satu: kepalaDapurId atau kepalaDapurBaru",
  });
export type CreateKitchenPayload = z.infer<typeof createKitchenPayloadSchema>;

// Kepala Dapur tidak dapat dipindah/diganti lewat edit dapur.
export const updateKitchenPayloadSchema = z.object({
  name: z.string().min(1).optional(),
  address: z.string().min(1).optional(),
});
export type UpdateKitchenPayload = z.infer<typeof updateKitchenPayloadSchema>;

// Dari GET /kitchen/available-kepala-dapur: user role kepala_dapur yang belum ditugaskan ke dapur mana pun.
export const availableKepalaDapurSchema = z.array(
  z.object({
    id: z.string(),
    name: z.string(),
    email: z.string(),
  }),
);
export type AvailableKepalaDapur = z.infer<typeof availableKepalaDapurSchema>;

export const paginationMetaSchema = z.object({
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
});

export const paginatedKitchensSchema = z.object({
  items: z.array(kitchenSchema),
  meta: paginationMetaSchema,
});
export type PaginatedKitchens = z.infer<typeof paginatedKitchensSchema>;

export interface KitchenListParams {
  page?: number;
  limit?: number;
}
