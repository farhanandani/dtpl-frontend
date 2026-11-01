import { useState } from "react";
import { useKreditList } from "../../react-query/useKredit";
import { useKitchens } from "../../react-query/useKitchen";
import { useRole } from "../../hooks/useRole";
import type { KreditType } from "../../service/kredit/model";

export function useForm() {
  const { isAdmin } = useRole();
  const [page, setPage] = useState(1);
  const [type, setType] = useState<KreditType | undefined>(undefined);
  const [kitchenId, setKitchenId] = useState<string | undefined>(undefined);
  // kitchenId hanya berpengaruh untuk Superadmin; dapur selalu melihat kreditnya sendiri.
  const kreditQuery = useKreditList({ page, limit: 10, type, kitchenId: isAdmin ? kitchenId : undefined });
  // Dropdown filter dapur hanya dipakai Superadmin.
  const kitchenQuery = useKitchens({ page: 1, limit: 100 }, { enabled: isAdmin });
  const kitchenOptions = (kitchenQuery.data?.items ?? []).map((kitchen) => ({ value: kitchen.id, label: kitchen.name }));

  const changeType = (value: KreditType | undefined) => {
    setType(value);
    setPage(1);
  };

  const changeKitchen = (value: string | undefined) => {
    setKitchenId(value);
    setPage(1);
  };

  return {
    page,
    setPage,
    type,
    changeType,
    kitchenId,
    changeKitchen,
    kitchenOptions,
    kreditQuery,
    // null = Superadmin tanpa filter dapur; saldo lintas dapur tidak punya arti.
    saldo: kreditQuery.data?.saldo ?? null,
  };
}
