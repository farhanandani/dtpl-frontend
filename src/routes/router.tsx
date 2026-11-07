// Navigate dipakai lagi kalau redirect di bawah diaktifkan kembali.
import { createBrowserRouter } from "react-router-dom";
// PublicLayout (header+footer) dinonaktifkan sementara bareng home/signup di bawah.
// import { PublicLayout } from "../layouts/PublicLayout";
import { DashboardLayout } from "../layouts/DashboardLayout";
// HomePage bawaan template sudah diganti landing page PanenHub di pages/landing.
// import { HomePage } from "../pages/home/HomePage";
import { LandingLayout } from "../pages/landing/LandingLayout";
import { LandingPage } from "../pages/landing/LandingPage";
import { CaraKerjaPage } from "../pages/landing/CaraKerjaPage";
import { PeranPage } from "../pages/landing/PeranPage";
import { LoginPage } from "../pages/login/LoginPage";
// Signup dinonaktifkan sementara, diganti alur lupa password.
// import { SignupPage } from "../pages/signup/SignupPage";
import ForgotPasswordPage from "../pages/forgot-password";
import ResetPasswordPage from "../pages/reset-password";
import ActivatePage from "../pages/activate";
// Settings dan Files dinonaktifkan sementara.
import { DashboardPage } from "../pages/dashboard/DashboardPage";
import { UserPage } from "../pages/user/UserPage";
import { KitchenPage } from "../pages/kitchen/KitchenPage";
import { MasterSatuanPage } from "../pages/master-satuan/MasterSatuanPage";
import { MasterKategoriPage } from "../pages/master-kategori/MasterKategoriPage";
import { MasterSubKategoriPage } from "../pages/master-sub-kategori/MasterSubKategoriPage";
import { TengkulakPage } from "../pages/tengkulak/TengkulakPage";
import { ProductPage } from "../pages/product/ProductPage";
import { StockPage } from "../pages/stock/StockPage";
import { ProfilPage } from "../pages/profil/ProfilPage";
import { LinkRequestPage } from "../pages/link-request/LinkRequestPage";
import { CatalogPage } from "../pages/catalog/CatalogPage";
import { OrderPage } from "../pages/order/OrderPage";
import { ReportPage } from "../pages/report/ReportPage";
import { DisputePage } from "../pages/dispute/DisputePage";
import { NotificationPage } from "../pages/notification/NotificationPage";
import { PermintaanPage } from "../pages/permintaan/PermintaanPage";
import { KebutuhanDapurPage } from "../pages/kebutuhan-dapur/KebutuhanDapurPage";
import { BiayaLayananPage } from "../pages/biaya-layanan/BiayaLayananPage";
import { PendapatanPage } from "../pages/pendapatan/PendapatanPage";
import { TagihanPage } from "../pages/tagihan/TagihanPage";
import { KreditPage } from "../pages/kredit/KreditPage";
import { SetoranPage } from "../pages/setoran/SetoranPage";
import { BillingFailedPage, BillingSuccessPage } from "../pages/billing/BillingResultPage";
// import ProfilePage from "../pages/settings/profile";
// import PreferencePage from "../pages/settings/preference";
import { NotFoundPage } from "../pages/error/NotFoundPage";
import { GuestRoute } from "./GuestRoute";
import { ProtectedRoute } from "./ProtectedRoute";
import { RoleRoute } from "./RoleRoute";
import { KitchenAssignedRoute } from "./KitchenAssignedRoute";
import { RootLayout } from "./RootLayout";
// import FilesPage from "../pages/files/files";
// import UploadPage from "../pages/files/upload";

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      // Tujuan redirect Sumopod setelah alur pembayaran selesai (diatur di dashboard
      // Payment Redirect URLs, dan dikirim per pembayaran oleh backend). Sengaja di
      // luar GuestRoute DAN ProtectedRoute: dapur bisa memindai QRIS dari ponsel
      // sementara sesinya ada di laptop, jadi halaman ini harus tampil dengan atau
      // tanpa sesi. Di dalam GuestRoute, pengguna yang masih login akan dialihkan
      // ke halaman awal dan tidak pernah melihat hasilnya. Jalur "billing/..." tidak boleh
      // diubah tanpa ikut mengubah PAYMENT_SUCCESS_URL / PAYMENT_CANCEL_URL di .env backend
      // dan bawaannya di dashboard Sumopod.
      { path: "billing/success", element: <BillingSuccessPage /> },
      { path: "billing/failed", element: <BillingFailedPage /> },
      {
        // Landing page publik. Di luar GuestRoute supaya yang sudah login tetap bisa membukanya
        // (tombol berganti jadi "Buka dashboard" dan kartu produk langsung ke katalog).
        element: <LandingLayout />,
        children: [
          { index: true, element: <LandingPage /> },
          { path: "cara-kerja", element: <CaraKerjaPage /> },
          { path: "untuk-dapur-dan-tengkulak", element: <PeranPage /> },
        ],
      },
      {
        // Login & lupa password tampil polos, tanpa header/footer PublicLayout.
        element: <GuestRoute />,
        children: [
          // Dulu "/" diarahkan ke /login; sekarang "/" adalah landing page di atas.
          // { index: true, element: <Navigate to="/login" replace /> },
          { path: "login", element: <LoginPage /> },
          { path: "forgot-password", element: <ForgotPasswordPage /> },
          { path: "reset-password", element: <ResetPasswordPage /> },
          // Dari link aktivasi di email akun baru.
          { path: "activate", element: <ActivatePage /> },
          // Signup dinonaktifkan sementara, pakai PublicLayout (header+footer) kalau diaktifkan lagi.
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
              {
                // Kepala/Akuntan Dapur yang belum punya dapur cuma lihat pesan "belum ditugaskan".
                element: <KitchenAssignedRoute />,
                children: [
                  // Settings dan Files dinonaktifkan sementara, belum dihapus siapa tahu dipakai lagi.
                  // { path: "settings/profile", element: <ProfilePage /> },
                  // { path: "settings/preference", element: <PreferencePage /> },
                  // { path: "files/files-table", element: <FilesPage /> },
                  // { path: "files/upload", element: <UploadPage /> },
                  {
                    element: <RoleRoute allow={["admin"]} />,
                    children: [
                      { path: "kitchen", element: <KitchenPage /> },
                      { path: "master-satuan", element: <MasterSatuanPage /> },
                      { path: "master-kategori", element: <MasterKategoriPage /> },
                      { path: "master-sub-kategori", element: <MasterSubKategoriPage /> },
                      // Aturan biaya layanan platform, ringkasan pendapatannya, dan
                      // kewajiban setoran ke tengkulak. Semuanya hanya Superadmin.
                      { path: "biaya-layanan", element: <BiayaLayananPage /> },
                      { path: "pendapatan", element: <PendapatanPage /> },
                      { path: "setoran", element: <SetoranPage /> },
                    ],
                  },
                  {
                    // Superadmin semua user, Akuntan Dapur tambah/ubah user di dapurnya, Kepala Dapur hanya lihat.
                    element: <RoleRoute allow={["admin", "akuntan_dapur", "kepala_dapur"]} />,
                    children: [{ path: "users", element: <UserPage /> }],
                  },
                  {
                    element: <RoleRoute allow={["akuntan_dapur", "kepala_dapur"]} />,
                    children: [
                      { path: "katalog", element: <CatalogPage /> },
                      // Open tender: dapur membuka permintaan dan memilih penawaran tengkulak.
                      { path: "permintaan-kebutuhan", element: <PermintaanPage /> },
                    ],
                  },
                  {
                    // Superadmin memantau semua tengkulak (baca saja); dapur melihat tengkulak dapurnya.
                    element: <RoleRoute allow={["admin", "akuntan_dapur", "kepala_dapur"]} />,
                    children: [{ path: "tengkulak", element: <TengkulakPage /> }],
                  },
                  {
                    element: <RoleRoute allow={["tengkulak"]} />,
                    children: [
                      { path: "produk", element: <ProductPage /> },
                      { path: "stok", element: <StockPage /> },
                      { path: "permintaan-dapur", element: <LinkRequestPage /> },
                      // Permintaan kebutuhan terbuka dari semua dapur dan penawaran tengkulak.
                      { path: "kebutuhan-dapur", element: <KebutuhanDapurPage /> },
                      { path: "profil", element: <ProfilPage /> },
                    ],
                  },
                  {
                    // Pesanan Saya (dapur) / Pesanan Masuk (tengkulak), dashboard dan laporan pembelian/penjualan,
                    // serta notifikasi aktivitasnya. Superadmin tidak punya akses pesanan.
                    element: <RoleRoute allow={["akuntan_dapur", "kepala_dapur", "tengkulak"]} />,
                    children: [
                      { path: "dashboard", element: <DashboardPage /> },
                      { path: "pesanan", element: <OrderPage /> },
                      { path: "laporan", element: <ReportPage /> },
                      { path: "notifikasi", element: <NotificationPage /> },
                    ],
                  },
                  {
                    // Tagihan QRIS: dapur membayar tagihan dapurnya (Kepala Dapur hanya
                    // baca), Superadmin memantau semua dan bisa membatalkan. Tengkulak
                    // tidak punya akses: biaya layanan tidak boleh terlihat olehnya.
                    element: <RoleRoute allow={["admin", "akuntan_dapur", "kepala_dapur"]} />,
                    children: [
                      { path: "tagihan", element: <TagihanPage /> },
                      // Saldo kredit dapur: kelebihan bayar prabayar yang memotong tagihan
                      // berikutnya. Peran yang sama dengan Tagihan — tengkulak tidak boleh
                      // melihatnya karena angkanya ikut memuat biaya layanan.
                      { path: "saldo-kredit", element: <KreditPage /> },
                    ],
                  },
                  {
                    // Dapur dan tengkulak: sengketa pesanannya (Kepala Dapur hanya baca).
                    // Superadmin: hanya sengketa yang dieskalasi, untuk diputus.
                    element: <RoleRoute allow={["admin", "akuntan_dapur", "kepala_dapur", "tengkulak"]} />,
                    children: [{ path: "sengketa", element: <DisputePage /> }],
                  },
                ],
              },
            ],
          },
        ],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
