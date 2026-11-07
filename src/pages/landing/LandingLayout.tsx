import { Link, NavLink, Outlet, ScrollRestoration } from "react-router-dom";
import { LogoPanenHub } from "./KategoriIcon";
import { useLandingSession } from "./useForm";

const navClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex min-h-11 items-center no-underline ${
    isActive ? "text-daun underline decoration-2 underline-offset-[6px]" : "text-tinta hover:text-daun"
  }`;

// Kerangka halaman publik: Beranda, Cara kerja, Untuk dapur & tengkulak.
export function LandingLayout() {
  const { isAuthenticated, homePath } = useLandingSession();

  return (
    <div className="min-h-screen bg-embun text-tinta">
      <ScrollRestoration />
      <header className="border-b border-garis">
        <nav
          aria-label="Navigasi utama"
          className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-4 sm:px-6"
        >
          <Link to="/" className="flex items-center gap-2.5 text-tinta no-underline">
            <LogoPanenHub />
            <span className="font-display text-xl font-black tracking-tight">PanenHub</span>
          </Link>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-1 text-[15px] font-semibold">
            <Link to="/#katalog" className="inline-flex min-h-11 items-center text-tinta no-underline hover:text-daun">
              Katalog
            </Link>
            <NavLink to="/cara-kerja" className={navClass}>
              Cara kerja
            </NavLink>
            <NavLink to="/untuk-dapur-dan-tengkulak" className={navClass}>
              Untuk dapur &amp; tengkulak
            </NavLink>
            <Link
              to={isAuthenticated ? homePath : "/login"}
              className="inline-flex min-h-11 items-center rounded-[10px] bg-ladang px-5 font-bold text-embun no-underline hover:text-white"
            >
              {isAuthenticated ? "Buka dashboard" : "Masuk"}
            </Link>
          </div>
        </nav>
      </header>

      <Outlet />

      <footer className="border-t border-garis">
        <div className="mx-auto flex max-w-[1200px] flex-wrap justify-between gap-3 px-4 py-7 text-sm text-tanah sm:px-6">
          <span>
            <strong className="font-display font-black text-ladang">PanenHub</strong> · Rantai pasok sayur untuk dapur
            bersama
          </span>
          <span>© {new Date().getFullYear()} PanenHub</span>
        </div>
      </footer>
    </div>
  );
}
