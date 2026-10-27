import { Button, Result } from "antd";
import { Link } from "react-router-dom";
import { useAuthStore } from "../../store/useAuthStore";
import { homeLabelFor } from "../../lib/labels";

export function NotFoundPage() {
  const user = useAuthStore((state) => state.user);
  const homeLabel = homeLabelFor(user?.roles.map((role) => role.name) ?? []);
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Result
        status="404"
        title="404"
        subTitle="Halaman yang kamu cari tidak ditemukan."
        extra={
          // "/" otomatis diarahkan ke halaman awal sesuai role (Dashboard), atau ke /login kalau belum masuk.
          <Link to="/">
            <Button type="primary">{homeLabel}</Button>
          </Link>
        }
      />
    </div>
  );
}
