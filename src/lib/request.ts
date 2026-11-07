import axios from "axios";
import type { AxiosError, InternalAxiosRequestConfig } from "axios";
import { env } from "./env";
import type { ApiSuccess } from "./api-envelope";
import { useAuthStore } from "../store/useAuthStore";
import { classifyAuthError } from "../react-query/handle-error";

interface RefreshResponseData {
  accessToken: string;
  refreshToken: string;
  id: string;
}

interface RetryableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export const api = axios.create({ baseURL: env.apiBaseUrl });

api.interceptors.request.use((config) => {
  const accessToken = useAuthStore.getState().accessToken;
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

let refreshPromise: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  const refreshToken = useAuthStore.getState().refreshToken;
  if (!refreshToken) {
    throw new Error("Tidak ada refresh token tersimpan");
  }

  const response = await api.post<ApiSuccess<RefreshResponseData>>("/auth/refresh", {
    refreshToken,
  });
  const tokens = response.data.data;
  useAuthStore.getState().setTokens(tokens);
  return tokens.accessToken;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableConfig | undefined;

    // /catalog/public dipanggil landing page tanpa sesi: 401 di sana (mis. backend lama yang
    // belum punya rute itu) tidak boleh menghapus sesi dan melempar pengunjung ke /login.
    const ENDPOINTS_EXCLUDED_FROM_REFRESH = ["/auth/refresh", "/auth/login", "/catalog/public"];

    const shouldRefresh =
      error.response?.status === 401 &&
      originalRequest !== undefined &&
      !originalRequest._retry &&
      !ENDPOINTS_EXCLUDED_FROM_REFRESH.includes(originalRequest.url ?? "");

    if (!shouldRefresh || !originalRequest) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      refreshPromise ??= refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
      const newAccessToken = await refreshPromise;
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return api(originalRequest);
    } catch (refreshError) {
      const reason = classifyAuthError(refreshError);
      const message =
        reason === "kicked-out" ? "Akun Anda login di perangkat lain, silakan login kembali" : "Sesi Anda telah berakhir, silakan login kembali";
      useAuthStore.getState().clearSession(message);
      window.location.assign("/login");
      return Promise.reject(refreshError);
    }
  },
);
