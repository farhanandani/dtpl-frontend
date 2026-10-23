import { useEffect, useRef } from "react";
import { createSupplyChainScene } from "./supplyChainScene";

interface SupplyChainCanvasProps {
  reducedMotion: boolean;
  // Dipanggil setelah frame pertama tergambar, untuk memudarkan canvas masuk.
  onReady?: () => void;
  // Dipanggil kalau WebGL tidak tersedia, supaya halaman bisa kembali ke gambar statis.
  onError?: () => void;
}

// Default export supaya bisa di-lazy-load: three.js baru diunduh setelah form login tampil.
export default function SupplyChainCanvas({ reducedMotion, onReady, onError }: SupplyChainCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // Callback disimpan di ref supaya scene tidak dibangun ulang setiap render induk.
  const callbacks = useRef({ onReady, onError });
  useEffect(() => {
    callbacks.current = { onReady, onError };
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    try {
      const handle = createSupplyChainScene(container, {
        reducedMotion,
        onReady: () => callbacks.current.onReady?.(),
      });
      return () => handle.dispose();
    } catch {
      callbacks.current.onError?.();
    }
  }, [reducedMotion]);

  return <div ref={containerRef} className="h-full w-full" aria-hidden="true" />;
}
