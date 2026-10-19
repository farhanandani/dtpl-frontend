import { Button, Result } from "antd";
import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Result
        status="404"
        title="404"
        subTitle="Halaman yang kamu cari tidak ditemukan."
        extra={
          // Landing page dinonaktifkan sementara, arahkan balik ke /login.
          <Link to="/login">
            <Button type="primary">Kembali ke Beranda</Button>
          </Link>
        }
      />
    </div>
  );
}
