import { useEffect, useState } from "react";
import { Button, Form, Input } from "antd";
import { Link } from "react-router-dom";
import { useForgotPassword } from "../../react-query/useAuth";
import type { ForgotPasswordPayload } from "../../service/auth/model";
import lupaPasswordImage from "../../assets/lupa-password.png";

const RESEND_COOLDOWN_SECONDS = 60;

function ForgotPasswordPage() {
  const forgotPassword = useForgotPassword();
  const [form] = Form.useForm<ForgotPasswordPayload>();
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleFinish = (values: ForgotPasswordPayload) => {
    forgotPassword.mutate(values, {
      onSuccess: () => {
        form.resetFields();
        setCooldown(RESEND_COOLDOWN_SECONDS);
      },
    });
  };

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <div className="h-56 shrink-0 sm:h-72 lg:h-auto lg:w-1/2">
        <img src={lupaPasswordImage} alt="Ilustrasi PanenHub" className="h-full w-full object-cover" />
      </div>
      <div className="relative -mt-6 flex w-full flex-1 items-start justify-center rounded-t-3xl bg-white px-6 pt-10 pb-16 shadow-[0_-12px_24px_-12px_rgba(0,0,0,0.08)] lg:mt-0 lg:w-1/2 lg:items-center lg:rounded-none lg:py-6 lg:shadow-none">
        <div className="w-full max-w-sm">
          <h1 className="mb-6 text-2xl font-semibold">Lupa Password</h1>
          <Form form={form} layout="vertical" onFinish={handleFinish}>
            <Form.Item name="email" label="Email" rules={[{ required: true, type: "email" }]}>
              <Input />
            </Form.Item>
            <Button type="primary" htmlType="submit" loading={forgotPassword.isPending} disabled={cooldown > 0} block>
              {cooldown > 0 ? `Kirim ulang dalam ${cooldown}s` : "Kirim Link Reset"}
            </Button>
          </Form>
          <p className="mt-4 text-sm">
            Sudah ingat password? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
