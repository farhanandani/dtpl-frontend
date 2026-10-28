import type { ReactNode } from "react";
import { Button, DatePicker, Empty, Input, Progress, Result, Spin, Table, Tag } from "antd";
import type { TableColumnsType } from "antd";
import { DownloadOutlined, SearchOutlined } from "@ant-design/icons";
import { rangePresets, todayInJakarta, useForm } from "./useForm";
import type { Report, ReportProduct } from "../../service/report/model";
import type { OrderStatus } from "../../service/order/model";
import { PageHeader } from "../../components/PageHeader";
import { ORDER_STATUS_COLOR, ORDER_STATUS_LABEL } from "../../lib/labels";
import { formatDate, formatNumber, formatRupiah } from "../../lib/format";
import { getErrorMessage } from "../../react-query/handle-error";
import { useIsMobile } from "../../hooks/useIsMobile";
import { ResponsiveTable } from "../../components/ResponsiveTable";

const STATUS_ORDER: OrderStatus[] = ["menunggu", "diproses", "dikirim", "selesai", "ditolak"];

const StatCard = ({ label, value, footer, guide }: { label: string; value: string; footer?: ReactNode; guide?: string }) => (
  <div className="rounded-xl border border-gray-200 px-4 py-3" data-guide={guide}>
    <div className="text-xs text-gray-500">{label}</div>
    <div className="mt-0.5 text-xl font-bold">{value}</div>
    {footer && <div className="mt-1 text-xs text-gray-500">{footer}</div>}
  </div>
);

const periodLabel = (period: Report["period"]) => {
  if (!period.startDate && !period.endDate) return "Semua waktu";
  return `${period.startDate ? formatDate(period.startDate) : "Awal"} – ${period.endDate ? formatDate(period.endDate) : "Hari ini"}`;
};

