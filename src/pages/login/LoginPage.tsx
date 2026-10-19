import { useEffect } from "react";
import { Button, Form, Input } from "antd";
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
      <div className="h-56 shrink-0 sm:h-72 lg:h-auto lg:w-1/2">
        <img src={loginImage} alt="Ilustrasi PanenHub" className="h-full w-full object-cover" />
      </div>
      <div className="relative -mt-6 flex w-full flex-1 items-start justify-center rounded-t-3xl bg-white px-6 pt-10 pb-16 shadow-[0_-12px_24px_-12px_rgba(0,0,0,0.08)] lg:mt-0 lg:w-1/2 lg:items-center lg:rounded-none lg:py-6 lg:shadow-none">
        <div className="w-full max-w-sm">
          <h1 className="mb-6 text-2xl font-semibold">Login</h1>
          <Form layout="vertical" onFinish={(values: LoginPayload) => login.mutate(values)}>
            <Form.Item name="email" label="Email" rules={[{ required: true, type: "email" }]}>
              <Input />
            </Form.Item>
            <Form.Item name="password" label="Password" rules={[{ required: true, min: 6 }]}>
              <Input.Password />
            </Form.Item>
            <Button type="primary" htmlType="submit" loading={login.isPending} block>
              Login
            </Button>
          </Form>
          {/* Signup dinonaktifkan sementara, diganti link lupa password. */}
          {/* <p className="mt-4 text-sm">
            Belum punya akun? <Link to="/signup">Daftar</Link>
          </p> */}
          <p className="mt-4 text-sm">
            Lupa password? <Link to="/forgot-password">Lupa Password</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
