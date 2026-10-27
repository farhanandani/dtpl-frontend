import { useState } from "react";
import dayjs, { type Dayjs } from "dayjs";
import { useReport } from "../../react-query/useReport";

// [mulai, akhir]; null di salah satu ujung = tanpa batas.
export type ReportRange = [Dayjs | null, Dayjs | null] | null;

// Tanggal dihitung di WIB, sama dengan backend.
export const todayInJakarta = () => dayjs(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date()));

export const rangePresets = () => {
  const now = todayInJakarta();
  return [
    { label: "Bulan ini", value: [now.startOf("month"), now] as [Dayjs, Dayjs] },
    { label: "Bulan lalu", value: [now.subtract(1, "month").startOf("month"), now.subtract(1, "month").endOf("month")] as [Dayjs, Dayjs] },
    { label: "30 hari terakhir", value: [now.subtract(29, "day"), now] as [Dayjs, Dayjs] },
    { label: "3 bulan terakhir", value: [now.subtract(2, "month").startOf("month"), now] as [Dayjs, Dayjs] },
    { label: "Tahun ini", value: [now.startOf("year"), now] as [Dayjs, Dayjs] },
  ];
};

const toParam = (date: Dayjs | null | undefined) => (date ? date.format("YYYY-MM-DD") : undefined);

export function useForm() {
  // Bawaan: bulan berjalan.
  const [range, setRange] = useState<ReportRange>(() => {
    const now = todayInJakarta();
    return [now.startOf("month"), now];
  });
  const [search, setSearch] = useState("");
  const reportQuery = useReport({ startDate: toParam(range?.[0]), endDate: toParam(range?.[1]) });

  return { range, setRange, search, setSearch, reportQuery };
}
