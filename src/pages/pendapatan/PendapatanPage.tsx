import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Alert, DatePicker, Result, Select, Spin } from "antd";
import type { TableColumnsType } from "antd";
import { Button } from "antd";
import { rangePresets, todayInJakarta, useForm } from "./useForm";
import { FeeTrendChart } from "./FeeTrendChart";
import type { Pendapatan, PendapatanPerDapur } from "../../service/biaya-layanan/model";
import { PageHeader } from "../../components/PageHeader";
import { ResponsiveTable } from "../../components/ResponsiveTable";
import { useIsMobile } from "../../hooks/useIsMobile";
import { formatDate, formatNumber, formatRupiah } from "../../lib/format";
import { getErrorMessage } from "../../react-query/handle-error";

const StatCard = ({ label, value, footer, tone, guide }: { label: string; value: string; footer?: ReactNode; tone?: string; guide?: string }) => (
  <div className="rounded-xl border border-gray-200 px-4 py-3" data-guide={guide}>
    <div className="text-xs text-gray-500">{label}</div>
    <div className={`mt-0.5 text-xl font-bold ${tone ?? ""}`}>{value}</div>
    {footer && <div className="mt-1 text-xs text-gray-500">{footer}</div>}
  </div>
);

const Section = ({ title, hint, children, guide }: { title: string; hint?: ReactNode; children: ReactNode; guide?: string }) => (
  <section className="mb-5" data-guide={guide}>
    <h2 className="font-display text-base font-extrabold text-tinta">{title}</h2>
    {hint && <p className="mt-0.5 mb-2.5 text-xs text-gray-500">{hint}</p>}
    {children}
  </section>
);

const periodLabel = (period: Pendapatan["period"]) => `${formatDate(period.startDate)} – ${formatDate(period.endDate)} (${period.days} hari)`;

