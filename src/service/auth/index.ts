import { api } from "../../lib/request";
import type { ApiSuccess } from "../../lib/api-envelope";
import { authTokensSchema, loginPayloadSchema, userProfileSchema, type AuthTokensResponse, type LoginPayload, type UserProfile } from "./model";

export const authService = {
  async login(payload: LoginPayload): Promise<AuthTokensResponse> {
    const validPayload = loginPayloadSchema.parse(payload);
    const response = await api.post<ApiSuccess<AuthTokensResponse>>("/auth/login", validPayload);
    return authTokensSchema.parse(response.data.data);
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
