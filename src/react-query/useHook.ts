import { useMutation, useQuery } from "@tanstack/react-query";
import type { QueryKey, UseMutationOptions, UseQueryOptions } from "@tanstack/react-query";
import { getErrorMessage } from "./handle-error";
import { useMessage } from "../hooks/useMessage";

export function useApiQuery<TData>(
  queryKey: QueryKey,
  queryFn: () => Promise<TData>,
  options?: Omit<UseQueryOptions<TData>, "queryKey" | "queryFn">,
) {
  return useQuery({
    queryKey,
    queryFn,
    retry: 1,
    staleTime: 30_000,
    ...options,
  });
}

interface ApiMutationOptions<TData, TVariables> extends Omit<UseMutationOptions<TData, unknown, TVariables>, "mutationFn"> {
  successMessage?: string;
  silent?: boolean;
}

export function useApiMutation<TData, TVariables = void>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: ApiMutationOptions<TData, TVariables>,
) {
  const message = useMessage();
  const { successMessage, silent, onError, onSuccess, ...rest } = options ?? {};

  return useMutation<TData, unknown, TVariables>({
    mutationFn,
    // Pakai rest args (bukan sebut nama parameter satu-satu) supaya otomatis cocok
    // dengan jumlah parameter onSuccess/onError versi @tanstack/react-query yang terpasang.
    onSuccess: (...args) => {
      if (successMessage) message.success(successMessage);
      return onSuccess?.(...args);
    },
    onError: (...args) => {
      if (!silent) message.error(getErrorMessage(args[0]));
      return onError?.(...args);
    },
    ...rest,
  });
}