export function PendapatanPage() {
  const { range, setRange, kitchenId, setKitchenId, kitchenOptions, pendapatanQuery } = useForm();
  const isMobile = useIsMobile();
  const data = pendapatanQuery.data;

  const perDapurColumns: TableColumnsType<PendapatanPerDapur> = [
    { title: "Dapur", dataIndex: "kitchenName", render: (name: string) => <b>{name}</b> },
    { title: "Pesanan Selesai", dataIndex: "orderCount", align: "right", render: (value: number) => formatNumber(value) },
    {
      title: "Nilai Barang",
      dataIndex: "nilaiBarang",
      align: "right",
      render: (value: number) => <span className="whitespace-nowrap">{formatRupiah(value)}</span>,
    },
    {
      title: "Biaya Layanan Ditagihkan",
      dataIndex: "biayaLayanan",
      align: "right",
      render: (value: number) => <span className="whitespace-nowrap font-semibold">{formatRupiah(value)}</span>,
    },
  ];

  const filters = (
    <div className="flex flex-wrap items-center gap-2">
      <div data-guide="pendapatan-period" className={isMobile ? "w-full" : undefined}>
        <DatePicker.RangePicker
          value={range}
          onChange={(value) => setRange(value)}
          presets={rangePresets()}
          format="D MMM YYYY"
          disabledDate={(date) => date.isAfter(todayInJakarta(), "day")}
          style={isMobile ? { width: "100%" } : undefined}
        />
      </div>
      <Select
        className={isMobile ? "w-full" : "w-56"}
        allowClear
        showSearch
        optionFilterProp="label"
        placeholder="Semua dapur"
        value={kitchenId}
        onChange={setKitchenId}
        options={kitchenOptions}
      />
      <Link to="/biaya-layanan">
        <Button block={isMobile}>Kelola Aturan</Button>
      </Link>
    </div>
  );

  const pageHeader = (
    <PageHeader
      title="Ringkasan Pendapatan"
      subtitle={
        data
          ? `${periodLabel(data.period)} · Angka agregat dari pesanan yang sudah ditagihkan, tanpa isi pesanan.`
          : "Pendapatan biaya layanan platform per dapur dan periode."
      }
      actions={filters}
      guide={[
        {
          target: "pendapatan-period",
          title: "Pilih periode",
          description: "Dasar waktunya saat biaya dibebankan, yaitu saat tengkulak menerima pesanan dan tagihan prabayarnya terbit (WIB) — bukan saat pesanan dibuat atau selesai.",
        },
        {
          target: "pendapatan-realisasi",
          title: "Pendapatan yang sebenarnya",
          description:
            "Margin platform adalah biaya layanan dikurangi biaya gateway. Angka ini dihitung hanya dari tagihan yang benar-benar lunas, jadi inilah pendapatan yang nyata.",
        },
        {
          target: "pendapatan-ditagihkan",
          title: "Yang baru ditagihkan",
          description:
            "Biaya layanan dari pesanan yang ditagihkan di periode ini, termasuk yang tagihannya belum dibayar dan yang pesanannya belum selesai. Dua blok ini himpunan berbeda, jadi jangan dijumlahkan.",
        },
        { target: "pendapatan-dapur", title: "Per dapur", description: "Kontribusi tiap dapur terhadap biaya layanan yang ditagihkan." },
      ]}
    />
  );

  if (pendapatanQuery.isError) {
    return (
      <div>
        {pageHeader}
        <Result status="warning" title="Ringkasan pendapatan gagal dimuat" subTitle={getErrorMessage(pendapatanQuery.error)} />
      </div>
    );
  }

  return (
    <div>
      {pageHeader}

      <Spin spinning={pendapatanQuery.isFetching}>
        {data && (
          <>
            {/* Pendapatan yang benar-benar diterima didahulukan: angka yang ditagihkan di
                bawahnya belum tentu masuk, dan gateway memungut bagiannya sendiri. */}
            <Section
              title="Pendapatan terealisasi"
              hint="Hanya dari tagihan yang sudah lunas. Gateway (Sumopod) memungut QRIS 0,7% + Rp 300 dari setiap pembayaran, jadi biaya layanan yang masuk belum seluruhnya jadi pendapatan."
              guide="pendapatan-realisasi"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  label="Margin platform"
                  value={formatRupiah(data.realisasi.marginPlatform)}
                  tone="text-green-700"
                  footer="Biaya layanan dikurangi biaya gateway. Inilah pendapatan platform."
                />
                <StatCard
                  label="Biaya layanan masuk"
                  value={formatRupiah(data.realisasi.biayaLayanan)}
                  footer={`Dari ${formatNumber(data.realisasi.invoiceCount)} tagihan lunas`}
                />
                <StatCard label="Biaya gateway" value={formatRupiah(data.realisasi.biayaGateway)} tone="text-red-600" footer="Dipungut Sumopod" />
                <StatCard
                  label="Diterima dari gateway"
                  value={formatRupiah(data.realisasi.diterimaDariGateway)}
                  footer="Termasuk nilai barang yang masih harus diteruskan ke tengkulak"
                />
              </div>
            </Section>

            <Section
              title="Biaya layanan yang ditagihkan"
              hint="Dari pesanan yang ditagihkan di periode ini, termasuk tagihan yang belum dibayar. Himpunannya berbeda dari blok di atas (pesanan ditagihkan vs tagihan terbayar), jadi kedua angka tidak boleh dijumlahkan."
              guide="pendapatan-ditagihkan"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <StatCard label="Biaya layanan ditagihkan" value={formatRupiah(data.total.biayaLayanan)} footer="Belum tentu sudah dibayar" />
                <StatCard label="Nilai barang" value={formatRupiah(data.total.nilaiBarang)} footer="Di luar biaya layanan" />
                <StatCard label="Pesanan ditagihkan" value={formatNumber(data.total.orderCount)} />
              </div>
            </Section>

            <Section
              title="Setoran ke tengkulak"
              hint="Nilai barang yang harus diteruskan ke tengkulak dari tagihan yang sudah lunas. Bukan pendapatan platform."
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <StatCard
                  label="Masih terutang"
                  value={formatRupiah(data.setoranTengkulak.terutang)}
                  tone="text-orange-600"
                  footer={<Link to="/setoran">Buka daftar setoran</Link>}
                />
                <StatCard label="Sudah ditransfer" value={formatRupiah(data.setoranTengkulak.sudahDitransfer)} />
              </div>
            </Section>

            <Section title="Tren biaya layanan" hint="Biaya layanan yang ditagihkan per hari atau per bulan, mengikuti panjang periode.">
              <div className="rounded-xl border border-gray-200 p-4">
                <FeeTrendChart points={data.perPeriode} />
              </div>
            </Section>

            <Section title="Per dapur" guide="pendapatan-dapur">
              {data.perDapur.length === 0 ? (
                <Alert type="info" showIcon title="Belum ada pesanan yang ditagihkan pada periode ini." />
              ) : (
                <ResponsiveTable
                  rowKey="kitchenId"
                  columns={perDapurColumns}
                  dataSource={data.perDapur}
                  pagination={false}
                  scroll={{ x: "max-content" }}
                />
              )}
            </Section>
          </>
        )}
      </Spin>
    </div>
  );
}
