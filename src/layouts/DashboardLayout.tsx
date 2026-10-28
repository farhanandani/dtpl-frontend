import { Outlet } from "react-router-dom";
import { MobileShell, Sidebar } from "../components/layout/Sidebar";
import { useIsMobile } from "../hooks/useIsMobile";

export function DashboardLayout() {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <MobileShell>
        <Outlet />
      </MobileShell>
    );
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      {/* min-w-0: tabel lebar menggulir di dalam tabelnya, bukan melebarkan seluruh halaman. */}
      <main className="min-w-0 flex-1 px-8 py-8">
        <div className="mx-auto max-w-[1280px]">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
