import { useState } from "react";
import { Form } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { useSetoranList, useTandaiTransferSetoran } from "../../react-query/useSetoran";
import { useTengkulakList } from "../../react-query/useTengkulak";
import type { Setoran, SetoranStatus } from "../../service/setoran/model";

export type SetoranRange = [Dayjs | null, Dayjs | null] | null;

// Tanggal dihitung di WIB, sama dengan backend.
export const todayInJakarta = () => dayjs(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date()));

export interface TandaiTransferFormValues {
  note?: string;
}

const toParam = (date: Dayjs | null | undefined) => (date ? date.format("YYYY-MM-DD") : undefined);

export function useForm() {
  const [page, setPage] = useState(1);
  // Bawaan: yang masih menunggu, karena ini daftar kerja Superadmin.
  const [status, setStatus] = useState<SetoranStatus | undefined>("menunggu");
  const [tengkulakId, setTengkulakId] = useState<string | undefined>(undefined);
  const [range, setRange] = useState<SetoranRange>(null);

  const setoranQuery = useSetoranList({
    page,
    limit: 10,
    status,
    tengkulakId,
    startDate: toParam(range?.[0]),
    endDate: toParam(range?.[1]),
  });
  const tengkulakQuery = useTengkulakList({ page: 1, limit: 100 });
  const tengkulakOptions = (tengkulakQuery.data?.items ?? []).map((tengkulak) => ({ value: tengkulak.id, label: tengkulak.name }));

  const tandaiTransfer = useTandaiTransferSetoran();
  const [markingSetoran, setMarkingSetoran] = useState<Setoran | null>(null);
  const [form] = Form.useForm<TandaiTransferFormValues>();

  const changeStatus = (value: SetoranStatus | undefined) => {
    setStatus(value);
    setPage(1);
  };

  const changeTengkulak = (value: string | undefined) => {
    setTengkulakId(value);
    setPage(1);
  };

  const changeRange = (value: SetoranRange) => {
    setRange(value);
    setPage(1);
  };

  const openMarkModal = (setoran: Setoran) => {
    form.resetFields();
    setMarkingSetoran(setoran);
  };

  const handleMarkSubmit = async ({ note }: TandaiTransferFormValues) => {
    if (!markingSetoran) return;
    await tandaiTransfer.mutateAsync({ setoranId: markingSetoran.id, note: note?.trim() || undefined });
    setMarkingSetoran(null);
  };

  return {
    page,
    setPage,
    status,
    changeStatus,
    tengkulakId,
    changeTengkulak,
    tengkulakOptions,
    range,
    changeRange,
    setoranQuery,
    markingSetoran,
    openMarkModal,
    closeMarkModal: () => setMarkingSetoran(null),
    form,
    handleMarkSubmit,
    isMarking: tandaiTransfer.isPending,
  };
}
