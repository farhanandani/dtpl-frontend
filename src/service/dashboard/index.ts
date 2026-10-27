import { api } from "../../lib/request";
import type { ApiSuccess } from "../../lib/api-envelope";
import { dashboardSchema, type Dashboard, type DashboardParams } from "./model";

// Superadmin tidak punya akses (403), sama seperti pesanan.
export const dashboardService = {
  async get(params: DashboardParams = {}): Promise<Dashboard> {
    const response = await api.get<ApiSuccess<Dashboard>>("/dashboard", { params });
    return dashboardSchema.parse(response.data.data);
  },
};
