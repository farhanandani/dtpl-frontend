import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);

export const formatRupiah =(value: number) => `Rp ${value.toLocaleString("id-ID")}`;

export const formatNumber = (value: number) => value.toLocaleString("id-ID");

// Tanggal dari backend berformat YYYY-MM-DD (atau ISO datetime).
export const formatDate = (value?: string | null) =>
  value ? new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-";

// Hari ini di zona waktu perangkat, format YYYY-MM-DD (untuk <input type="date">).
export const todayISO = () => dayjs().format("YYYY-MM-DD");

// Sisa waktu sampai batas penawaran (berlaku sampai akhir hari), mis. "3 hari lagi" atau "hari ini".
export const formatDaysLeft = (date: string) => {
  const days = dayjs(date.slice(0, 10)).diff(dayjs().startOf("day"), "day");
  if (days < 0) return "sudah lewat";
  if (days === 0) return "hari ini";
  return `${days} hari lagi`;
};

// Konversi satuan turunan ke gram, mis. "1 ikat = 250 g".
export const formatConversion = (gramPerUnit: number | null | undefined, satuanSymbol: string) =>
  gramPerUnit ? `1 ${satuanSymbol} = ${formatNumber(gramPerUnit)} g` : "";

// Perkiraan berat total produk satuan turunan, mis. 30 ikat x 250 g -> "± 7,5 kg". Kosong untuk satuan baku.
export const formatEstimatedWeight = (quantity: number, gramPerUnit: number | null | undefined) => {
  if (!gramPerUnit || !quantity) return "";
  const grams = quantity * gramPerUnit;
  return grams >= 1000 ? `± ${formatNumber(Math.round(grams / 10) / 100)} kg` : `± ${formatNumber(grams)} g`;
};

export const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

// Waktu relatif untuk notifikasi, mis. "5 menit yang lalu"; lewat seminggu tampil tanggal dan jam.
export const formatRelativeTime = (value: string) => {
  const time = dayjs(value);
  return dayjs().diff(time, "day") >= 7 ? time.format("D MMM YYYY, HH:mm") : time.fromNow();
};
