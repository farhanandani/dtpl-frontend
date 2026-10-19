import { createBrowserRouter, Navigate } from "react-router-dom";
// PublicLayout (header+footer) dinonaktifkan sementara bareng home/signup di bawah.
// import { PublicLayout } from "../layouts/PublicLayout";
import { DashboardLayout } from "../layouts/DashboardLayout";
// Landing page dinonaktifkan sementara (entry point diarahkan ke /login), belum dihapus siapa tahu kepakai lagi.
// import { HomePage } from "../pages/home/HomePage";
import { LoginPage } from "../pages/login/LoginPage";
// Signup dinonaktifkan sementara, diganti alur lupa password.
// import { SignupPage } from "../pages/signup/SignupPage";
import ForgotPasswordPage from "../pages/forgot-password";
import ResetPasswordPage from "../pages/reset-password";
// Dashboard, Settings, dan Files dinonaktifkan sementara, cuma Dapur & User Management yang aktif.
// import { DashboardPage } from "../pages/dashboard/DashboardPage";
import { UserPage } from "../pages/user/UserPage";
import { KitchenPage } from "../pages/kitchen/KitchenPage";
import { MasterSatuanPage } from "../pages/master-satuan/MasterSatuanPage";
import { MasterKategoriPage } from "../pages/master-kategori/MasterKategoriPage";
import { MasterSubKategoriPage } from "../pages/master-sub-kategori/MasterSubKategoriPage";
// import ProfilePage from "../pages/settings/profile";
// import PreferencePage from "../pages/settings/preference";
import { NotFoundPage } from "../pages/error/NotFoundPage";
import { GuestRoute } from "./GuestRoute";
import { ProtectedRoute } from "./ProtectedRoute";
import { RoleRoute } from "./RoleRoute";
import { RootLayout } from "./RootLayout";
// import FilesPage from "../pages/files/files";
// import UploadPage from "../pages/files/upload";

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        // Login & lupa password tampil polos, tanpa header/footer PublicLayout.
        element: <GuestRoute />,
        children: [
          { index: true, element: <Navigate to="/login" replace /> },
          { path: "login", element: <LoginPage /> },
          { path: "forgot-password", element: <ForgotPasswordPage /> },
          { path: "reset-password", element: <ResetPasswordPage /> },
          // Landing page & signup dinonaktifkan sementara, pakai PublicLayout (header+footer) kalau diaktifkan lagi.
          // {
          //   element: <PublicLayout />,
          //   children: [
          //     { index: true, element: <Navigate to="/home" replace /> },
          //     { path: "home", element: <HomePage /> },
          //     { path: "signup", element: <SignupPage /> },
          //   ],
          // },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <DashboardLayout />,
            children: [
              // Dashboard, Settings, dan Files dinonaktifkan sementara, belum dihapus siapa tahu dipakai lagi.
              // { path: "dashboard", element: <DashboardPage /> },
              // { path: "settings/profile", element: <ProfilePage /> },
              // { path: "settings/preference", element: <PreferencePage /> },
              // { path: "files/files-table", element: <FilesPage /> },
              // { path: "files/upload", element: <UploadPage /> },
              // Dapur & Master Data bisa diakses semua role yang login (GET-nya tidak dibatasi admin di backend).
              { path: "kitchen", element: <KitchenPage /> },
              { path: "master-satuan", element: <MasterSatuanPage /> },
              { path: "master-kategori", element: <MasterKategoriPage /> },
              { path: "master-sub-kategori", element: <MasterSubKategoriPage /> },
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