// Rincian per produk sebagai CSV (pemisah titik koma supaya langsung terbuka rapi di Excel berbahasa Indonesia).
function downloadCsv(report: Report) {
  const isPenjualan = report.type === "penjualan";
  const header = ["Produk", ...(isPenjualan ? [] : ["Tengkulak"]), "Satuan", "Jumlah", "Transaksi", "Nilai (Rp)"];
  const rows = report.products.map((p) => [
    p.productName,
    ...(isPenjualan ? [] : [p.tengkulakName]),
    p.satuanSymbol,
    p.quantity,
    p.orderCount,
    p.totalValue,
  ]);
  const total = ["Total", ...(isPenjualan ? [] : [""]), "", "", report.summary.transactionCount, report.summary.totalValue];
  const escape = (cell: string | number) => `"${String(cell).replace(/"/g, '""')}"`;
  const csv = [header, ...rows, total].map((row) => row.map(escape).join(";")).join("\r\n");

  const { startDate, endDate } = report.period;
  const suffix = startDate || endDate ? `${startDate ?? "awal"}_${endDate ?? "sekarang"}` : "semua-waktu";
  const url = URL.createObjectURL(new Blob(["﻿", csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `laporan-${report.type}_${suffix}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

// Dapur (Akuntan/Kepala): Laporan Pembelian. Tengkulak: Laporan Penjualan.
export function ReportPage() {
  const { range, setRange, search, setSearch, reportQuery } = useForm();
  const isMobile = useIsMobile();
  const data = reportQuery.data;
  const isPenjualan = data?.type === "penjualan";
  const noun = isPenjualan ? "Penjualan" : "Pembelian";

  const guide = [
    {
      target: "report-period",
      title: "Pilih periode",
      description: "Pilih rentang tanggal pesanan dibuat (WIB), atau pakai pilihan cepat. Kosongkan untuk melihat semua waktu.",
    },
    {
      target: "report-total",
      title: `Total ${noun.toLowerCase()}`,
      description: "Hanya pesanan berstatus Selesai yang dihitung sebagai transaksi. Pesanan lain tampil di ringkasan status.",
    },
    { target: "report-products", title: "Rincian per produk", description: "Klik judul kolom untuk mengurutkan. Persentase menunjukkan porsi nilai tiap produk." },
    { target: "report-export", title: "Unduh laporan", description: "Simpan rincian produk sebagai file CSV yang bisa dibuka di Excel." },
  ];

  const filters = (
    <div className="flex flex-wrap items-center gap-2">
      <div data-guide="report-period" className={isMobile ? "w-full" : undefined}>
        <DatePicker.RangePicker
          value={range}
          onChange={(value) => setRange(value)}
          presets={rangePresets()}
          format="D MMM YYYY"
          allowEmpty={[true, true]}
          disabledDate={(date) => date.isAfter(todayInJakarta(), "day")}
          placeholder={["Sejak awal", "Sampai hari ini"]}
          style={isMobile ? { width: "100%" } : undefined}
        />
      </div>
      <Button
        data-guide="report-export"
        icon={<DownloadOutlined />}
        disabled={!data || data.products.length === 0}
        onClick={() => data && downloadCsv(data)}
        block={isMobile}
      >
        Unduh CSV
      </Button>
    </div>
  );

  const pageHeader = (
    <PageHeader
      title={data ? `Laporan ${noun}` : "Laporan"}
      subtitle={
        data
          ? `${periodLabel(data.period)} · ${isPenjualan ? "Penjualan produk Anda ke dapur." : "Pembelian dapur Anda dari tengkulak."}`
          : undefined
      }
      guide={data ? guide : undefined}
      actions={isMobile ? undefined : filters}
    />
  );

  // Di layar kecil filter dipindah ke baris sendiri supaya tidak terpotong.
  const header = (
    <>
      {pageHeader}
      {isMobile && <div className="mb-4">{filters}</div>}
    </>
  );

  if (reportQuery.isError && !data) {
    return (
      <div>
        {header}
        <Result status="warning" title="Laporan tidak dapat dimuat" subTitle={getErrorMessage(reportQuery.error)} />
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

  const { summary } = data;
  const keyword = search.trim().toLowerCase();
  const products = keyword
    ? data.products.filter((p) => p.productName.toLowerCase().includes(keyword) || p.tengkulakName.toLowerCase().includes(keyword))
    : data.products;
  const otherStatusCount = STATUS_ORDER.filter((s) => s !== "selesai").reduce((sum, s) => sum + (summary.statusCounts[s] ?? 0), 0);

  const columns: TableColumnsType<ReportProduct> = [
    {
      title: "Produk",
      dataIndex: "productName",
      sorter: (a, b) => a.productName.localeCompare(b.productName, "id"),
      render: (name: string) => <b>{name}</b>,
    },
    // Laporan penjualan semuanya produk tengkulak itu sendiri.
    ...(isPenjualan
      ? []
      : [
          {
            title: "Tengkulak",
            dataIndex: "tengkulakName",
            sorter: (a: ReportProduct, b: ReportProduct) => a.tengkulakName.localeCompare(b.tengkulakName, "id"),
          },
        ]),
    {
      title: "Jumlah",
      align: "right",
      sorter: (a, b) => a.quantity - b.quantity,
      render: (_, p) => `${formatNumber(p.quantity)} ${p.satuanSymbol}`,
    },
    { title: "Transaksi", dataIndex: "orderCount", align: "right", sorter: (a, b) => a.orderCount - b.orderCount, render: formatNumber },
    {
      title: "Nilai",
      dataIndex: "totalValue",
      align: "right",
      defaultSortOrder: "descend",
      sorter: (a, b) => a.totalValue - b.totalValue,
      render: formatRupiah,
    },
    {
      title: "Porsi",
      width: 160,
      render: (_, p) => {
        const pct = summary.totalValue ? (p.totalValue / summary.totalValue) * 100 : 0;
        return <Progress percent={pct} size="small" format={() => `${formatNumber(Math.round(pct * 10) / 10)}%`} />;
      },
    },
  ];

  return (
    <div>
      {header}

      <Spin spinning={reportQuery.isFetching}>
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            guide="report-total"
            label={`Total ${noun.toLowerCase()}`}
            value={formatRupiah(summary.totalValue)}
            footer="Dari pesanan selesai"
          />
          <StatCard label="Jumlah transaksi" value={formatNumber(summary.transactionCount)} footer="Pesanan selesai" />
          <StatCard
            label="Rata-rata per transaksi"
            value={formatRupiah(summary.transactionCount ? Math.round(summary.totalValue / summary.transactionCount) : 0)}
          />
          <StatCard
            label={isPenjualan ? "Produk terjual" : "Produk dibeli"}
            value={formatNumber(data.products.length)}
            footer="Jenis produk berbeda"
          />
        </div>

        <div className="mb-4 rounded-xl border border-gray-200 px-4 py-3">
          <div className="mb-2 text-sm font-semibold">Status pesanan dalam periode</div>
          <div className="flex flex-wrap gap-2">
            {STATUS_ORDER.map((status) => (
              <Tag key={status} color={ORDER_STATUS_COLOR[status]}>
                {ORDER_STATUS_LABEL[status]}: <b>{formatNumber(summary.statusCounts[status] ?? 0)}</b>
              </Tag>
            ))}
          </div>
          {otherStatusCount > 0 && (
            <div className="mt-2 text-xs text-gray-500">
              {formatNumber(otherStatusCount)} pesanan belum selesai atau ditolak, tidak dihitung dalam nilai {noun.toLowerCase()}.
            </div>
          )}
        </div>

        <div className="rounded-xl border border-gray-200 p-4" data-guide="report-products">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold">Rincian per produk</h2>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              placeholder={isPenjualan ? "Cari produk" : "Cari produk atau tengkulak"}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: isMobile ? "100%" : 260 }}
            />
          </div>
          <ResponsiveTable
            rowKey="productId"
            size="small"
            columns={columns}
            dataSource={products}
            pagination={products.length > 10 ? { pageSize: 10, showSizeChanger: false } : false}
            scroll={{ x: true }}
            locale={{
              emptyText: (
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={keyword ? "Tidak ada produk yang cocok" : "Belum ada pesanan selesai dalam periode ini"}
                />
              ),
            }}
            summary={() =>
              data.products.length > 0 && !keyword ? (
                <Table.Summary.Row>
                  <Table.Summary.Cell index={0} colSpan={isPenjualan ? 2 : 3}>
                    <b>Total</b>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={1} align="right">
                    <b>{formatNumber(summary.transactionCount)}</b>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={2} align="right">
                    <b>{formatRupiah(summary.totalValue)}</b>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={3} />
                </Table.Summary.Row>
              ) : null
            }
          />
        </div>
      </Spin>
    </div>
  );
}
