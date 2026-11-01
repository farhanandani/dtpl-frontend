import { Link } from "react-router-dom";
import { Alert, Button, Descriptions, Divider, Tag } from "antd";
import { CheckCircleOutlined, LockOutlined, QrcodeOutlined, ReloadOutlined, WalletOutlined } from "@ant-design/icons";
import { useTerbitkanLinkTagihan } from "../../react-query/useTagihan";
import { useRole } from "../../hooks/useRole";
import type { Order, OrderTagihan } from "../../service/order/model";
import { INVOICE_STATUS_COLOR, INVOICE_STATUS_LABEL } from "../../lib/labels";
import { formatDateTime, formatRupiah } from "../../lib/format";

const isJatuhTempo = (tagihan: OrderTagihan) => tagihan.status === "menunggu_pembayaran" && new Date(tagihan.dueAt) < new Date();
const isLinkAktif = (tagihan: OrderTagihan) =>
  Boolean(tagihan.paymentUrl) && (!tagihan.linkExpiresAt || new Date(tagihan.linkExpiresAt) > new Date());

// Kelebihan bayar yang kembali sebagai saldo kredit: nilai pesanan yang sudah ditagihkan
// di muka dikurangi yang seharusnya ditanggung dapur menurut nilai akhir. `creditApplied`
// tidak ikut dihitung — itu potongan yang dipakai saat tagihan ini lahir, bukan selisih.
const selisihKredit = (order: Order, tagihan: OrderTagihan) => {
  if (order.totalDibayar == null) return 0;
  const ditagihkan = tagihan.goodsAmount + tagihan.feeAmount;
  const selisih = ditagihkan - order.totalDibayar;
  return selisih >= 0.01 ? selisih : 0;
};

/**
 * Ringkasan tagihan prabayar di dalam modal detail pesanan.
 *
 * Tagihan lahir saat tengkulak menerima pesanan dan harus lunas sebelum barang dikirim,
 * jadi panel ini adalah tempat dapur mengurus pembayaran tanpa pindah halaman. Notifikasi
 * tagihan juga menaut ke halaman pesanan (entity notifikasi hanya punya slot relasi
 * `order`), jadi tanpa panel ini notifikasinya menuntun ke halaman yang tidak menyebut
 * tagihan sama sekali. Totalnya ditampilkan sebagai satu angka, tidak dipecah ke nilai
 * barang + biaya layanan.
 */
export function OrderTagihanPanel({ order, tagihan }: { order: Order; tagihan: OrderTagihan }) {
  const { isAkuntan } = useRole();
  const terbitkanLink = useTerbitkanLinkTagihan();
  // Hanya Akuntan Dapur yang boleh menerbitkan kode; Kepala Dapur hanya baca.
  const canPay = isAkuntan && tagihan.status === "menunggu_pembayaran";
  const selisih = selisihKredit(order, tagihan);

  return (
    <>
      <Divider className="my-3" />
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="font-semibold">Tagihan {tagihan.invoiceNumber}</span>
        <Tag color={INVOICE_STATUS_COLOR[tagihan.status]}>{INVOICE_STATUS_LABEL[tagihan.status]}</Tag>
        {isJatuhTempo(tagihan) && <Tag color="red">Jatuh tempo</Tag>}
      </div>

      <Descriptions column={1} size="small">
        <Descriptions.Item label={tagihan.status === "lunas" ? "Dibayar di muka" : "Harus dibayar"}>
          <b>{formatRupiah(tagihan.totalAmount)}</b>
        </Descriptions.Item>
        {/* Potongan saldo kredit dari pesanan sebelumnya. Angkanya aman ditampilkan:
            yang tidak boleh dirinci ke dapur adalah pecahan biaya layanannya. */}
        {tagihan.creditApplied > 0 && (
          <Descriptions.Item label="Potongan saldo kredit">
            <span className="text-green-700">−{formatRupiah(tagihan.creditApplied)}</span>
          </Descriptions.Item>
        )}
        {tagihan.paidAt ? (
          <Descriptions.Item label="Lunas">{formatDateTime(tagihan.paidAt)}</Descriptions.Item>
        ) : (
          <Descriptions.Item label="Jatuh tempo">{formatDateTime(tagihan.dueAt)}</Descriptions.Item>
        )}
      </Descriptions>

      {tagihan.status === "menunggu_pembayaran" && (
        <Alert
          className="mt-2"
          type={isJatuhTempo(tagihan) ? "error" : "warning"}
          showIcon
          title={isJatuhTempo(tagihan) ? "Sudah lewat jatuh tempo" : "Tengkulak menunggu pembayaran"}
          description={
            isJatuhTempo(tagihan)
              ? "Selama belum lunas, barang belum dikirim dan dapur Anda tidak bisa membuat pesanan atau permintaan baru."
              : "Tengkulak baru bisa mengirim barang setelah tagihan ini lunas."
          }
        />
      )}
      {tagihan.status === "lunas" && (
        <Alert
          className="mt-2"
          type="success"
          showIcon
          icon={<CheckCircleOutlined />}
          title="Tagihan ini sudah lunas."
          description={order.status === "diproses" ? "Tengkulak sudah bisa mengirim barang." : undefined}
        />
      )}
      {/* Status warisan alur pascabayar: tagihan prabayar tidak pernah lahir ditahan. */}
      {tagihan.status === "ditahan" && (
        <Alert
          className="mt-2"
          type="warning"
          showIcon
          icon={<LockOutlined />}
          title="Masih ada sengketa yang belum selesai"
          description="Kode pembayaran baru bisa diterbitkan setelah sengketa pesanan ini selesai."
        />
      )}
      {tagihan.status === "batal" && <Alert className="mt-2" type="info" showIcon title="Tagihan ini dibatalkan Superadmin." />}

      {/* Barang yang datang kurang dan koreksi sengketa tidak menurunkan tagihan yang
          sudah dibayar — selisihnya kembali sebagai saldo kredit untuk pesanan berikutnya. */}
      {selisih > 0 && (
        <Alert
          className="mt-2"
          type="info"
          showIcon
          icon={<WalletOutlined />}
          title={`${formatRupiah(selisih)} dikembalikan sebagai saldo kredit`}
          description="Kelebihan bayar tidak ditransfer balik, tapi otomatis memotong tagihan pesanan berikutnya."
        />
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <Link to={`/tagihan?invoice=${tagihan.id}`}>
          <Button size="small">Detail tagihan</Button>
        </Link>
        {canPay &&
          (isLinkAktif(tagihan) ? (
            <>
              <a href={tagihan.paymentUrl!} target="_blank" rel="noreferrer">
                <Button size="small" type="primary" icon={<QrcodeOutlined />}>
                  Bayar
                </Button>
              </a>
              <Button size="small" icon={<ReloadOutlined />} loading={terbitkanLink.isPending} onClick={() => terbitkanLink.mutate(tagihan.id)}>
                Perbarui kode
              </Button>
            </>
          ) : (
            <Button size="small" type="primary" icon={<QrcodeOutlined />} loading={terbitkanLink.isPending} onClick={() => terbitkanLink.mutate(tagihan.id)}>
              Dapatkan kode pembayaran
            </Button>
          ))}
      </div>
    </>
  );
}
