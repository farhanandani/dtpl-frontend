import { keepPreviousData } from "@tanstack/react-query";
import { dashboardService } from "../service/dashboard";
import type { DashboardParams } from "../service/dashboard/model";
import { useApiQuery } from "./useHook";

// Data lama tetap tampil saat ganti periode supaya halaman tidak berkedip kosong.
export function useDashboard(params: DashboardParams) {
  return useApiQuery(["dashboard", params], () => dashboardService.get(params), { placeholderData: keepPreviousData });
}
