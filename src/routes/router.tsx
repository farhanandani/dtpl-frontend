import { createBrowserRouter, Navigate } from "react-router-dom";
import { PublicLayout } from "../layouts/PublicLayout";
import { DashboardLayout } from "../layouts/DashboardLayout";
import { HomePage } from "../pages/home/HomePage";
import { LoginPage } from "../pages/login/LoginPage";
import { SignupPage } from "../pages/signup/SignupPage";
import { DashboardPage } from "../pages/dashboard/DashboardPage";
import { UserPage } from "../pages/user/UserPage";
import ProfilePage from "../pages/settings/profile";
import PreferencePage from "../pages/settings/preference";
import { NotFoundPage } from "../pages/error/NotFoundPage";
import { GuestRoute } from "./GuestRoute";
import { ProtectedRoute } from "./ProtectedRoute";
import { RoleRoute } from "./RoleRoute";
import { RootLayout } from "./RootLayout";
import FilesPage from "../pages/files/files";
import UploadPage from "../pages/files/upload";

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        element: <GuestRoute />,
        children: [
          {
            element: <PublicLayout />,
            children: [
              { index: true, element: <Navigate to="/home" replace /> },
              { path: "home", element: <HomePage /> },
              { path: "login", element: <LoginPage /> },
              { path: "signup", element: <SignupPage /> },
            ],
          },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <DashboardLayout />,
            children: [
              { path: "dashboard", element: <DashboardPage /> },
              { path: "settings/profile", element: <ProfilePage /> },
              { path: "settings/preference", element: <PreferencePage /> },
              { path: "files/files-table", element: <FilesPage /> },
              { path: "files/upload", element: <UploadPage /> },
              {
                element: <RoleRoute allow={["admin"]} />,
                children: [{ path: "users", element: <UserPage /> }],
              },
            ],
          },
        ],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
