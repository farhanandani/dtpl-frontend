import { api } from "../../lib/request";
import type { ApiSuccess } from "../../lib/api-envelope";
import { kreditListSchema, type KreditList, type KreditListParams } from "./model";

// Saldo kredit dapur: kelebihan bayar dari alur prabayar yang dikembalikan sebagai
// potongan tagihan berikutnya, bukan sebagai refund. Hanya baca — saldonya seluruhnya
// digerakkan backend (penerimaan kurang, koreksi sengketa, dan potongan tagihan).
export const kreditService = {
  async getAll(params: KreditListParams = {}): Promise<KreditList> {
    const response = await api.get<ApiSuccess<KreditList>>("/payments/kredit", { params });
    return kreditListSchema.parse(response.data.data);
  },
};
