import type { ThemeConfig } from "antd";

// Palet "Kebun", diambil dari ilustrasi halaman login (atap dapur, ladang, matahari).
// Nilai yang sama dipakai sebagai CSS variable di App.css; ubah keduanya bersamaan.
export const palette = {
  ladang: "#22402A", // sidebar
  ladangTerang: "#2C5236", // hover di sidebar
  daun: "#3E6B47", // warna utama: tombol, link, fokus
  daunMuda: "#E9F0E3", // latar lembut tombol default
  matahari: "#F2B544", // penanda menu aktif
  embun: "#F5F6EE", // latar aplikasi
  tanah: "#6B5B4B", // teks sekunder
  tinta: "#1F2A22", // teks utama
  garis: "#E2E5D6", // garis & border
} as const;

const fontSans = "'Nunito Sans Variable', 'Nunito Sans', system-ui, -apple-system, 'Segoe UI', sans-serif";

export const theme: ThemeConfig = {
  token: {
    colorPrimary: palette.daun,
    colorLink: palette.daun,
    colorSuccess: "#3B8A4E",
    colorWarning: "#C9821A",
    colorError: "#C0392B",
    colorInfo: "#2E7D8C",
    colorText: palette.tinta,
    colorTextSecondary: palette.tanah,
    colorTextTertiary: "#8C7D6D",
    colorBorder: "#D6DACB",
    colorBorderSecondary: palette.garis,
    colorBgLayout: palette.embun,
    fontFamily: fontSans,
    fontSize: 14,
    // Sudut lembut mengikuti ilustrasi low-poly; elemen besar lebih bulat dari elemen kecil.
    borderRadius: 10,
    borderRadiusLG: 16,
    borderRadiusSM: 8,
    controlHeight: 36,
  },
  components: {
    // Tombol type="default" pakai hijau lembut, senada dengan colorPrimary.
    Button: {
      defaultColor: "#2F5A37",
      defaultBg: palette.daunMuda,
      defaultBorderColor: "#CBDAC2",
      defaultHoverBg: "#DCE8D4",
      defaultHoverColor: "#244A2C",
      defaultHoverBorderColor: "#AFC7A4",
      primaryShadow: "none",
      defaultShadow: "none",
      fontWeight: 600,
    },
    Menu: {
      darkItemBg: palette.ladang,
      darkSubMenuItemBg: "#1C3723",
      darkPopupBg: palette.ladang,
      darkItemColor: "rgba(245, 246, 238, 0.78)",
      darkItemHoverColor: "#F5F6EE",
      darkItemHoverBg: palette.ladangTerang,
      darkItemSelectedBg: palette.matahari,
      darkItemSelectedColor: palette.ladang,
      itemBorderRadius: 10,
      itemHeight: 42,
      itemMarginInline: 12,
      iconSize: 16,
    },
    Table: {
      headerBg: "#F1F3E9",
      headerColor: palette.tanah,
      headerSplitColor: "transparent",
      rowHoverBg: "#F7F9F2",
      borderColor: palette.garis,
    },
    Tabs: {
      itemSelectedColor: palette.daun,
      inkBarColor: palette.daun,
    },
    Modal: {
      titleFontSize: 18,
    },
  },
};
