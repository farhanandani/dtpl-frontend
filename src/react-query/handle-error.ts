import { isAxiosError } from "axios";
import type { ApiErrorBody, ApiErrorDetail } from "../lib/api-envelope";

function flattenMessage(message: ApiErrorBody["message"] | ApiErrorDetail["message"]): string {
  if (typeof message === "string") return message;
  if (Array.isArray(message)) return message.join(", ");
  return flattenMessage(message.message);
}

export function getErrorMessage(error: unknown): string {
  if (isAxiosError<ApiErrorBody>(error)) {
    if (!error.response) {
      return "Tidak bisa terhubung ke server, periksa koneksi Anda";
    }
    // Rate limit (mis. login/forgot-password 5x/menit per IP) — jangan tampilkan pesan mentah dari ThrottlerException.
    if (error.response.status === 429) {
      return "Terlalu banyak percobaan, coba lagi dalam beberapa saat.";
    }
    if (error.response.data?.message) {
      return flattenMessage(error.response.data.message);
    }
  }
  if (error instanceof Error) return error.message;
  return "Terjadi kesalahan yang tidak diketahui";
}

export type AuthErrorReason = "expired" | "kicked-out";

/**
 * Backend membedakan lewat teks pesan:
 * - mengandung "kedaluwarsa" -> JWT refresh token memang expired (7 hari lewat / rusak)
 * - 401 tanpa kata itu -> hash refresh token di DB sudah diganti token yang lebih baru
 *   (paling sering karena login di device lain / single-login enforcement)
 */
export function classifyAuthError(error: unknown): AuthErrorReason {
  if (isAxiosError<ApiErrorBody>(error) && error.response?.status === 401) {
    const message = getErrorMessage(error);
    if (!message.includes("kedaluwarsa")) {
      return "kicked-out";
    }
  }
  return "expired";
}
