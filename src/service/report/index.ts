import { api } from "../../lib/request";
import type { ApiSuccess } from "../../lib/api-envelope";
import { reportSchema, type Report, type ReportParams } from "./model";

// Superadmin tidak punya akses (403), sama seperti pesanan.
export const reportService = {
  async get(params: ReportParams = {}): Promise<Report> {
    const response = await api.get<ApiSuccess<Report>>("/reports", { params });
    return reportSchema.parse(response.data.data);
  },
};
