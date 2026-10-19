import { z } from "zod";
import { roleEntitySchema, roleSchema } from "../auth/model";

export const userSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string(),
  // User bisa punya lebih dari satu role (many-to-many di backend).
  roles: z.array(roleEntitySchema),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type User = z.infer<typeof userSchema>;

export const createUserPayloadSchema = z.object({
  name: z.string().min(1),
  email: z.email(),
  password: z.string().min(6),
});
export type CreateUserPayload = z.infer<typeof createUserPayloadSchema>;

export const updateUserPayloadSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.email().optional(),
  password: z.string().min(6).optional(),
  roles: z.array(roleSchema).optional(),
});
export type UpdateUserPayload = z.infer<typeof updateUserPayloadSchema>;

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

export interface UserListParams {
  page?: number;
  limit?: number;
}
