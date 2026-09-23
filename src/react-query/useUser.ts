import { useQueryClient } from "@tanstack/react-query";
import { userService } from "../service/user";
import type { CreateUserPayload, UpdateUserPayload, UserListParams } from "../service/user/model";
import { useApiMutation, useApiQuery } from "./useHook";

const usersKey = (params: UserListParams) => ["users", params] as const;

export function useUsers(params: UserListParams = {}) {
  return useApiQuery(usersKey(params), () => userService.getAll(params));
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useApiMutation((payload: CreateUserPayload) => userService.create(payload), {
    successMessage: "User berhasil ditambahkan",
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useApiMutation(({ id, payload }: { id: string; payload: UpdateUserPayload }) => userService.update(id, payload), {
    successMessage: "User berhasil diperbarui",
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useApiMutation((id: string) => userService.remove(id), {
    successMessage: "User berhasil dihapus",
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
  });
}
