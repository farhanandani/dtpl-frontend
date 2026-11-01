import { Alert, Tag } from "antd";
import { CheckCircleOutlined, ClockCircleOutlined, ExclamationCircleOutlined, LockOutlined } from "@ant-design/icons";
import { isLunasTanpaGateway, isTagihanJatuhTempo, type Tagihan } from "../../service/tagihan/model";
import { INVOICE_STATUS_COLOR, INVOICE_STATUS_LABEL } from "../../lib/labels";
import { formatDateTime, formatRupiah } from "../../lib/format";

// Status tagihan, dengan penanda terpisah kalau sudah lewat jatuh tempo: jatuh tempo
// bukan status tersendiri di backend (link QRIS yang mati tidak menghapus kewajiban).
export function TagihanStatusTag({ tagihan }: { tagihan: Tagihan }) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      <Tag color={INVOICE_STATUS_COLOR[tagihan.status]}>{INVOICE_STATUS_LABEL[tagihan.status]}</Tag>
      {isTagihanJatuhTempo(tagihan) && <Tag color="red">Jatuh tempo</Tag>}
      {tagihan.needsReview && <Tag color="volcano">Perlu diperiksa</Tag>}
    </div>
  );
}

// Penjelasan keadaan tagihan untuk dapur, satu pesan per status.
export function TagihanStatusNotice({ tagihan }: { tagihan: Tagihan }) {
  // Hanya mungkin pada tagihan warisan alur pascabayar; tagihan prabayar tidak pernah
  // lahir ditahan.
  if (tagihan.status === "ditahan") {
    return (
      <Alert
        type="warning"
        showIcon
        icon={<LockOutlined />}
        title="Tagihan ini masih ditahan"
        description="Masih ada sengketa yang belum selesai pada pesanannya. Kode pembayaran baru bisa diterbitkan setelah sengketanya selesai."
      />
    );
  }

  if (tagihan.status === "lunas") {
    // Tagihan yang tertutup penuh saldo kredit (atau bernilai nol) lunas tanpa QRIS, jadi
    // "dibayar" di sini bukan berarti ada uang yang berpindah.
    const tanpaGateway = isLunasTanpaGateway(tagihan);
    return (
      <Alert
        type="success"
        showIcon
        icon={<CheckCircleOutlined />}
        title={
          tanpaGateway
            ? tagihan.methodCode === "NIHIL"
              ? "Tagihan ini bernilai 0, tidak perlu dibayar"
              : "Lunas memakai saldo kredit dapur"
            : `Lunas ${tagihan.paidAt ? formatDateTime(tagihan.paidAt) : ""}`
        }
        description={
          tagihan.needsReview
            ? `Nominal yang dibayar (${formatRupiah(tagihan.paidAmount ?? 0)}) berbeda dari tagihan. Superadmin akan memeriksanya.`
            : undefined
        }
      />
    );
  }

  if (tagihan.status === "batal") {
    return <Alert type="info" showIcon title="Tagihan ini dibatalkan Superadmin." description={tagihan.cancelReason ?? undefined} />;
  }

  if (isTagihanJatuhTempo(tagihan)) {
    return (
      <Alert
        type="error"
        showIcon
        icon={<ExclamationCircleOutlined />}
        title={`Sudah lewat jatuh tempo ${formatDateTime(tagihan.dueAt)}`}
        description="Barangnya belum dikirim sampai tagihan ini lunas, dan dapur Anda tidak bisa membuat pesanan atau permintaan baru."
      />
    );
  }

  return (
    <Alert
      type="info"
      showIcon
      icon={<ClockCircleOutlined />}
      title={`Jatuh tempo ${formatDateTime(tagihan.dueAt)}`}
      description="Tengkulak baru mengirim barang setelah tagihan ini lunas. Bayar lewat QRIS sebelum jatuh tempo supaya pengadaan tidak terblokir."
    />
  );
}
