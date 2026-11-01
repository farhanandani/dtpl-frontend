import { useState } from "react";
import { Alert, Button, Descriptions, Divider, Drawer, Empty, Form, Input, Modal, Popconfirm, Result, Spin, Tag } from "antd";
import { SafetyCertificateOutlined, SendOutlined, SolutionOutlined } from "@ant-design/icons";
import { ResolutionModal } from "./ResolutionModal";
import {
  useApproveDisputeProposal,
  useDecideDispute,
  useDisputeDetail,
  useEscalateDispute,
  usePostDisputeMessage,
  useProposeDispute,
  useRejectDisputeProposal,
} from "../../react-query/useDispute";
import type { DisputeDetail, DisputeEntry, DisputeParty, DisputeResolution } from "../../service/dispute/model";
import { useRole } from "../../hooks/useRole";
import { useIsMobile } from "../../hooks/useIsMobile";
import { getErrorMessage } from "../../react-query/handle-error";
import {
  DISPUTE_PARTY_LABEL,
  DISPUTE_PROPOSAL_STATUS_COLOR,
  DISPUTE_PROPOSAL_STATUS_LABEL,
  DISPUTE_REASON_LABEL,
  DISPUTE_RESOLUTION_LABEL,
  DISPUTE_STATUS_COLOR,
  DISPUTE_STATUS_LABEL,
  ORDER_STATUS_COLOR,
  ORDER_STATUS_LABEL,
  RECEIPT_CONDITION_LABEL,
} from "../../lib/labels";
import { formatDate, formatDateTime, formatNumber, formatRupiah } from "../../lib/format";

const PARTY_COLOR: Record<DisputeParty, string> = { dapur: "cyan", tengkulak: "purple", superadmin: "magenta" };

const describeResolution = (resolution: DisputeResolution, amount: number | null) =>
  resolution === "koreksi_nilai" && amount ? `${DISPUTE_RESOLUTION_LABEL[resolution]} ${formatRupiah(amount)}` : DISPUTE_RESOLUTION_LABEL[resolution];

// Nama pihak sesuai pesanan, mis. "Dapur Margonda" atau "Tani Makmur".
const partyName = (party: DisputeParty, dispute: DisputeDetail) =>
  party === "dapur" ? dispute.kitchenName : party === "tengkulak" ? dispute.tengkulakName : "Superadmin";

interface EntryCardProps {
  dispute: DisputeDetail;
  party: DisputeParty;
  authorName: string | null;
  postedAt: string;
  tone?: string;
  children: React.ReactNode;
}

// Satu catatan di percakapan. Catatan pihak pemanggil sendiri ditandai "Anda".
function EntryCard({ dispute, party, authorName, postedAt, tone, children }: EntryCardProps) {
  const isMine = party === dispute.myParty;
  return (
    <div className={`rounded-lg border px-3 py-2 ${tone ?? (isMine ? "border-[#CBDAC2] bg-[#E9F0E3]" : "border-gray-200 bg-white")}`}>
      <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500">
        <Tag color={PARTY_COLOR[party]} className="m-0">
          {partyName(party, dispute)}
          {isMine && " (Anda)"}
        </Tag>
        {authorName && <span>{authorName}</span>}
        <span>· {formatDateTime(postedAt)}</span>
      </div>
      {children}
    </div>
  );
}

interface DisputeDrawerProps {
  disputeId: string | null;
  onClose: () => void;
}

