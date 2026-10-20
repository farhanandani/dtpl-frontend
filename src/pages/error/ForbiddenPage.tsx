import { Button, Result } from "antd";
import { Link } from "react-router-dom";

export function ForbiddenPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <Result
        status="403"
        title="403"
        subTitle="Maaf, kamu tidak punya akses ke halaman ini."
        extra={
          // "/" otomatis diarahkan ke halaman awal sesuai role.
          <Link to="/">
            <Button type="primary">Kembali ke Beranda</Button>
          </Link>
        }
      />
    </div>
  );
}
