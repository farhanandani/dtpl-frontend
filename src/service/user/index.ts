import { api } from "../../lib/request";
import type { ApiSuccess } from "../../lib/api-envelope";
import {
  createUserPayloadSchema,
  paginatedUsersSchema,
  updateUserPayloadSchema,
  userSchema,
  type CreateUserPayload,
  type PaginatedUsers,
  type ToggleableUserStatus,
  type UpdateUserPayload,
  type User,
  type UserListParams,
} from "./model";

export const userService = {
  async getAll(params: UserListParams = {}): Promise<PaginatedUsers> {
    const response = await api.get<ApiSuccess<PaginatedUsers>>("/users", { params });
    return paginatedUsersSchema.parse(response.data.data);
  },

  async create(payload: CreateUserPayload): Promise<User> {
    const validPayload = createUserPayloadSchema.parse(payload);
    const response = await api.post<ApiSuccess<User>>("/users", validPayload);
    return userSchema.parse(response.data.data);
  },

  async update(id: string, payload: UpdateUserPayload): Promise<User> {
    const validPayload = updateUserPayloadSchema.parse(payload);
    const response = await api.patch<ApiSuccess<User>>(`/users/${id}`, validPayload);
    return userSchema.parse(response.data.data);
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/users/${id}`);
  },

  // Hanya Superadmin. Akun nonaktif tidak bisa login dan sesinya langsung diputus.
  async updateStatus(id: string, status: ToggleableUserStatus): Promise<User> {
    const response = await api.patch<ApiSuccess<User>>(`/users/${id}/status`, { status });
    return userSchema.parse(response.data.data);
  },

  async resendActivation(id: string): Promise<void> {
    await api.post(`/users/${id}/resend-activation`);
  },
};
