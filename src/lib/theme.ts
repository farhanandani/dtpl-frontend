import type { ThemeConfig } from "antd";

export const theme: ThemeConfig = {
  token: {
    colorPrimary: "#2563eb",
    colorSuccess: "#16a34a",
    colorWarning: "#d97706",
    colorError: "#dc2626",
    colorInfo: "#0891b2",
    borderRadius: 6,
  },
  components: {
    // Tombol type="default" pakai biru soft, senada dengan colorPrimary
    Button: {
      defaultColor: "#1d4ed8",
      defaultBg: "#eff6ff",
      defaultBorderColor: "#bfdbfe",
      defaultHoverBg: "#dbeafe",
      defaultHoverColor: "#1e40af",
      defaultHoverBorderColor: "#93c5fd",
    },
  },
};
