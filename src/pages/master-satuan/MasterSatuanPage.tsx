import { DeleteOutlined, EditOutlined, PlusOutlined } from "@ant-design/icons";
import { Button, Form, Input, Modal, Popconfirm, Select, Tooltip } from "antd";
import type { TableColumnsType } from "antd";
import { useForm } from "./useForm";
import type { MasterSatuan } from "../../service/master-satuan/model";
import { useAuthStore } from "../../store/useAuthStore";
import { PageHeader } from "../../components/PageHeader";
import { guideFirst } from "../../lib/guide";
import { ResponsiveTable } from "../../components/ResponsiveTable";

export function MasterSatuanPage() {
  const {
    page,
    setPage,
    masterSatuanQuery,
    form,
    modalOpen,
    editingMasterSatuan,
    isTypeLocked,
    openCreateModal,
    openEditModal,
    closeModal,
    handleSubmit,
    deleteMasterSatuan,
    isSaving,
  } = useForm();
  const roles = useAuthStore((state) => state.user?.roles ?? []);
  const isAdmin = roles.some((role) => role.name === "admin");

  const columns: TableColumnsType<MasterSatuan> = [
    { title: "Nama", dataIndex: "name" },
    { title: "Simbol", dataIndex: "symbol" },
    { title: "Deskripsi", dataIndex: "description", render: (description: string | null) => description ?? "-" },
    ...(isAdmin
      ? [
          {
            title: "Aksi",
            fixed: "right" as const,
            width: 90,
            render: (_: unknown, masterSatuan: MasterSatuan, index: number) => (
              <div className="flex gap-1" {...guideFirst(index, "master-actions")}>
                <Tooltip title="Edit">
                  <Button size="small" icon={<EditOutlined />} onClick={() => openEditModal(masterSatuan)} />
                </Tooltip>
                <Popconfirm title="Hapus satuan ini?" onConfirm={() => deleteMasterSatuan.mutate(masterSatuan.id)}>
                  <Tooltip title="Hapus">
                    <Button size="small" danger icon={<DeleteOutlined />} loading={deleteMasterSatuan.isPending} />
                  </Tooltip>
                </Popconfirm>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div>
      <PageHeader
        title="Satuan"
        subtitle="Satuan yang dipakai tengkulak saat menjual produk."
        guide={[
          ...(isAdmin
            ? [
                {
                  target: "master-add",
                  title: "Tambah satuan",
                  description: "Satuan baku (kg, gram) dipakai langsung. Satuan turunan (ikat, sisir) butuh berat per satuan yang diisi tengkulak di produknya.",
                },
              ]
            : []),
          ...(isAdmin
            ? [
                {
                  target: "master-actions",
                  title: "Ubah atau hapus",
                  description: "Jenis satuan terkunci dan satuan tidak bisa dihapus kalau sudah dipakai produk.",
                },
              ]
            : []),
        ]}
        actions={
          isAdmin && (
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal} data-guide="master-add">
              Tambah Satuan
            </Button>
          )
        }
      />

      <ResponsiveTable
        rowKey="id"
        columns={columns}
        dataSource={masterSatuanQuery.data?.items}
        loading={masterSatuanQuery.isLoading}
        scroll={{ x: "max-content" }}
        pagination={{
          current: page,
          pageSize: 10,
          total: masterSatuanQuery.data?.meta.total,
          onChange: setPage,
          showTotal: (total, range) => `Menampilkan ${range[0]} sampai ${range[1]} dari ${total} data`,
        }}
      />

      <Modal
        title={editingMasterSatuan ? "Edit Satuan" : "Tambah Satuan"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => form.submit()}
        confirmLoading={isSaving}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="Nama Satuan" rules={[{ required: true }]}>
            <Input placeholder="Kilogram" />
          </Form.Item>

          <Form.Item name="symbol" label="Simbol" rules={[{ required: true }]}>
            <Input placeholder="kg" />
          </Form.Item>

          <Form.Item
            name="type"
            label="Jenis Satuan"
            rules={[{ required: true, message: "Jenis satuan wajib dipilih" }]}
            extra={
              isTypeLocked ? (
                <>Jenis tidak dapat diubah karena satuan sudah dipakai {editingMasterSatuan?.productCount} produk.</>
              ) : (
                <>
                  <b>Baku</b>: satuan standar (mis. kg, liter). <b>Turunan</b>: satuan non-standar (mis. ikat, butir); saat dipakai di
                  produk, tengkulak diminta mengisi konversinya ke gram.
                </>
              )
            }
          >
            <Select
              placeholder="Pilih jenis satuan"
              disabled={isTypeLocked}
              options={[
                { value: "baku", label: "Baku" },
                { value: "turunan", label: "Turunan" },
              ]}
            />
          </Form.Item>

          <Form.Item name="description" label="Deskripsi">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
