export const formatRupiah = (value: number) => `Rp ${value.toLocaleString("id-ID")}`;

export const formatNumber = (value: number) => value.toLocaleString("id-ID");

// Tanggal dari backend berformat YYYY-MM-DD (atau ISO datetime).
export const formatDate = (value?: string | null) =>
  value ? new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-";

// Konversi satuan turunan ke gram, mis. "1 ikat = 250 g".
export const formatConversion = (gramPerUnit: number | null | undefined, satuanSymbol: string) =>
  gramPerUnit ? `1 ${satuanSymbol} = ${formatNumber(gramPerUnit)} g` : "";
