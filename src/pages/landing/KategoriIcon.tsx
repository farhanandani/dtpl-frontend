import type { JenisKategori } from "./kategori";

// Ikon garis untuk tiap jenis kategori (lihat kategori.ts).
const PATHS: Record<JenisKategori, string[]> = {
  sayur: ["M5 19c0-8 6-14 14-14 0 8-6 14-14 14z", "M5 19l8-8"],
  umbi: [
    "M15.5 8.5c-1.5-1.5-3.8-1.3-5.2.1L4.2 19.3c-.3.4.1.8.5.6l10.6-5.9c1.8-1.1 2.1-3.6.2-5.5z",
    "M15 9l4-4M16 5.5c.3 1.2 1 2 2.5 2.5",
  ],
  bumbu: ["M17 8c-1 6.5-6 10.5-12 10.5 0 1 .8 1.8 2 1.8 7 0 12-5.3 12-12.3z", "M17 8c.2-1.8 1.2-3.2 3-4"],
  buah: [
    "M12 7.5c-3-2-7.2-.2-7.2 4.8 0 4 3 7.7 5 7.7 1 0 1.4-.5 2.2-.5s1.2.5 2.2.5c2 0 5-3.7 5-7.7 0-5-4.2-6.8-7.2-4.8z",
    "M12 7.5c0-2 1-3.5 3-4.5",
  ],
};

export function KategoriIcon({ jenis, size = 30 }: { jenis: JenisKategori; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[jenis].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

export function LogoPanenHub({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#22402A" />
      <path d="M9 22c0-7 5-12 14-12 0 8-5 12-14 12z" fill="#F2B544" />
      <path d="M9 22l7-6" stroke="#22402A" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function ArrowIcon({ direction = "right", size = 18 }: { direction?: "right" | "down"; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={direction === "down" ? "M12 5v14M6 13l6 6 6-6" : "M5 12h14M13 6l6 6-6 6"} />
    </svg>
  );
}
