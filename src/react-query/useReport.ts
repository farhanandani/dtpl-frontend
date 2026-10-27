import { keepPreviousData } from "@tanstack/react-query";
import { reportService } from "../service/report";
import type { ReportParams } from "../service/report/model";
import { useApiQuery } from "./useHook";

// Data lama tetap tampil saat ganti periode supaya tabel tidak berkedip kosong.
export function useReport(params: ReportParams) {
  return useApiQuery(["report", params], () => reportService.get(params), { placeholderData: keepPreviousData });
}
