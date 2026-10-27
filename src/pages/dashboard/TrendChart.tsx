import { Tooltip } from "antd";
import type { DashboardTrendPoint } from "../../service/dashboard/model";
import { formatNumber, formatRupiah } from "../../lib/format";

export type TrendMetric = "totalValue" | "orderCount";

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

// Grafik batang sederhana tanpa library tambahan. Satu batang per hari/bulan.
export function TrendChart({ points, metric }: { points: DashboardTrendPoint[]; metric: TrendMetric }) {
  const max = Math.max(...points.map((p) => p[metric]), 0);
  const labelEvery = Math.max(1, Math.ceil(points.length / MAX_X_LABELS));

  if (max === 0) {
    return (
      <div className="flex items-center justify-center text-sm text-gray-400" style={{ height: CHART_HEIGHT }}>
        Belum ada {metric === "totalValue" ? "pesanan selesai" : "pesanan"} pada periode ini
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-end gap-0.5 border-b border-gray-200" style={{ height: CHART_HEIGHT }}>
        {points.map((point) => {
          const value = point[metric];
          return (
            <Tooltip
              key={point.date}
              title={
                <div>
                  <div className="font-semibold">{formatBucket(point.date, true)}</div>
                  <div>Nilai selesai: {formatRupiah(point.totalValue)}</div>
                  <div>Pesanan: {formatNumber(point.orderCount)}</div>
                </div>
              }
            >
              <div className="flex h-full flex-1 cursor-default items-end hover:bg-gray-50">
                <div
                  className="w-full rounded-t bg-blue-500 hover:bg-blue-600"
                  // Nilai kecil tetap terlihat sebagai garis tipis.
                  style={{ height: value === 0 ? 0 : `max(${(value / max) * 100}%, 2px)` }}
                />
              </div>
            </Tooltip>
          );
        })}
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