// Detail sengketa: isi pesanan, percakapan, usulan, eskalasi, dan putusan, beserta aksinya.
export function DisputeDrawer({ disputeId, onClose }: DisputeDrawerProps) {
  const isMobile = useIsMobile();
  const { isAkuntan, isTengkulak, isAdmin } = useRole();
  const detailQuery = useDisputeDetail(disputeId ?? undefined);
  const dispute = detailQuery.data?.id === disputeId ? detailQuery.data : undefined;

  const postMessage = usePostDisputeMessage();
  const propose = useProposeDispute();
  const approve = useApproveDisputeProposal();
  const reject = useRejectDisputeProposal();
  const escalate = useEscalateDispute();
  const decide = useDecideDispute();

  const [message, setMessage] = useState("");
  const [resolutionMode, setResolutionMode] = useState<"usulan" | "putusan" | null>(null);
  const [escalating, setEscalating] = useState(false);
  const [escalateForm] = Form.useForm<{ reason: string }>();

  const isOpen = dispute ? dispute.status !== "selesai" : false;
  // Kepala Dapur ikut melihat sengketa dapurnya tetapi tidak bisa bertindak.
  const isParticipant =
    dispute !== undefined && ((dispute.myParty === "dapur" && isAkuntan) || (dispute.myParty === "tengkulak" && isTengkulak));
  const canParticipate = isParticipant && isOpen;
  const canDecide = dispute !== undefined && dispute.myParty === "superadmin" && isAdmin && dispute.status === "eskalasi";

  const sendMessage = async () => {
    if (!dispute || !message.trim()) return;
    await postMessage.mutateAsync({ id: dispute.id, message: message.trim() });
    setMessage("");
  };

  const submitEscalation = async ({ reason }: { reason: string }) => {
    if (!dispute) return;
    await escalate.mutateAsync({ id: dispute.id, reason: reason.trim() });
    setEscalating(false);
  };

  const renderEntry = (entry: DisputeEntry) => {
    if (!dispute) return null;
    const base = { dispute, party: entry.authorParty, authorName: entry.authorName, postedAt: entry.postedAt };

    if (entry.kind === "usulan" && entry.resolution) {
      const pending = entry.proposalStatus === "menunggu";
      const canRespond = pending && canParticipate && entry.authorParty !== dispute.myParty;
      return (
        <EntryCard key={entry.id} {...base} tone={pending ? "border-amber-300 bg-amber-50" : "border-gray-200 bg-gray-50"}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold">
              <SolutionOutlined /> Usulan: {describeResolution(entry.resolution, entry.amount)}
            </span>
            {entry.proposalStatus && (
              <Tag color={DISPUTE_PROPOSAL_STATUS_COLOR[entry.proposalStatus]} className="m-0">
                {DISPUTE_PROPOSAL_STATUS_LABEL[entry.proposalStatus]}
              </Tag>
            )}
          </div>
          {entry.message && <div className="mt-1 whitespace-pre-line text-sm">{entry.message}</div>}
          {entry.respondedAt && (
            <div className="mt-1 text-xs text-gray-500">
              Ditanggapi {entry.respondedByName ?? ""} · {formatDateTime(entry.respondedAt)}
            </div>
          )}
          {canRespond && (
            <div className="mt-2 flex flex-wrap gap-2">
              <Popconfirm
                title="Setujui usulan ini?"
                description="Sengketa langsung selesai sesuai usulan."
                okText="Setujui"
                cancelText="Batal"
                onConfirm={() => approve.mutateAsync({ id: dispute.id, entryId: entry.id })}
              >
                <Button size="small" color="green" variant="solid" loading={approve.isPending}>
                  Setujui
                </Button>
              </Popconfirm>
              <Popconfirm
                title="Tolak usulan ini?"
                okText="Tolak"
                okButtonProps={{ danger: true }}
                cancelText="Batal"
                onConfirm={() => reject.mutateAsync({ id: dispute.id, entryId: entry.id })}
              >
                <Button size="small" danger loading={reject.isPending}>
                  Tolak
                </Button>
              </Popconfirm>
            </div>
          )}
        </EntryCard>
      );
    }

    if (entry.kind === "eskalasi") {
      return (
        <EntryCard key={entry.id} {...base} tone="border-red-200 bg-red-50">
          <div className="font-semibold text-red-700">
            <SafetyCertificateOutlined /> Meminta Superadmin menengahi
          </div>
          {entry.message && <div className="mt-1 whitespace-pre-line text-sm">Alasan: {entry.message}</div>}
        </EntryCard>
      );
    }

    if (entry.kind === "putusan" && entry.resolution) {
      return (
        <EntryCard key={entry.id} {...base} tone="border-green-300 bg-green-50">
          <div className="font-semibold text-green-700">Putusan: {describeResolution(entry.resolution, entry.amount)}</div>
          {entry.message && <div className="mt-1 whitespace-pre-line text-sm">{entry.message}</div>}
        </EntryCard>
      );
    }

    return (
      <EntryCard key={entry.id} {...base}>
        <div className="whitespace-pre-line text-sm">{entry.message}</div>
      </EntryCard>
    );
  };

  const order = dispute?.order;

  return (
    <Drawer
      title={dispute ? `Sengketa ${dispute.orderNumber}` : "Sengketa"}
      open={Boolean(disputeId)}
      onClose={onClose}
      size={isMobile ? "100%" : 640}
      extra={dispute && <Tag color={DISPUTE_STATUS_COLOR[dispute.status]}>{DISPUTE_STATUS_LABEL[dispute.status]}</Tag>}
      footer={
        canParticipate ? (
          <div className="flex flex-col gap-2">
            <Input.TextArea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              autoSize={{ minRows: 2, maxRows: 5 }}
              maxLength={2000}
              placeholder="Tulis tanggapan untuk pihak lawan"
            />
            <div className="flex flex-wrap justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <Button icon={<SolutionOutlined />} onClick={() => setResolutionMode("usulan")}>
                  Usulkan penyelesaian
                </Button>
                {dispute?.status !== "eskalasi" && (
                  <Button
                    danger
                    icon={<SafetyCertificateOutlined />}
                    onClick={() => {
                      escalateForm.resetFields();
                      setEscalating(true);
                    }}
                  >
                    Eskalasi ke Superadmin
                  </Button>
                )}
              </div>
              <Button type="primary" icon={<SendOutlined />} disabled={!message.trim()} loading={postMessage.isPending} onClick={sendMessage}>
                Kirim
              </Button>
            </div>
          </div>
        ) : canDecide ? (
          <div className="flex justify-end">
            <Button type="primary" icon={<SafetyCertificateOutlined />} onClick={() => setResolutionMode("putusan")}>
              Putuskan sengketa
            </Button>
          </div>
        ) : null
      }
    >
      {detailQuery.isError && !dispute ? (
        <Result status="warning" title="Sengketa tidak dapat dimuat" subTitle={getErrorMessage(detailQuery.error)} />
      ) : !dispute || !order ? (
        <div className="flex justify-center py-16">
          <Spin />
        </div>
      ) : (
        <Spin spinning={detailQuery.isFetching}>
          {dispute.status === "selesai" && dispute.resolution && (
            <Alert
              className="mb-4"
              type="success"
              showIcon
              title={`Selesai: ${describeResolution(dispute.resolution, dispute.correctionAmount)}`}
              description={
                <>
                  <div>
                    {dispute.resolvedBySuperadmin ? "Diputus Superadmin" : "Disepakati kedua pihak"}
                    {dispute.resolvedAt && ` · ${formatDateTime(dispute.resolvedAt)}`}
                  </div>
                  {dispute.resolutionNote && <div>{dispute.resolutionNote}</div>}
                </>
              }
            />
          )}
          {dispute.status === "eskalasi" && (
            <Alert
              className="mb-4"
              type="error"
              showIcon
              title="Menunggu putusan Superadmin"
              description={`Dieskalasi oleh ${dispute.escalatedByParty ? partyName(dispute.escalatedByParty, dispute) : "-"}${
                dispute.escalatedAt ? ` · ${formatDateTime(dispute.escalatedAt)}` : ""
              }. Kedua pihak masih bisa saling menanggapi atau bersepakat sebelum putusan.`}
            />
          )}
          {isParticipant === false && dispute.myParty === "dapur" && isOpen && (
            <Alert className="mb-4" type="info" showIcon title="Kepala Dapur hanya dapat melihat. Tanggapan dan usulan dilakukan Akuntan Dapur." />
          )}

          <div className="mb-2 font-semibold">Pesanan</div>
          <Descriptions column={isMobile ? 1 : 2} size="small" bordered>
            <Descriptions.Item label="Status">
              <Tag color={ORDER_STATUS_COLOR[order.status]}>{ORDER_STATUS_LABEL[order.status]}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Tgl. kirim">{formatDate(order.deliveryDate)}</Descriptions.Item>
            <Descriptions.Item label="Dapur">{order.kitchenName}</Descriptions.Item>
            <Descriptions.Item label="Tengkulak">{order.tengkulakName}</Descriptions.Item>
            <Descriptions.Item label="Produk">{order.productName}</Descriptions.Item>
            <Descriptions.Item label="Jumlah">
              {formatNumber(order.quantity)} {order.satuanSymbol} × {formatRupiah(order.unitPrice)}
            </Descriptions.Item>
            {/* Bukan "Total": begitu pesanan selesai, totalPrice ditulis ulang jadi nilai yang
                DITERIMA (unitPrice x receivedQuantity), bukan yang dipesan. Respons sengketa
                tidak mengirim orderedPrice, jadi nilai pesanannya tidak bisa ikut ditampilkan. */}
            <Descriptions.Item label="Nilai barang">{formatRupiah(order.totalPrice)}</Descriptions.Item>
            <Descriptions.Item label="Nilai akhir">
              <b>{formatRupiah(order.finalPrice)}</b>
              {order.correctionAmount > 0 && <span className="text-xs text-gray-500"> (koreksi −{formatRupiah(order.correctionAmount)})</span>}
            </Descriptions.Item>
            {order.receiptCondition && (
              <Descriptions.Item label="Penerimaan" span={isMobile ? 1 : 2}>
                {RECEIPT_CONDITION_LABEL[order.receiptCondition]} · diterima {formatNumber(order.receivedQuantity ?? 0)} dari{" "}
                {formatNumber(order.quantity)} {order.satuanSymbol}
                {order.receiptNote && <div className="text-xs text-gray-600">Catatan: {order.receiptNote}</div>}
              </Descriptions.Item>
            )}
          </Descriptions>

          <Divider className="my-4" />
          <div className="mb-2 font-semibold">Percakapan</div>
          <div className="flex flex-col gap-2">
            <EntryCard dispute={dispute} party={dispute.openedByParty} authorName={null} postedAt={dispute.createdAt} tone="border-orange-200 bg-orange-50">
              <div className="font-semibold">Mengajukan sengketa: {DISPUTE_REASON_LABEL[dispute.reason]}</div>
              <div className="mt-1 whitespace-pre-line text-sm">{dispute.description}</div>
            </EntryCard>
            {dispute.entries.map(renderEntry)}
            {dispute.entries.length === 0 && (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={`Belum ada tanggapan dari ${DISPUTE_PARTY_LABEL[dispute.openedByParty === "dapur" ? "tengkulak" : "dapur"].toLowerCase()}`} />
            )}
          </div>
        </Spin>
      )}

      {dispute && order && (
        <ResolutionModal
          open={resolutionMode !== null}
          mode={resolutionMode ?? "usulan"}
          maxAmount={order.finalPrice}
          loading={resolutionMode === "putusan" ? decide.isPending : propose.isPending}
          onSubmit={(payload) =>
            resolutionMode === "putusan" ? decide.mutateAsync({ id: dispute.id, ...payload }) : propose.mutateAsync({ id: dispute.id, ...payload })
          }
          onClose={() => setResolutionMode(null)}
        />
      )}

      <Modal
        title="Eskalasi ke Superadmin"
        open={escalating}
        onCancel={() => setEscalating(false)}
        onOk={() => escalateForm.submit()}
        okText="Eskalasi"
        okButtonProps={{ danger: true }}
        confirmLoading={escalate.isPending}
      >
        <Form form={escalateForm} layout="vertical" onFinish={submitEscalation}>
          <Form.Item
            name="reason"
            label="Alasan eskalasi"
            extra="Superadmin akan melihat isi pesanan dan percakapan ini, lalu memutus penyelesaiannya."
            rules={[{ required: true, whitespace: true, message: "Alasan eskalasi wajib diisi" }]}
          >
            <Input.TextArea rows={3} maxLength={2000} placeholder="mis. tengkulak tidak menanggapi usulan selama 3 hari" />
          </Form.Item>
        </Form>
      </Modal>
    </Drawer>
  );
}
