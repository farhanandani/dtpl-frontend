import { Alert, Form, Input, InputNumber, Modal, Radio } from "antd";
import type { DisputeResolution, DisputeResolutionPayload } from "../../service/dispute/model";
import { DISPUTE_RESOLUTION_LABEL } from "../../lib/labels";
import { formatRupiah } from "../../lib/format";

interface ResolutionModalProps {
  open: boolean;
  // usulan: dapur/tengkulak mengusulkan ke pihak lawan. putusan: Superadmin memutus sengketa.
  mode: "usulan" | "putusan";
  // Sisa nilai pesanan; batas atas koreksi nilai.
  maxAmount: number;
  loading: boolean;
  onSubmit: (payload: DisputeResolutionPayload) => Promise<unknown>;
  onClose: () => void;
}

const RESOLUTION_HELP: Record<DisputeResolution, string> = {
  koreksi_nilai:
    "Nilai akhir pesanan dikurangi sebesar nilai koreksi. Tagihannya sudah dibayar di muka dan nominalnya tidak berubah, jadi koreksinya kembali ke dapur sebagai saldo kredit yang memotong tagihan berikutnya.",
  retur_ganti: "Tengkulak mengambil barang yang bermasalah dan mengirim gantinya. Nilai pesanan tidak berubah.",
  tidak_dikabulkan: "Keluhan dinilai tidak berdasar. Pesanan tetap seperti semula.",
};

// Form usulan penyelesaian (dapur/tengkulak) dan putusan Superadmin; isinya sama.
export function ResolutionModal({ open, mode, maxAmount, loading, onSubmit, onClose }: ResolutionModalProps) {
  const [form] = Form.useForm<DisputeResolutionPayload>();
  const resolution = Form.useWatch("resolution", form);

  const handleFinish = async (values: DisputeResolutionPayload) => {
    await onSubmit({
      resolution: values.resolution,
      amount: values.resolution === "koreksi_nilai" ? values.amount : undefined,
      note: values.note.trim(),
    });
    onClose();
  };

  return (
    <Modal
      title={mode === "usulan" ? "Usulkan penyelesaian" : "Putusan Superadmin"}
      open={open}
      onCancel={onClose}
      onOk={() => form.submit()}
      okText={mode === "usulan" ? "Kirim usulan" : "Simpan putusan"}
      confirmLoading={loading}
      afterOpenChange={(isOpen) => isOpen && form.resetFields()}
      destroyOnHidden
    >
      <Form form={form} layout="vertical" onFinish={handleFinish} initialValues={{ resolution: "koreksi_nilai" }}>
        <Form.Item name="resolution" label="Bentuk penyelesaian" rules={[{ required: true }]} extra={resolution && RESOLUTION_HELP[resolution]}>
          <Radio.Group
            optionType="button"
            options={(Object.keys(DISPUTE_RESOLUTION_LABEL) as DisputeResolution[]).map((value) => ({
              value,
              label: DISPUTE_RESOLUTION_LABEL[value],
            }))}
          />
        </Form.Item>
        {resolution === "koreksi_nilai" && (
          <Form.Item
            name="amount"
            label="Nilai koreksi (Rp)"
            extra={`Maksimal ${formatRupiah(maxAmount)} (sisa nilai pesanan).`}
            rules={[
              { required: true, message: "Isi nilai koreksi" },
              { type: "number", min: 1, message: "Nilai koreksi harus lebih dari 0" },
              { type: "number", max: maxAmount, message: `Tidak boleh melebihi ${formatRupiah(maxAmount)}` },
            ]}
          >
            <InputNumber<number>
              className="w-full"
              min={0}
              precision={0}
              formatter={(value) => (value ? Number(value).toLocaleString("id-ID") : "")}
              parser={(value) => Number((value ?? "").replace(/\D/g, ""))}
            />
          </Form.Item>
        )}
        <Form.Item
          name="note"
          label="Keterangan"
          rules={[{ required: true, whitespace: true, message: "Keterangan wajib diisi" }]}
        >
          <Input.TextArea
            rows={3}
            maxLength={2000}
            placeholder={mode === "usulan" ? "mis. potong harga 5 kg yang busuk" : "mis. bukti foto menunjukkan 5 kg busuk, nilai dikoreksi"}
          />
        </Form.Item>
        {mode === "usulan" ? (
          <Alert type="info" showIcon title="Usulan ini menggantikan usulan sebelumnya yang belum ditanggapi. Sengketa selesai jika pihak lawan menyetujui." />
        ) : (
          <Alert type="warning" showIcon title="Putusan bersifat final dan langsung menyelesaikan sengketa." />
        )}
      </Form>
    </Modal>
  );
}
