import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Alert, Empty, Progress, Result, Segmented, Spin, Tag } from "antd";
import type { TableColumnsType } from "antd";
import { ArrowDownOutlined, ArrowUpOutlined } from "@ant-design/icons";
import { PERIOD_OPTIONS, useForm } from "./useForm";
import { TrendChart, type TrendMetric } from "./TrendChart";
import type { DashboardTopPartner, DashboardTopProduct } from "../../service/dashboard/model";
import type { OrderStatus } from "../../service/order/model";
import { PageHeader } from "../../components/PageHeader";
import { ORDER_STATUS_COLOR, ORDER_STATUS_LABEL } from "../../lib/labels";
import { formatDate, formatNumber, formatRupiah } from "../../lib/format";
import { getErrorMessage } from "../../react-query/handle-error";
import { useIsMobile } from "../../hooks/useIsMobile";
import { ResponsiveTable } from "../../components/ResponsiveTable";

const STATUS_ORDER: OrderStatus[] = ["menunggu", "diproses", "dikirim", "selesai", "ditolak"];

// Warna batang status, senada dengan warna Tag status pesanan.
const STATUS_BAR_COLOR: Record<OrderStatus, string> = {
  menunggu: "#fa8c16",
  diproses: "#2E7D8C",
  dikirim: "#722ed1",
  selesai: "#16a34a",
  ditolak: "#dc2626",
};

// Perubahan dibanding periode sebelumnya; "-" kalau periode sebelumnya kosong.
const ChangeBadge = ({ pct }: { pct: number | null }) => {
  if (pct === null) return <span className="text-xs text-gray-400">Tidak ada data periode sebelumnya</span>;
  const up = pct >= 0;
  return (
    <span className={`text-xs font-medium ${up ? "text-green-600" : "text-red-600"}`}>
      {up ? <ArrowUpOutlined /> : <ArrowDownOutlined />} {formatNumber(Math.abs(pct))}% dari periode sebelumnya
    </span>
  );
};

const StatCard = ({ label, value, footer, guide }: { label: string; value: string; footer?: ReactNode; guide?: string }) => (
  <div className="rounded-xl border border-gray-200 px-4 py-3" data-guide={guide}>
    <div className="text-xs text-gray-500">{label}</div>
    <div className="mt-0.5 text-xl font-bold">{value}</div>
    {footer && <div className="mt-1">{footer}</div>}
  </div>
);

const Panel = ({ title, extra, children, guide }: { title: string; extra?: ReactNode; children: ReactNode; guide?: string }) => (
  <div className="rounded-xl border border-gray-200 p-4" data-guide={guide}>
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-base font-semibold">{title}</h2>
      {extra}
    </div>
    {children}
  </div>
);

