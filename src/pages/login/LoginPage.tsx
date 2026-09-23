import { useEffect } from "react";
import { Button, Form, Input } from "antd";
import { Link } from "react-router-dom";
import { useLogin } from "../../react-query/useAuth";
import { useAuthStore } from "../../store/useAuthStore";
import { useMessage } from "../../hooks/useMessage";
import type { LoginPayload } from "../../service/auth/model";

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
    <div className="mx-auto max-w-sm px-6 py-16">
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
      <p className="mt-4 text-sm">
        Belum punya akun? <Link to="/signup">Daftar</Link>
      </p>
    </div>
  );
}
