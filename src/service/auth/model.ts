import { z } from "zod";

export const loginPayloadSchema = z.object({
  email: z.email(),
  password: z.string().min(6),
});
export type LoginPayload = z.infer<typeof loginPayloadSchema>;

export const authTokensSchema = z.object({
  accessToken: z.string(),
  refreshToken: z.string(),
  id: z.string(),
});
export type AuthTokensResponse = z.infer<typeof authTokensSchema>;

export const forgotPasswordPayloadSchema = z.object({
  email: z.email(),
});
export type ForgotPasswordPayload = z.infer<typeof forgotPasswordPayloadSchema>;

export const resetPasswordPayloadSchema = z.object({
  token: z.string().min(1),
  newPassword: z.string().min(8),
});
export type ResetPasswordPayload = z.infer<typeof resetPasswordPayloadSchema>;

export const messageResponseSchema = z.object({
  message: z.string(),
});
export type MessageResponse = z.infer<typeof messageResponseSchema>;

// Nama role sesuai enum UserRole di backend.
export const roleSchema = z.enum(["admin", "tengkulak", "akuntan_dapur", "kepala_dapur"]);

// Backend simpan role sebagai relasi many-to-many, jadi satu user bisa punya lebih dari satu role.
export const roleEntitySchema = z.object({
  id: z.string(),
  name: roleSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type RoleEntity = z.infer<typeof roleEntitySchema>;

export const userProfileSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string(),
  roles: z.array(roleEntitySchema),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type UserProfile = z.infer<typeof userProfileSchema>;