// Dapur (Akuntan/Kepala): Dashboard Pembelian. Tengkulak: Dashboard Penjualan.
export function DashboardPage() {
  const { period, setPeriod, dashboardQuery } = useForm();
  const [metric, setMetric] = useState<TrendMetric>("totalValue");
  const isMobile = useIsMobile();
  const data = dashboardQuery.data;
  const isPenjualan = data?.perspective === "penjualan";
  const noun = isPenjualan ? "Penjualan" : "Pembelian";

  const guide = [
    { target: "dashboard-period", title: "Pilih periode", description: "Semua angka dihitung dari pesanan yang dibuat dalam periode ini (tanggal WIB)." },
    {
      target: "dashboard-total",
      title: `Total ${noun.toLowerCase()}`,
      description: "Nilai pesanan yang sudah selesai. Persentase di bawahnya membandingkan dengan periode sebelumnya yang sama panjang.",
    },
    { target: "dashboard-trend", title: "Tren", description: "Arahkan kursor ke batang untuk melihat nilai dan jumlah pesanan per hari (per bulan untuk 12 bulan)." },
    {
      target: "dashboard-top",
      title: "Produk dan mitra teratas",
      description: isPenjualan ? "Produk terlaris dan dapur dengan pembelian terbesar." : "Produk paling banyak dibeli dan tengkulak pemasok terbesar.",
    },
  ];

  const productColumns: TableColumnsType<DashboardTopProduct> = [
    { title: "Produk", dataIndex: "productName", render: (name: string) => <b>{name}</b> },
    { title: "Jumlah", align: "right", render: (_, p) => `${formatNumber(p.quantity)} ${p.satuanSymbol}` },
    { title: "Pesanan", dataIndex: "orderCount", align: "right", render: formatNumber },
    { title: "Nilai", dataIndex: "totalValue", align: "right", render: formatRupiah },
  ];

  const partnerColumns: TableColumnsType<DashboardTopPartner> = [
    { title: isPenjualan ? "Dapur" : "Tengkulak", dataIndex: "name", render: (name: string) => <b>{name}</b> },
    { title: "Pesanan", dataIndex: "orderCount", align: "right", render: formatNumber },
    { title: "Nilai", dataIndex: "totalValue", align: "right", render: formatRupiah },
  ];

  const periodPicker = (
    <div data-guide="dashboard-period">
      <Segmented options={PERIOD_OPTIONS} value={period} onChange={setPeriod} block={isMobile} />
    </div>
  );

  const pageHeader = (
    <PageHeader
      title={data ? `Dashboard ${noun}` : "Dashboard"}
      subtitle={
        data
          ? `${formatDate(data.period.startDate)} – ${formatDate(data.period.endDate)} · ${
              isPenjualan ? "Penjualan produk Anda ke dapur." : "Pembelian dapur Anda dari tengkulak."
            }`
          : undefined
      }
      guide={data ? guide : undefined}
      actions={isMobile ? undefined : periodPicker}
    />
  );

  // Di layar kecil pilihan periode dipindah ke baris sendiri supaya tidak terpotong.
  const header = (
    <>
      {pageHeader}
      {isMobile && <div className="mb-4">{periodPicker}</div>}
    </>
  );

  if (dashboardQuery.isError && !data) {
    return (
      <div>
        {header}
        <Result status="warning" title="Dashboard tidak dapat dimuat" subTitle={getErrorMessage(dashboardQuery.error)} />
      </div>
    );
  }

  if (!data) {
    return (
      <div>
        {header}
        <div className="flex justify-center py-16">
          <Spin />
        </div>
      </div>
    );
  }

  const { summary, statusCounts, stockAlerts } = data;
  const maxStatus = Math.max(...STATUS_ORDER.map((s) => statusCounts[s] ?? 0), 1);

  return (
    <div>
      {header}

      {stockAlerts && (stockAlerts.lowStockCount > 0 || stockAlerts.outOfStockCount > 0) && (
        <Alert
          className="mb-4"
          type="warning"
          showIcon
          title={`${formatNumber(stockAlerts.lowStockCount)} produk di bawah batas stok minimum, ${formatNumber(stockAlerts.outOfStockCount)} produk stok habis.`}
          action={<Link to="/stok">Lihat stok</Link>}
        />
      )}

      <Spin spinning={dashboardQuery.isFetching}>
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            guide="dashboard-total"
            label={`Total ${noun.toLowerCase()} (pesanan selesai)`}
            value={formatRupiah(summary.totalValue)}
            footer={<ChangeBadge pct={summary.totalValueChangePct} />}
          />
          <StatCard
            label="Jumlah pesanan"
            value={formatNumber(summary.orderCount)}
            footer={<ChangeBadge pct={summary.orderCountChangePct} />}
          />
          <StatCard
            label="Rata-rata nilai pesanan selesai"
            value={formatRupiah(summary.averageOrderValue)}
            footer={<span className="text-xs text-gray-500">{formatNumber(summary.completedCount)} pesanan selesai</span>}
          />
          <StatCard
            label="Pesanan berjalan"
            value={formatNumber(summary.activeCount)}
            footer={<span className="text-xs text-gray-500">Senilai {formatRupiah(summary.activeValue)}</span>}
          />
        </div>

        <div className="mb-4 grid grid-cols-1 gap-3 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Panel
              guide="dashboard-trend"
              title={`Tren ${data.period.granularity === "month" ? "bulanan" : "harian"}`}
              extra={
                <Segmented
                  size="small"
                  value={metric}
                  onChange={setMetric}
                  options={[
                    { value: "totalValue", label: "Nilai selesai" },
                    { value: "orderCount", label: "Jumlah pesanan" },
                  ]}
                />
              }
            >
              <TrendChart points={data.trend} metric={metric} />
            </Panel>
          </div>
          <Panel title="Status pesanan">
            <div className="flex flex-col gap-2">
              {STATUS_ORDER.map((status) => (
                <div key={status}>
                  <div className="flex items-center justify-between text-sm">
                    <Tag color={ORDER_STATUS_COLOR[status]}>{ORDER_STATUS_LABEL[status]}</Tag>
                    <b>{formatNumber(statusCounts[status] ?? 0)}</b>
                  </div>
                  <Progress
                    percent={((statusCounts[status] ?? 0) / maxStatus) * 100}
                    showInfo={false}
                    size="small"
                    strokeColor={STATUS_BAR_COLOR[status]}
                  />
                </div>
              ))}
              <div className="mt-1 text-xs text-gray-500">
                Tingkat penyelesaian:{" "}
                <b>{summary.completionRatePct === null ? "-" : `${formatNumber(summary.completionRatePct)}%`}</b> (selesai dari pesanan
                selesai + ditolak)
              </div>
            </div>
          </Panel>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2" data-guide="dashboard-top">
          <Panel title={isPenjualan ? "Produk terlaris" : "Produk paling banyak dibeli"}>
            <ResponsiveTable
              rowKey="productId"
              size="small"
              pagination={false}
              columns={productColumns}
              dataSource={data.topProducts}
              scroll={{ x: true }}
              locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Belum ada pesanan selesai" /> }}
            />
          </Panel>
          <Panel title={isPenjualan ? "Dapur pembeli teratas" : "Tengkulak pemasok teratas"}>
            <ResponsiveTable
              rowKey="id"
              size="small"
              pagination={false}
              columns={partnerColumns}
              dataSource={data.topPartners}
              scroll={{ x: true }}
              locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Belum ada pesanan selesai" /> }}
            />
          </Panel>
        </div>

        <div className="mt-3 text-xs text-gray-400">
          Persentase dibandingkan dengan periode {formatDate(data.period.previousStartDate)} – {formatDate(data.period.previousEndDate)}.
        </div>
      </Spin>
    </div>
  );
}
