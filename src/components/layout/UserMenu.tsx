import { Dropdown } from "antd";
import type { MenuProps } from "antd";
import { LogoutOutlined } from "@ant-design/icons";
import { useAuthStore } from "../../store/useAuthStore";
import { useLogout } from "../../react-query/useAuth";
import { ROLE_LABEL } from "../../lib/labels";

function initialsOf(name = ""): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? parts[0]?.[1] ?? "")).toUpperCase() || "?";
}

// Kartu akun di kaki sidebar (desktop) atau avatar saja di bar atas (HP). Klik untuk keluar.
export function UserMenu({ variant }: { variant: "sidebar" | "compact" }) {
  const user = useAuthStore((state) => state.user);
  const logout = useLogout();
  const roleText = user?.roles.map((role) => ROLE_LABEL[role.name]).join(", ");
  const kitchenText = (user?.kitchens ?? []).map((kitchen) => kitchen.name).join(", ");

  const items: MenuProps["items"] = [
    // Di HP nama & role tidak terlihat di layar, jadi ditampilkan di dalam menu.
    ...(variant === "compact"
      ? [
          {
            key: "who",
            disabled: true,
            style: { cursor: "default" },
            label: (
              <div className="py-1 text-tinta">
                <div className="font-semibold">{user?.name}</div>
                <div className="text-xs text-tanah">{user?.email}</div>
              </div>
            ),
          },
          { type: "divider" as const },
        ]
      : []),
    { key: "logout", icon: <LogoutOutlined />, label: "Keluar", danger: true, onClick: () => logout.mutate() },
  ];

  const avatar = (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-matahari font-display text-sm font-extrabold text-ladang">
      {initialsOf(user?.name)}
    </span>
  );

  if (variant === "compact") {
    return (
      <Dropdown menu={{ items }} trigger={["click"]} placement="bottomRight">
        <button type="button" aria-label={`Akun ${user?.name ?? ""}`} className="rounded-full">
          {avatar}
        </button>
      </Dropdown>
    );
  }

  return (
    <Dropdown menu={{ items }} trigger={["click"]} placement="topLeft">
      <button
        type="button"
        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-white/8"
        aria-label={`Akun ${user?.name ?? ""}, buka menu`}
      >
        {avatar}
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold text-[#F5F6EE]">{user?.name}</span>
          <span className="block truncate text-xs text-[#F5F6EE]/65">{roleText}</span>
          {kitchenText && <span className="block truncate text-xs text-[#F5F6EE]/65">{kitchenText}</span>}
        </span>
      </button>
    </Dropdown>
  );
}
