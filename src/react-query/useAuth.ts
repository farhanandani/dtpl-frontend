import { useNavigate } from "react-router-dom";
import { authService } from "../service/auth";
import type { ActivateAccountPayload, ForgotPasswordPayload, LoginPayload, ResetPasswordPayload } from "../service/auth/model";
import { userService } from "../service/user";
import type { CreateUserPayload } from "../service/user/model";
import { useAuthStore } from "../store/useAuthStore";
import { homePathFor } from "../lib/labels";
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
      onSuccess: (user) => navigate(homePathFor(user.roles.map((role) => role.name))),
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

export function useForgotPassword() {
  return useApiMutation((payload: ForgotPasswordPayload) => authService.forgotPassword(payload), {
    successMessage: "Kalau email terdaftar, link reset password sudah dikirim",
  });
}

export function useResetPassword() {
  const navigate = useNavigate();

  return useApiMutation((payload: ResetPasswordPayload) => authService.resetPassword(payload), {
    successMessage: "Password berhasil direset, silakan login",
    onSuccess: () => navigate("/login"),
  });
}

export function useActivateAccount() {
  const navigate = useNavigate();

  return useApiMutation((payload: ActivateAccountPayload) => authService.activate(payload), {
    successMessage: "Akun berhasil diaktifkan, silakan login",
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
