// Ikon dan warna kartu produk di landing page, ditentukan dari nama kategori.
// Kategori di master data bisa bertambah; yang tidak dikenali tampil sebagai sayuran.
export type JenisKategori = "sayur" | "umbi" | "bumbu" | "buah";

export function jenisKategori(name: string): JenisKategori {
  const nama = name.toLowerCase();
  if (nama.includes("buah")) return "buah";
  if (nama.includes("umbi")) return "umbi";
  if (nama.includes("bumbu") || nama.includes("rempah")) return "bumbu";
  return "sayur";
}

export const WARNA_KATEGORI: Record<JenisKategori, { bg: string; fg: string }> = {
  sayur: { bg: "#E4EDDC", fg: "#2F5A37" },
  umbi: { bg: "#F3E5D2", fg: "#7E4F22" },
  bumbu: { bg: "#F6DFDA", fg: "#9A3426" },
  buah: { bg: "#FAEDC9", fg: "#7A5A0C" },
};
