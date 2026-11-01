import { Tooltip } from "antd";
import type { PendapatanPerPeriode } from "../../service/biaya-layanan/model";
import { formatNumber, formatRupiah } from "../../lib/format";

const CHART_HEIGHT = 180;
// Label sumbu X dijarangkan supaya tidak bertumpuk.
const MAX_X_LABELS = 8;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

// date: YYYY-MM-DD (per hari) atau YYYY-MM (per bulan).
const formatBucket = (date: string, long = false) => {
  const [year, month, day] = date.split("-");
  const monthName = MONTHS[Number(month) - 1];
  if (!day) return long ? `${monthName} ${year}` : `${monthName} ${year.slice(2)}`;
  return long ? `${Number(day)} ${monthName} ${year}` : `${Number(day)} ${monthName}`;
};

// Grafik batang sederhana tanpa library tambahan, mengikuti pola TrendChart di Dashboard.
// Satu batang per hari/bulan, nilainya biaya layanan yang ditagihkan.
export function FeeTrendChart({ points }: { points: PendapatanPerPeriode[] }) {
  const max = Math.max(...points.map((point) => point.biayaLayanan), 0);
  const labelEvery = Math.max(1, Math.ceil(points.length / MAX_X_LABELS));

  if (max === 0) {
    return (
      <div className="flex items-center justify-center text-sm text-gray-400" style={{ height: CHART_HEIGHT }}>
        Belum ada pesanan yang ditagihkan pada periode ini
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-end gap-0.5 border-b border-gray-200" style={{ height: CHART_HEIGHT }}>
        {points.map((point) => (
          <Tooltip
            key={point.date}
            title={
              <div>
                <div className="font-semibold">{formatBucket(point.date, true)}</div>
                <div>Biaya layanan: {formatRupiah(point.biayaLayanan)}</div>
                <div>Nilai barang: {formatRupiah(point.nilaiBarang)}</div>
                <div>Pesanan ditagihkan: {formatNumber(point.orderCount)}</div>
              </div>
            }
          >
            <div className="flex h-full flex-1 cursor-default items-end hover:bg-gray-50">
              <div
                className="w-full rounded-t bg-daun hover:bg-ladang"
                // Nilai kecil tetap terlihat sebagai garis tipis.
                style={{ height: point.biayaLayanan === 0 ? 0 : `max(${(point.biayaLayanan / max) * 100}%, 2px)` }}
              />
            </div>
          </Tooltip>
        ))}
      </div>
      <div className="mt-1 flex gap-0.5 text-[11px] text-gray-500">
        {points.map((point, index) => (
          <div key={point.date} className="flex-1 overflow-visible whitespace-nowrap text-center">
            {index % labelEvery === 0 ? formatBucket(point.date) : ""}
          </div>
        ))}
      </div>
    </div>
  );
}
