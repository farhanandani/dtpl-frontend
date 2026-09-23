import { Outlet } from "react-router-dom";
import { useSessionWatcher } from "../hooks/useSessionWatcher";

export function RootLayout() {
  useSessionWatcher();
  return <Outlet />;
}
