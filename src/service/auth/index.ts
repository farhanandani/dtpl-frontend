import { api } from "../../lib/request";
import type { ApiSuccess } from "../../lib/api-envelope";
import {
  activateAccountPayloadSchema,
  authTokensSchema,
  forgotPasswordPayloadSchema,
  loginPayloadSchema,
  messageResponseSchema,
  resetPasswordPayloadSchema,
  userProfileSchema,
  type ActivateAccountPayload,
  type AuthTokensResponse,
  type ForgotPasswordPayload,
  type LoginPayload,
  type MessageResponse,
  type ResetPasswordPayload,
  type UserProfile,
} from "./model";

export const authService = {
  async login(payload: LoginPayload): Promise<AuthTokensResponse> {
    const validPayload = loginPayloadSchema.parse(payload);
    const response = await api.post<ApiSuccess<AuthTokensResponse>>("/auth/login", validPayload);
    return authTokensSchema.parse(response.data.data);
  },

  async forgotPassword(payload: ForgotPasswordPayload): Promise<MessageResponse> {
    const validPayload = forgotPasswordPayloadSchema.parse(payload);
    const response = await api.post<ApiSuccess<MessageResponse>>("/auth/forgot-password", validPayload);
    return messageResponseSchema.parse(response.data.data);
  },

  async resetPassword(payload: ResetPasswordPayload): Promise<MessageResponse> {
    const validPayload = resetPasswordPayloadSchema.parse(payload);
    const response = await api.post<ApiSuccess<MessageResponse>>("/auth/reset-password", validPayload);
    return messageResponseSchema.parse(response.data.data);
  },

  async activate(payload: ActivateAccountPayload): Promise<MessageResponse> {
    const validPayload = activateAccountPayloadSchema.parse(payload);
    const response = await api.post<ApiSuccess<MessageResponse>>("/auth/activate", validPayload);
    return messageResponseSchema.parse(response.data.data);
  },

  async refresh(refreshToken: string): Promise<AuthTokensResponse> {
    const response = await api.post<ApiSuccess<AuthTokensResponse>>("/auth/refresh", {
      refreshToken,
    });
    return authTokensSchema.parse(response.data.data);
  },

  async logout(): Promise<void> {
    await api.post("/auth/logout");
  },

  async actionLogin(): Promise<UserProfile> {
    const response = await api.get<ApiSuccess<UserProfile>>("/auth/action-login");
    return userProfileSchema.parse(response.data.data);
  },
};
