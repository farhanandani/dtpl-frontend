import { kreditService } from "../service/kredit";
import type { KreditListParams } from "../service/kredit/model";
import { useApiQuery } from "./useHook";

const kreditKey = (params: KreditListParams) => ["kredit", params] as const;

export function useKreditList(params: KreditListParams = {}, options?: { enabled?: boolean }) {
  return useApiQuery(kreditKey(params), () => kreditService.getAll(params), options);
}
