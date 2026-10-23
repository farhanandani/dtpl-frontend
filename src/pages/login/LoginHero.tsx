import { lazy, Suspense, useState, useSyncExternalStore } from "react";
import loginImage from "../../assets/login.png";

const SupplyChainCanvas = lazy(() => import("../../components/login-scene/SupplyChainCanvas"));

function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

// Panel kiri halaman login: animasi 3D rantai pasok di layar lebar, gambar statis di HP atau tanpa WebGL.
export function LoginHero() {
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!isDesktop || failed) {
    return <img src={loginImage} alt="Ilustrasi PanenHub" className="h-full w-full object-cover" />;
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#fbf6e6] via-[#f7f4e3] to-[#eef5df]">
      {/* Bentuk lembut di sudut, mengikuti ilustrasi lama. */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#d9ecc0]/70 blur-2xl" />
      <div className="pointer-events-none absolute -right-20 -bottom-28 h-80 w-80 rounded-full bg-[#f8d27a]/50 blur-2xl" />

      <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
        <Suspense fallback={null}>
          <SupplyChainCanvas reducedMotion={reducedMotion} onReady={() => setReady(true)} onError={() => setFailed(true)} />
        </Suspense>
      </div>

      <div className="pointer-events-none absolute bottom-8 left-10 max-w-sm">
        <div className="text-xs font-bold tracking-[0.14em] text-emerald-700 uppercase">PanenHub</div>
        <p className="mt-1 text-lg leading-snug font-semibold text-slate-700">Dari tengkulak ke dapur MBG, setiap pengiriman tercatat.</p>
      </div>
    </div>
  );
}
