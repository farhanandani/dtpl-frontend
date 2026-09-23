import { Button, Form, Input } from "antd";
import { Link } from "react-router-dom";
import { useSignup } from "../../react-query/useAuth";
import type { CreateUserPayload } from "../../service/user/model";

export function SignupPage() {
  const signup = useSignup();

  return (
    <div className="mx-auto max-w-sm px-6 py-16">
      <h1 className="mb-6 text-2xl font-semibold">Daftar Akun</h1>
      <Form layout="vertical" onFinish={(values: CreateUserPayload) => signup.mutate(values)}>
        <Form.Item name="name" label="Nama" rules={[{ required: true }]}>
          <Input />
        </Form.Item>
        <Form.Item name="email" label="Email" rules={[{ required: true, type: "email" }]}>
          <Input />
        </Form.Item>
        <Form.Item name="password" label="Password" rules={[{ required: true, min: 6 }]}>
          <Input.Password />
        </Form.Item>
        <Button type="primary" htmlType="submit" loading={signup.isPending} block>
          Daftar
        </Button>
      </Form>
      <p className="mt-4 text-sm">
        Sudah punya akun? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}
