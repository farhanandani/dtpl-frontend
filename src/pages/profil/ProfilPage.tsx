import { Button, Form, Input, Skeleton, Tag } from "antd";
import { useForm } from "./useForm";
import { PHONE_PATTERN, POSTAL_CODE_PATTERN } from "../../service/tengkulak/model";
import { PageHeader } from "../../components/PageHeader";
import { useIsMobile } from "../../hooks/useIsMobile";

const digitsOnly = (value?: string) => (value ?? "").replace(/\D/g, "");

// Data tengkulak hanya bisa diubah di sini oleh tengkulak sendiri; dapur hanya bisa melihat.
export function ProfilPage() {
  const { form, profile, isLoading, handleSubmit, isSaving } = useForm();
  const isMobile = useIsMobile();
  const twoColumns = isMobile ? "grid grid-cols-1" : "grid grid-cols-2 gap-x-3.5";

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Profil"
        subtitle="Data usaha yang dilihat dapur. Hanya kamu yang bisa mengubahnya."
        guide={[
          { target: "profil-kitchens", title: "Dapur yang dilayani", description: "Dapur yang sudah terhubung denganmu. Permintaan dari dapur baru ada di menu Permintaan Dapur." },
          { target: "profil-form", title: "Data usaha", description: "Nama, kontak, alamat, dan area yang kamu layani. Dapur melihat data ini di daftar tengkulak." },
        ]}
      />

      {isLoading ? (
        <Skeleton active />
      ) : (
        <>
          <div className="mb-5 rounded-lg border border-gray-200 bg-white p-4" data-guide="profil-kitchens">
            <div className="mb-2 font-medium">Dapur yang dilayani</div>
            {profile && profile.kitchens.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {profile.kitchens.map((kitchen) => (
                  <Tag key={kitchen.id} className="m-0">
                    {kitchen.name}
                  </Tag>
                ))}
              </div>
            ) : (
              <div className="text-gray-500">Belum terhubung ke dapur mana pun.</div>
            )}
          </div>

          <div className="rounded-lg border border-gray-200 bg-white p-4" data-guide="profil-form">
            <Form form={form} layout="vertical" onFinish={handleSubmit}>
              <div className={twoColumns}>
                <Form.Item name="name" label="Nama" rules={[{ required: true, message: "Wajib diisi" }]}>
                  <Input />
                </Form.Item>
                <Form.Item name="businessType" label="Jenis Usaha" rules={[{ required: true, message: "Wajib diisi" }]}>
                  <Input placeholder="mis. Sayuran segar" />
                </Form.Item>
              </div>

              <div className={twoColumns}>
                <Form.Item
                  name="phone"
                  label="Nomor HP"
                  extra="10 sampai 12 digit angka"
                  normalize={digitsOnly}
                  rules={[
                    { required: true, message: "Nomor HP wajib diisi" },
                    { pattern: PHONE_PATTERN, message: "Nomor HP harus 10 sampai 12 digit angka" },
                  ]}
                >
                  <Input inputMode="numeric" maxLength={12} placeholder="081234567890" />
                </Form.Item>
                <Form.Item
                  name="postalCode"
                  label="Kode Pos"
                  normalize={digitsOnly}
                  rules={[
                    { required: true, message: "Kode pos wajib diisi" },
                    { pattern: POSTAL_CODE_PATTERN, message: "Kode pos harus 5 digit" },
                  ]}
                >
                  <Input inputMode="numeric" maxLength={5} placeholder="12345" />
                </Form.Item>
              </div>

              <Form.Item name="address" label="Alamat" rules={[{ required: true, message: "Wajib diisi" }]}>
                <Input />
              </Form.Item>

              <Form.Item
                name="operationalArea"
                label="Area Operasional (Opsional)"
                extra="Wilayah yang kamu layani, pisahkan dengan koma. Mis. Bogor, Depok, Cibinong"
                rules={[{ max: 255, message: "Maksimal 255 karakter" }]}
              >
                <Input placeholder="Bogor, Depok" />
              </Form.Item>

              <Form.Item
                name="email"
                label="Email"
                extra="Email ini juga dipakai untuk masuk ke PanenHub."
                rules={[
                  { required: true, message: "Email wajib diisi" },
                  { type: "email", message: "Format email tidak valid" },
                ]}
              >
                <Input />
              </Form.Item>

              <Button type="primary" htmlType="submit" loading={isSaving}>
                Simpan profil
              </Button>
            </Form>
          </div>
        </>
      )}
    </div>
  );
}
