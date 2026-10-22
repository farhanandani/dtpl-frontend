import { useEffect } from "react";
import { Button, Form, Input } from "antd";
import { ArrowRightOutlined, LockOutlined, MailOutlined } from "@ant-design/icons";
import { Link } from "react-router-dom";
import { useLogin } from "../../react-query/useAuth";
import { useAuthStore } from "../../store/useAuthStore";
import { useMessage } from "../../hooks/useMessage";
import type { LoginPayload } from "../../service/auth/model";
import loginImage from "../../assets/login.png";

export function LoginPage() {
  const login = useLogin();
  const message = useMessage();
  const authMessage = useAuthStore((state) => state.authMessage);
  const clearAuthMessage = useAuthStore((state) => state.clearAuthMessage);

  useEffect(() => {
    if (authMessage) {
      message.warning(authMessage);
      clearAuthMessage();
    }
  }, [authMessage, clearAuthMessage, message]);

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <div className="h-56 shrink-0 sm:h-72 lg:h-auto lg:w-[58%]">
        <img src={loginImage} alt="Ilustrasi PanenHub" className="h-full w-full object-cover" />
      </div>
      <div className="relative -mt-6 flex w-full flex-1 items-start justify-center rounded-t-3xl bg-white px-6 pt-10 pb-16 shadow-[0_-12px_24px_-12px_rgba(0,0,0,0.08)] lg:mt-0 lg:w-[42%] lg:items-center lg:rounded-none lg:px-16 lg:py-6 lg:shadow-none">
        <div className="w-full max-w-md">
          <h1 className="mb-8 text-3xl font-extrabold tracking-tight text-slate-900">Login Akun</h1>
          <Form layout="vertical" onFinish={(values: LoginPayload) => login.mutate(values)}>
            <Form.Item name="email" label="Email Pengguna" rules={[{ required: true, type: "email" }]}>
              <Input
                size="large"
                placeholder="nama@email.com"
                prefix={<MailOutlined className="text-slate-400" />}
                className="rounded-xl"
              />
            </Form.Item>
            <Form.Item name="password" label="Password" rules={[{ required: true, min: 6 }]}>
              <Input.Password
                size="large"
                prefix={<LockOutlined className="text-slate-400" />}
                className="rounded-xl"
              />
            </Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={login.isPending}
              block
              size="large"
              className="rounded-xl font-semibold shadow-lg shadow-blue-600/25"
            >
              Masuk ke Akun <ArrowRightOutlined />
            </Button>
          </Form>
          <div className="mt-3">
            <Link to="/forgot-password" className="text-xs font-semibold text-blue-600 hover:text-blue-700">
              Lupa Password?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
