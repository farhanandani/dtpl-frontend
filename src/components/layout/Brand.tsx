import { Link } from "react-router-dom";

// Tanda merek: tunas di depan matahari, untuk latar hijau ladang.
function BrandMark() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
      <circle cx="19" cy="10" r="7" fill="#F2B544" />
      <path d="M12 27V15.5" stroke="#E9F0E3" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M12 19.5C10 13.5 5.5 11.4 2 12.2c.9 5 4.6 7.9 10 7.3Z" fill="#9FC48B" />
      <path d="M12 16.5c1.1-5.6 5.4-8.3 11-7.6-1 5.2-5.3 8-11 7.6Z" fill="#C8DDB6" />
    </svg>
  );
}

// "/" otomatis diarahkan ke halaman awal sesuai role.
export function Brand() {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 rounded-lg" aria-label="PanenHub, ke halaman awal">
      <BrandMark />
      {/* Warna di <span>, bukan di <a>: gaya link bawaan antd mengalahkan utility class Tailwind. */}
      <span className="font-display text-xl font-extrabold tracking-tight" style={{ color: "#F5F6EE" }}>
        PanenHub
      </span>
    </Link>
  );
}
