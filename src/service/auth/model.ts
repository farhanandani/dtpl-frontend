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

export const roleSchema = z.enum(["admin", "user"]);

export const userProfileSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string(),
  role: roleSchema,
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type UserProfile = z.infer<typeof userProfileSchema>;
