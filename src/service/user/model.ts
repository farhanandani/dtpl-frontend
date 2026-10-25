import { z } from "zod";
import { kitchenRefSchema, roleEntitySchema, roleSchema } from "../auth/model";
import { userStatusSchema, type UserStatus } from "../kitchen/model";

export const userSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string(),
  // User bisa punya lebih dari satu role (many-to-many di backend).
  roles: z.array(roleEntitySchema),
  // Default supaya tetap jalan dengan backend yang belum kirim field ini.
  kitchens: z.array(kitchenRefSchema).default([]),
  status: userStatusSchema.default("aktif"),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type User = z.infer<typeof userSchema>;

// Akun baru tidak pakai password awal: backend kirim link aktivasi ke email, user set password sendiri.
// kitchenIds boleh kosong (ditugaskan nanti). Kalau yang buat Akuntan Dapur, backend otomatis pakai dapurnya.
export const createUserPayloadSchema = z.object({
  name: z.string().min(1),
  email: z.email(),
  role: roleSchema,
  kitchenIds: z.array(z.string()).optional(),
});
export type CreateUserPayload = z.infer<typeof createUserPayloadSchema>;

// Role tidak dapat diubah setelah akun dibuat.
export const updateUserPayloadSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.email().optional(),
  password: z.string().min(8).optional(),
  kitchenIds: z.array(z.string()).optional(),
});
export type UpdateUserPayload = z.infer<typeof updateUserPayloadSchema>;

// Akun yang masih menunggu aktivasi diaktifkan pemiliknya sendiri lewat link di email.
export type ToggleableUserStatus = Extract<UserStatus, "aktif" | "nonaktif">;

export const paginationMetaSchema = z.object({
  total: z.number(),
  page: z.number(),
  limit: z.number(),
  totalPages: z.number(),
});

export const paginatedUsersSchema = z.object({
  items: z.array(userSchema),
  meta: paginationMetaSchema,
});
export type PaginatedUsers = z.infer<typeof paginatedUsersSchema>;

// Backend membatasi hasil sesuai pemanggil: Superadmin semua user, Akuntan/Kepala Dapur cuma user di dapurnya.
export interface UserListParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: z.infer<typeof roleSchema>;
  status?: UserStatus;
}
