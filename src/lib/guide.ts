// Tandai elemen di baris/kartu pertama sebagai sasaran tur Panduan (lihat components/PageGuide).
export const guideFirst = (index: number, key: string) => (index === 0 ? { "data-guide": key } : {});
