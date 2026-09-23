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
          <Link to="/home">
            <Button type="primary">Kembali ke Beranda</Button>
          </Link>
        }
      />
    </div>
  );
}
