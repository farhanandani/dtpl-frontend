import { useNavigate } from "react-router-dom";
import { authService } from "../service/auth";
import type { LoginPayload } from "../service/auth/model";
import { userService } from "../service/user";
import type { CreateUserPayload } from "../service/user/model";
import { useAuthStore } from "../store/useAuthStore";
import { useApiMutation } from "./useHook";

export function useLogin() {
  const navigate = useNavigate();

  return useApiMutation(
    async (payload: LoginPayload) => {
      const tokens = await authService.login(payload);
      useAuthStore.getState().setTokens(tokens);
      const user = await authService.actionLogin();
      useAuthStore.getState().setSession(tokens, user);
      return user;
    },
    {
      successMessage: "Berhasil login",
      onSuccess: () => navigate("/dashboard"),
    },
  );
}

export function useSignup() {
  const navigate = useNavigate();

  return useApiMutation((payload: CreateUserPayload) => userService.create(payload), {
    successMessage: "Berhasil daftar, silakan login",
    onSuccess: () => navigate("/login"),
  });
}

export function useLogout() {
  const navigate = useNavigate();

  return useApiMutation(() => authService.logout(), {
    silent: true,
    onSuccess: () => {
      useAuthStore.getState().clearSession();
      navigate("/login");
    },
  });
}
