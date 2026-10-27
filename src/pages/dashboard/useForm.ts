import { useState } from "react";
import { useDashboard } from "../../react-query/useDashboard";

export type PeriodPreset = "7d" | "30d" | "90d" | "12m";

export const PERIOD_OPTIONS: { value: PeriodPreset; label: string }[] = [
  { value: "7d", label: "7 hari" },
  { value: "30d", label: "30 hari" },
  { value: "90d", label: "90 hari" },
  { value: "12m", label: "12 bulan" },
];

const PERIOD_DAYS: Record<PeriodPreset, number> = { "7d": 7, "30d": 30, "90d": 90, "12m": 365 };

// Tanggal dihitung di WIB, sama dengan backend.
const todayInJakarta = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());

const addDays = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

export function useForm() {
  const [period, setPeriod] = useState<PeriodPreset>("30d");
  const endDate = todayInJakarta();
  const startDate = addDays(endDate, -(PERIOD_DAYS[period] - 1));
  const dashboardQuery = useDashboard({ startDate, endDate });

  return { period, setPeriod, dashboardQuery };
}
