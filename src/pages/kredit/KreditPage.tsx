import { Link } from "react-router-dom";
import { Alert, Segmented, Select, Tag } from "antd";
import type { TableColumnsType } from "antd";
import { useForm } from "./useForm";
import type { KreditEntry, KreditType } from "../../service/kredit/model";
import { useRole } from "../../hooks/useRole";
import { PageHeader } from "../../components/PageHeader";
import { ResponsiveTable } from "../../components/ResponsiveTable";
import { guideFirst } from "../../lib/guide";
import { KREDIT_TYPE_COLOR, KREDIT_TYPE_LABEL } from "../../lib/labels";
import { formatDateTime, formatRupiah } from "../../lib/format";

const TYPE_FILTERS: (KreditType | "semua")[] = ["semua", "penerimaan_kurang", "koreksi_sengketa", "potong_tagihan"];

// Arah entri dibaca dari TANDA `amount`, bukan dari `type`: `potong_tagihan` bisa negatif
// (kredit dipakai) maupun positif (potongannya dikembalikan karena tagihannya dibatalkan).
const AmountCell = ({ amount }: { amount: number }) => (
  <span className={`whitespace-nowrap font-semibold ${amount < 0 ? "text-red-600" : "text-green-700"}`}>
    {amount < 0 ? "−" : "+"}
    {formatRupiah(Math.abs(amount))}
  </span>
);

/**
 * Buku saldo kredit dapur.
 *
 * Kelebihan bayar pada alur prabayar tidak di-refund: ia masuk ke saldo ini dan otomatis
 * memotong tagihan pesanan berikutnya. Halaman ini yang menjelaskan ke dapur ke mana
 * uangnya pergi, karena tagihan yang sudah dibayar nominalnya tidak pernah berubah.
 */
export function KreditPage() {
  const { page, setPage, type, changeType, kitchenId, changeKitchen, kitchenOptions, kreditQuery, saldo } = useForm();
  const { isAdmin, myKitchen } = useRole();

  const columns: TableColumnsType<KreditEntry> = [
    {
      title: "Keterangan",
      render: (_, entry, index) => (
        <div {...guideFirst(index, "kredit-rows")}>
          <Tag color={KREDIT_TYPE_COLOR[entry.type]}>{KREDIT_TYPE_LABEL[entry.type]}</Tag>
          {entry.note && <div className="mt-1 text-xs text-gray-500">{entry.note}</div>}
        </div>
      ),
    },
    ...(isAdmin ? [{ title: "Dapur", dataIndex: "kitchenName" as const }] : []),
    {
      title: "Pesanan",
      render: (_, entry) =>
        entry.orderId && entry.orderNumber ? (
          // Superadmin tidak punya akses halaman pesanan, jadi nomornya tidak ditautkan untuknya.
          isAdmin ? (
            <span className="whitespace-nowrap">{entry.orderNumber}</span>
          ) : (
            <Link className="whitespace-nowrap" to={`/pesanan?order=${entry.orderId}`}>
              {entry.orderNumber}
            </Link>
          )
        ) : (
          "-"
        ),
    },
    {
      title: "Tagihan",
      render: (_, entry) =>
        entry.invoiceId && entry.invoiceNumber ? (
          <Link className="whitespace-nowrap" to={`/tagihan?invoice=${entry.invoiceId}`}>
            {entry.invoiceNumber}
          </Link>
        ) : (
          "-"
        ),
    },
    { title: "Jumlah", align: "right", render: (_, entry) => <AmountCell amount={entry.amount} /> },
    {
      title: "Waktu",
      dataIndex: "createdAt",
      render: (createdAt: string) => <span className="whitespace-nowrap">{formatDateTime(createdAt)}</span>,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Saldo Kredit"
        subtitle={
          isAdmin ? (
            "Kelebihan bayar dapur pada alur prabayar. Saldonya otomatis memotong tagihan pesanan berikutnya, bukan ditransfer balik."
          ) : (
            <span>
              Kelebihan bayar <b>{myKitchen?.name}</b> yang otomatis memotong tagihan pesanan berikutnya.
            </span>
          )
        }
        guide={[
          {
            target: "kredit-saldo",
            title: "Saldo kredit",
            description:
              "Tagihan dibayar di muka sesuai jumlah yang dipesan. Kalau barang yang datang kurang atau sengketa menurunkan nilainya, selisihnya masuk ke saldo ini — bukan ditransfer balik.",
          },
          {
            target: "kredit-filters",
            title: "Saring sebab",
            description: "Barang kurang diterima dan Koreksi sengketa menambah saldo; Potongan tagihan adalah saldo yang terpakai.",
          },
          {
            target: "kredit-rows",
            title: "Membaca barisnya",
            description: "Angka hijau bertanda + menambah saldo, angka merah bertanda − mengurangi. Nomor pesanan dan tagihannya bisa diklik.",
          },
        ]}
      />

      <div className="mb-4" data-guide="kredit-saldo">
        {saldo === null ? (
          <Alert type="info" showIcon title="Pilih satu dapur untuk melihat saldonya." description="Saldo gabungan lintas dapur tidak punya arti." />
        ) : (
          <div className="rounded-xl border border-gray-200 px-4 py-3">
            <div className="text-xs text-gray-500">Saldo kredit tersedia</div>
            <div className={`mt-0.5 text-2xl font-bold ${saldo > 0 ? "text-green-700" : ""}`}>{formatRupiah(saldo)}</div>
            <div className="mt-1 text-xs text-gray-500">Dipakai otomatis saat tagihan pesanan berikutnya terbit</div>
          </div>
        )}
      </div>

      <div className="ph-filters mb-4 flex flex-wrap items-center gap-2.5" data-guide="kredit-filters">
        <Segmented<KreditType | "semua">
          className="max-w-full overflow-x-auto"
          value={type ?? "semua"}
          onChange={(value) => changeType(value === "semua" ? undefined : value)}
          options={TYPE_FILTERS.map((value) => ({ value, label: value === "semua" ? "Semua" : KREDIT_TYPE_LABEL[value] }))}
        />
        {isAdmin && (
          <Select
            className="w-56"
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder="Semua dapur"
            value={kitchenId}
            onChange={changeKitchen}
            options={kitchenOptions}
          />
        )}
      </div>

      <ResponsiveTable
        rowKey="id"
        columns={columns}
        dataSource={kreditQuery.data?.items}
        loading={kreditQuery.isFetching}
        locale={{ emptyText: "Belum ada saldo kredit. Saldo lahir kalau barang yang diterima kurang dari yang dibayar." }}
        scroll={{ x: "max-content" }}
        pagination={{
          current: page,
          pageSize: 10,
          total: kreditQuery.data?.meta.total,
          onChange: setPage,
        }}
      />
    </div>
  );
}
