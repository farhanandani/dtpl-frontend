import { Link } from "react-router-dom";
import { Alert, Button, Descriptions, Divider, Popconfirm, Tag } from "antd";
import { CheckCircleOutlined, LockOutlined, QrcodeOutlined, ReloadOutlined } from "@ant-design/icons";
import { useTerbitkanLinkTagihan } from "../../react-query/useTagihan";
import { useRole } from "../../hooks/useRole";
import type { OrderTagihan } from "../../service/order/model";
import { INVOICE_STATUS_COLOR, INVOICE_STATUS_LABEL } from "../../lib/labels";
import { formatDateTime, formatRupiah } from "../../lib/format";

const SENGKETA_WARNING =
  "Setelah kode pembayaran diterbitkan, sengketa baru atas pesanan ini tidak bisa diajukan lagi — kode QRIS yang sudah terbit tidak dapat dicabut. Pastikan tidak ada masalah dengan barang yang diterima.";

const isJatuhTempo = (tagihan: OrderTagihan) => tagihan.status === "menunggu_pembayaran" && new Date(tagihan.dueAt) < new Date();
const isLinkAktif = (tagihan: OrderTagihan) =>
  Boolean(tagihan.paymentUrl) && (!tagihan.linkExpiresAt || new Date(tagihan.linkExpiresAt) > new Date());

/**
 * Ringkasan tagihan di dalam modal detail pesanan.
 *
 * Notifikasi tagihan menaut ke halaman pesanan (entity notifikasi hanya punya slot relasi
 * `order`), jadi tanpa panel ini notifikasinya menuntun ke halaman yang tidak menyebut
 * tagihan sama sekali. Totalnya ditampilkan sebagai satu angka, tidak dipecah ke nilai
 * barang + biaya layanan.
 */
export function OrderTagihanPanel({ tagihan }: { tagihan: OrderTagihan }) {
  const { isAkuntan } = useRole();
  const terbitkanLink = useTerbitkanLinkTagihan();

  // Hanya Akuntan Dapur yang boleh menerbitkan kode; Kepala Dapur hanya baca.
  const canPay = isAkuntan && tagihan.status === "menunggu_pembayaran";

  return (
    <>
      <Divider className="my-3" />
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className="font-semibold">Tagihan {tagihan.invoiceNumber}</span>
        <Tag color={INVOICE_STATUS_COLOR[tagihan.status]}>{INVOICE_STATUS_LABEL[tagihan.status]}</Tag>
        {isJatuhTempo(tagihan) && <Tag color="red">Jatuh tempo</Tag>}
      </div>

      <Descriptions column={1} size="small">
        <Descriptions.Item label="Total tagihan">
          <b>{formatRupiah(tagihan.totalAmount)}</b>
        </Descriptions.Item>
        <Descriptions.Item label="Jatuh tempo">{formatDateTime(tagihan.dueAt)}</Descriptions.Item>
      </Descriptions>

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
      {tagihan.status === "lunas" && <Alert className="mt-2" type="success" showIcon icon={<CheckCircleOutlined />} title="Tagihan ini sudah lunas." />}
      {tagihan.status === "batal" && <Alert className="mt-2" type="info" showIcon title="Tagihan ini dibatalkan Superadmin." />}
      {isJatuhTempo(tagihan) && (
        <Alert
          className="mt-2"
          type="error"
          showIcon
          title="Tagihan ini sudah lewat jatuh tempo."
          description="Selama belum lunas, dapur Anda tidak bisa membuat pesanan atau permintaan baru."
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
              <Popconfirm
                title="Perbarui kode pembayaran?"
                description={<div className="max-w-xs">Kode yang lama akan diganti. {SENGKETA_WARNING}</div>}
                okText="Perbarui kode"
                onConfirm={() => terbitkanLink.mutate(tagihan.id)}
              >
                <Button size="small" icon={<ReloadOutlined />} loading={terbitkanLink.isPending}>
                  Perbarui kode
                </Button>
              </Popconfirm>
            </>
          ) : (
            <Popconfirm
              title="Terbitkan kode pembayaran QRIS?"
              description={<div className="max-w-xs">{SENGKETA_WARNING}</div>}
              okText="Terbitkan kode"
              onConfirm={() => terbitkanLink.mutate(tagihan.id)}
            >
              <Button size="small" type="primary" icon={<QrcodeOutlined />} loading={terbitkanLink.isPending}>
                Dapatkan kode pembayaran
              </Button>
            </Popconfirm>
          ))}
      </div>
    </>
  );
}
