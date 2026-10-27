import { Button, Result } from "antd";
import { Link } from "react-router-dom";
import { useAuthStore } from "../../store/useAuthStore";
import { homeLabelFor } from "../../lib/labels";

export function ForbiddenPage() {
  const user = useAuthStore((state) => state.user);
  const homeLabel = homeLabelFor(user?.roles.map((role) => role.name) ?? []);
  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <Result
        status="403"
        title="403"
        subTitle="Maaf, kamu tidak punya akses ke halaman ini."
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
