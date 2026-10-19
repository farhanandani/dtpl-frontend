import { z } from "zod";

export const kitchenSchema = z.object({
  id: z.string(),
  name: z.string(),
  address: z.string(),
  // Backend cuma kirim nama & email kepala dapur (flattened), bukan objek user lengkap.
  kepalaDapurName: z.string(),
  kepalaDapurEmail: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Kitchen = z.infer<typeof kitchenSchema>;

export const createKitchenPayloadSchema = z.object({
  name: z.string().min(1),
  address: z.string().min(1),
  kepalaDapurId: z.string(),
});
export type CreateKitchenPayload = z.infer<typeof createKitchenPayloadSchema>;

export const updateKitchenPayloadSchema = z.object({
  name: z.string().min(1).optional(),
  address: z.string().min(1).optional(),
  kepalaDapurId: z.string().optional(),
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
