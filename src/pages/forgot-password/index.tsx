import { useEffect, useState } from "react";
import { Button, Form, Input } from "antd";
import { ArrowLeftOutlined, MailOutlined, SendOutlined } from "@ant-design/icons";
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
      <div className="h-56 shrink-0 sm:h-72 lg:h-auto lg:w-[58%]">
        <img src={lupaPasswordImage} alt="Ilustrasi PanenHub" className="h-full w-full object-cover" />
      </div>
      <div className="relative -mt-6 flex w-full flex-1 flex-col items-start rounded-t-3xl bg-white px-6 pt-10 pb-16 shadow-[0_-12px_24px_-12px_rgba(0,0,0,0.08)] lg:mt-0 lg:w-[42%] lg:rounded-none lg:px-16 lg:py-14 lg:shadow-none">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeftOutlined /> Kembali ke Login
        </Link>
        <div className="flex w-full flex-1 items-center justify-center">
          <div className="w-full max-w-md">
            <h1 className="mb-6 text-3xl font-extrabold tracking-tight text-slate-900">Lupa Password</h1>
            <Form form={form} layout="vertical" onFinish={handleFinish}>
              <Form.Item name="email" label="Email" rules={[{ required: true, type: "email" }]}>
                <Input
                  size="large"
                  placeholder="nama@email.com"
                  prefix={<MailOutlined className="text-slate-400" />}
                  className="rounded-xl"
                />
              </Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={forgotPassword.isPending}
                disabled={cooldown > 0}
                block
                size="large"
                className="rounded-xl font-semibold shadow-lg shadow-blue-600/25"
              >
                {cooldown > 0 ? `Kirim ulang dalam ${cooldown}s` : (
                  <>
                    Kirim Link Reset <SendOutlined />
                  </>
                )}
              </Button>
            </Form>
            <p className="mt-2 text-center text-sm text-slate-600">
              Sudah ingat password?{" "}
              <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-700">
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPasswordPage;
