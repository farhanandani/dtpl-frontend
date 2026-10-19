import { useAuthStore } from "../../store/useAuthStore";

export function DashboardPage() {
  const user = useAuthStore((state) => state.user);

  return (
    <div>
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <p className="mt-2 text-gray-600">
        Halo, {user?.name} ({user?.roles.map((role) => role.name).join(", ") || "tanpa role"})
      </p>
    </div>
  );
}
