import { Button, Form, Input, Result } from "antd";
import { Link, useSearchParams } from "react-router-dom";
import { useActivateAccount } from "../../react-query/useAuth";
import { PASSWORD_MESSAGE, PASSWORD_PATTERN } from "../../lib/labels";

interface ActivateFormValues {
  password: string;
  confirmPassword: string;
}

// Dibuka dari link aktivasi di email akun baru: user membuat password sendiri.
function ActivatePage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const activateAccount = useActivateAccount();

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <Result
          status="warning"
          title="Link tidak valid"
          subTitle="Token aktivasi tidak ditemukan di URL. Minta pengirim akun untuk mengirim ulang link aktivasi."
          extra={
            <Link to="/login">
              <Button type="primary">Ke halaman Login</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const handleFinish = (values: ActivateFormValues) => {
    activateAccount.mutate({ token, password: values.password });
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <h1 className="mb-2 text-2xl font-semibold">Aktivasi Akun</h1>
        <p className="mb-6 text-gray-500">Buat password untuk akun PanenHub Anda.</p>
        <Form layout="vertical" onFinish={handleFinish}>
          <Form.Item
            name="password"
            label="Buat Password"
            extra="Minimal 8 karakter, memuat huruf dan angka"
            rules={[{ required: true }, { pattern: PASSWORD_PATTERN, message: PASSWORD_MESSAGE }]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item
            name="confirmPassword"
            label="Ulangi Password"
            dependencies={["password"]}
            rules={[
              { required: true },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("password") === value) return Promise.resolve();
                  return Promise.reject(new Error("Password tidak sama"));
                },
              }),
            ]}
          >
            <Input.Password />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={activateAccount.isPending} block>
            Aktifkan Akun
          </Button>
        </Form>
      </div>
    </div>
  );
}

export default ActivatePage;
