import { Button, Form, Input, Result } from "antd";
import { Link, useSearchParams } from "react-router-dom";
import { useResetPassword } from "../../react-query/useAuth";

interface ResetPasswordFormValues {
  newPassword: string;
  confirmPassword: string;
}

function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const resetPassword = useResetPassword();

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <Result
          status="warning"
          title="Link tidak valid"
          subTitle="Token reset password tidak ditemukan di URL. Coba minta link baru."
          extra={
            <Link to="/forgot-password">
              <Button type="primary">Lupa Password</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const handleFinish = (values: ResetPasswordFormValues) => {
    resetPassword.mutate({ token, newPassword: values.newPassword });
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <h1 className="mb-6 text-2xl font-semibold">Set Password Baru</h1>
        <Form layout="vertical" onFinish={handleFinish}>
          <Form.Item name="newPassword" label="Password Baru" rules={[{ required: true, min: 8 }]}>
            <Input.Password />
          </Form.Item>
          <Form.Item
            name="confirmPassword"
            label="Konfirmasi Password"
            dependencies={["newPassword"]}
            rules={[
              { required: true },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("newPassword") === value) return Promise.resolve();
                  return Promise.reject(new Error("Konfirmasi password tidak cocok"));
                },
              }),
            ]}
          >
            <Input.Password />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={resetPassword.isPending} block>
            Reset Password
          </Button>
        </Form>
      </div>
    </div>
  );
}

export default ResetPasswordPage;
