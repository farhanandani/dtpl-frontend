import { useState } from "react";
import dayjs, { type Dayjs } from "dayjs";
import { usePendapatan } from "../../react-query/useBiayaLayanan";
import { useKitchens } from "../../react-query/useKitchen";

export type PendapatanRange = [Dayjs | null, Dayjs | null] | null;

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
  // Bawaan: 30 hari terakhir, sama dengan bawaan backend.
  const [range, setRange] = useState<PendapatanRange>(() => {
    const now = todayInJakarta();
    return [now.subtract(29, "day"), now];
  });
  const [kitchenId, setKitchenId] = useState<string | undefined>(undefined);

  const pendapatanQuery = usePendapatan({
    startDate: toParam(range?.[0]),
    endDate: toParam(range?.[1]),
    kitchenId,
  });
  const kitchenQuery = useKitchens({ page: 1, limit: 100 });
  const kitchenOptions = (kitchenQuery.data?.items ?? []).map((kitchen) => ({ value: kitchen.id, label: kitchen.name }));

  return { range, setRange, kitchenId, setKitchenId, kitchenOptions, pendapatanQuery };
}
