import { Tag } from "antd";
import type { PenawaranStatus, Permintaan, PermintaanStatus } from "../../service/permintaan/model";
import { PENAWARAN_STATUS_COLOR, PENAWARAN_STATUS_LABEL, PERMINTAAN_STATUS_COLOR, PERMINTAAN_STATUS_LABEL } from "../../lib/labels";
import { formatDate, formatDaysLeft } from "../../lib/format";

export const PermintaanStatusTag = ({ status }: { status: PermintaanStatus }) => (
  <Tag color={PERMINTAAN_STATUS_COLOR[status]}>{PERMINTAAN_STATUS_LABEL[status]}</Tag>
);

export const PenawaranStatusTag = ({ status }: { status: PenawaranStatus }) => (
  <Tag color={PENAWARAN_STATUS_COLOR[status]}>{PENAWARAN_STATUS_LABEL[status]}</Tag>
);

// Batas waktu penawaran beserta sisa harinya selama permintaan masih terbuka.
export const OfferDeadline = ({ permintaan }: { permintaan: Permintaan }) => (
  <>
    <div className="whitespace-nowrap">{formatDate(permintaan.offerDeadline)}</div>
    {permintaan.status === "terbuka" && <div className="text-xs text-orange-600">{formatDaysLeft(permintaan.offerDeadline)}</div>}
  </>
);
