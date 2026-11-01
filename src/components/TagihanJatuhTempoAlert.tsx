import { Link } from "react-router-dom";
import { Alert, Button } from "antd";
import { useTagihanJatuhTempo } from "../react-query/useTagihan";
import { useRole } from "../hooks/useRole";
import { formatNumber, formatRupiah } from "../lib/format";

/**
 * Peringatan kalau dapur punya tagihan yang lewat jatuh tempo.
 *
 * Selama ada tunggakan, backend menolak pembuatan pesanan katalog, pembuatan permintaan
 * tender, dan pemilihan penawaran dengan 409. Banner ini supaya dapur tahu sebelum
 * mencoba, bukan setelah ditolak.
 *
 * Hanya diminta untuk peran dapur; Superadmin dan tengkulak tidak punya tagihan dapur.
 */
export function TagihanJatuhTempoAlert({ className }: { className?: string }) {
  const { isDapurRole } = useRole();
  const { data } = useTagihanJatuhTempo(isDapurRole);

  if (!data || data.count === 0) return null;

  return (
    <Alert
      className={className}
      type="error"
      showIcon
      title={`Dapur Anda punya ${formatNumber(data.count)} tagihan jatuh tempo senilai ${formatRupiah(data.total)}.`}
      description="Barangnya juga belum dikirim sampai tagihannya lunas. Lunasi dulu sebelum membuat pesanan atau permintaan baru."
      action={
        <Link to="/tagihan">
          <Button size="small" danger>
            Buka Tagihan
          </Button>
        </Link>
      }
    />
  );
}
