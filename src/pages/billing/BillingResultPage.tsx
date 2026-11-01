import { Link, useSearchParams } from "react-router-dom";
import { Button, Result } from "antd";
import { useAuthStore } from "../../store/useAuthStore";

/**
 * Halaman tempat Sumopod mengarahkan browser setelah alur pembayaran selesai.
 * Diatur di dashboard Sumopod (Payment Redirect URLs) dan dikirim per pembayaran
 * lewat success_return_url / cancel_return_url oleh backend.
 *
 * Sengaja di luar ProtectedRoute dan GuestRoute: dapur bisa memindai QRIS dari
 * ponsel sementara sesinya ada di laptop, jadi halaman ini harus tetap tampil
 * tanpa sesi — kalau di dalam guard, mereka dibuang ke login tepat setelah bayar.
 *
 * Halaman ini BUKAN sumber kebenaran status pembayaran. Sumopod mengarahkan
 * browser saat alurnya selesai, dan itu bukan bukti dananya sudah masuk; yang
 * mengubah tagihan jadi lunas adalah webhook. Karena itu teksnya tidak pernah
 * mengklaim "lunas", hanya bahwa pembayarannya sudah dikirim.
 */

// Sumopod memakai order_id berbentuk INV-2610-001-1 (nomor tagihan + nomor
// percobaan link). Sufiksnya dibuang supaya yang tampil ke pengguna adalah
// nomor tagihan yang sama dengan di halaman Tagihan.
function nomorTagihanDari(orderId: string | null): string | null {
  if (!orderId) return null;
  return orderId.replace(/-\d+$/, "");
}

function BillingResult({ variant }: { variant: "success" | "failed" }) {
  const [searchParams] = useSearchParams();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const nomorTagihan = nomorTagihanDari(searchParams.get("order_id"));

  const berhasil = variant === "success";

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-xl">
        <Result
          status={berhasil ? "success" : "warning"}
          title={berhasil ? "Pembayaran sudah dikirim" : "Pembayaran belum selesai"}
          subTitle={
            <div className="space-y-2 text-left">
              {nomorTagihan && (
                <p>
                  Tagihan <span className="font-semibold">{nomorTagihan}</span>
                </p>
              )}
              {berhasil ? (
                <p>
                  Status tagihan diperbarui otomatis begitu konfirmasi dari Sumopod masuk, biasanya dalam beberapa detik. Buka halaman
                  Tagihan untuk melihat statusnya.
                </p>
              ) : (
                <>
                  {/* Sumopod hanya menyediakan satu URL non-sukses, jadi halaman ini
                      menerima pembatalan maupun kegagalan. Teksnya tidak menuduh
                      salah satu, karena dalam dua kasus itu tagihannya masih bisa dibayar. */}
                  <p>
                    Pembayaran dibatalkan atau tidak berhasil diselesaikan. Tagihannya <span className="font-semibold">masih bisa dibayar</span>
                    —tidak ada yang hangus.
                  </p>
                  <p>
                    Kode QRIS yang tadi mungkin masih berlaku. Kalau sudah kedaluwarsa, minta kode baru dari halaman Tagihan.
                  </p>
                </>
              )}
            </div>
          }
          extra={
            isAuthenticated ? (
              <Link to="/tagihan">
                <Button type="primary">Buka halaman Tagihan</Button>
              </Link>
            ) : (
              <Link to="/login">
                <Button type="primary">Masuk untuk melihat tagihan</Button>
              </Link>
            )
          }
        />
      </div>
    </div>
  );
}

export function BillingSuccessPage() {
  return <BillingResult variant="success" />;
}

export function BillingFailedPage() {
  return <BillingResult variant="failed" />;
}
