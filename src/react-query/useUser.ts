import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { userService } from "../service/user";
import type { CreateUserPayload, ToggleableUserStatus, UpdateUserPayload, UserListParams } from "../service/user/model";
import { useApiMutation, useApiQuery } from "./useHook";

const usersKey = (params: UserListParams) => ["users", params] as const;

// Dapur ikut di-refresh karena daftar kepala/akuntan per dapur ikut berubah kalau user berubah.
const invalidateUsersAndKitchens = (queryClient: QueryClient) =>
  Promise.all([queryClient.invalidateQueries({ queryKey: ["users"] }), queryClient.invalidateQueries({ queryKey: ["kitchens"] })]);

export function useUsers(params: UserListParams = {}) {
  return useApiQuery(usersKey(params), () => userService.getAll(params));
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useApiMutation((payload: CreateUserPayload) => userService.create(payload), {
    successMessage: "User berhasil ditambahkan. Link aktivasi dikirim ke email-nya",
    onSuccess: () => invalidateUsersAndKitchens(queryClient),
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useApiMutation(({ id, payload }: { id: string; payload: UpdateUserPayload }) => userService.update(id, payload), {
    successMessage: "User berhasil diperbarui",
    onSuccess: () => invalidateUsersAndKitchens(queryClient),
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useApiMutation((id: string) => userService.remove(id), {
    successMessage: "User berhasil dihapus",
    onSuccess: () => invalidateUsersAndKitchens(queryClient),
  });
}

export function useUpdateUserStatus() {
  const queryClient = useQueryClient();
  return useApiMutation(({ id, status }: { id: string; status: ToggleableUserStatus }) => userService.updateStatus(id, status), {
    onSuccess: () => invalidateUsersAndKitchens(queryClient),
  });
}

export function useResendActivation() {
  return useApiMutation((id: string) => userService.resendActivation(id), {
    successMessage: "Link aktivasi dikirim ulang",
  });
}
