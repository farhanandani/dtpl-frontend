# Panduan Uji Alur Bisnis PanenHub (Sprint 2)

> File sementara untuk pengujian. Hapus setelah uji alur selesai.

Akun dan data demo sudah disiapkan di website PanenHub (database production). Ikuti skenario dari atas ke bawah: alurnya berlanjut dari Superadmin, dapur, tengkulak, sampai pesanan selesai diterima.

## Akun demo

Email dan password akun demo dibagikan lewat chat tim, tidak ditulis di repo. Akun yang tersedia:

| Peran | Nama | Dapur | Status |
|---|---|---|---|
| Superadmin | Akun Superadmin yang sudah ada (milik Farhan) | - | Aktif |
| Kepala Dapur | Budi Santoso | Dapur MBG Margonda | Aktif |
| Akuntan Dapur | Dewi Lestari | Dapur MBG Margonda | Aktif |
| Akuntan Dapur | Andi Pratama | Dapur MBG Margonda | Menunggu aktivasi |
| Kepala Dapur | Sari Wulandari | Dapur MBG Beji | Aktif |
| Akuntan Dapur | Rudi Hartono | Dapur MBG Beji | Aktif |
| Tengkulak | Tani Makmur | Margonda dan Beji | Aktif |
| Tengkulak | Kebun Segar Lembang | Dapur MBG Margonda | Aktif |

Andi Pratama sengaja dibiarkan **Menunggu aktivasi** untuk menguji kirim ulang link aktivasi. Akun ini belum bisa login.

## Data awal

**Master data**: kategori Sayuran, Buah, Bumbu & Rempah, Umbi-umbian; satuan Kilogram dan Gram (baku), Ikat dan Sisir (turunan, berat per satuan diisi di produk).

| Produk | Tengkulak | Satuan | Harga | Stok | Batas min. | Di katalog |
|---|---|---|---:|---:|---:|---|
| Bayam Hijau | Tani Makmur | ikat (250 g) | Rp3.500 | 120 | 30 | Seluruh stok |
| Wortel Lokal | Tani Makmur | kg | Rp14.000 | 80 | 20 | Seluruh stok |
| Cabai Merah Keriting | Tani Makmur | kg | Rp45.000 | 15 (menipis) | 20 | Seluruh stok |
| Tomat Merah | Kebun Segar Lembang | kg | Rp12.000 | 60 | 15 | Seluruh stok |
| Kentang Granola | Kebun Segar Lembang | kg | Rp16.000 | 100 | - | 50 kg |
| Pisang Cavendish | Kebun Segar Lembang | sisir (1,5 kg) | Rp25.000 | 40 | - | Seluruh stok |
| Kangkung | Kebun Segar Lembang | ikat (300 g) | Rp3.000 | 0 (habis) | 10 | Seluruh stok |
| Selada Hidroponik | Kebun Segar Lembang | g | Rp60 | 2.000 | - | Disembunyikan |

Belum ada pesanan; semuanya dibuat saat pengujian.

## Skenario pengujian

Format: **langkah** → hasil yang diharapkan.

### 1. Superadmin mengelola platform
Login: Superadmin (akun Farhan) · Kartu: SCM#42, SCM#43, SCM#44, SCM#48, SCM#47

- [ ] **Buka menu Dapur.** → Dapur MBG Margonda dan Dapur MBG Beji tampil lengkap dengan Kepala Dapurnya.
- [ ] **Tambah dapur baru: isi nama, alamat, dan Kepala Dapur baru (nama + email).** → Dapur tersimpan, Kepala Dapur berstatus Menunggu aktivasi dan link aktivasi dikirim ke emailnya.
- [ ] **Coba tambah dapur dengan email Kepala Dapur yang sudah dipakai (mis. email Kepala Dapur Beji).** → Ditolak karena email sudah terdaftar.
- [ ] **Buka Master Data → Satuan, coba ubah jenis satuan Ikat menjadi baku.** → Jenis satuan terkunci karena sudah dipakai produk.
- [ ] **Buka User Management, ubah dapur Rudi Hartono (Akuntan) ke Dapur MBG Margonda, lalu kembalikan ke Beji.** → Akuntan Dapur bisa dipindah dapur.
- [ ] **Coba ubah dapur Budi Santoso (Kepala Dapur) ke Dapur MBG Beji.** → Ditolak: Kepala Dapur tidak dapat dipindah dapur.
- [ ] **Perhatikan menu di sidebar.** → Tidak ada menu Pesanan maupun Katalog; Superadmin tidak bisa melihat transaksi.

### 2. Akuntan Dapur mengelola akun dapurnya
Login: Dewi Lestari (Akuntan Dapur Margonda) · Kartu: SCM#45, SCM#43

- [ ] **Buka User Management.** → Hanya akun di Dapur MBG Margonda yang tampil.
- [ ] **Klik kirim ulang aktivasi untuk Andi Pratama.** → Link aktivasi baru terkirim.
- [ ] **Tambah akun Akuntan Dapur baru.** → Akun otomatis masuk Dapur MBG Margonda dan berstatus Menunggu aktivasi.
- [ ] **Cari tombol hapus akun atau pilihan dapur.** → Tidak tersedia; hapus akun dan pindah dapur khusus Superadmin.
- [ ] **Buka menu Tengkulak.** → Tani Makmur dan Kebun Segar Lembang tampil.

### 3. Kepala Dapur memantau (hanya baca)
Login: Budi Santoso (Kepala Dapur Margonda) · Kartu: SCM#45

- [ ] **Buka User Management dan Tengkulak.** → Isinya sama dengan yang dilihat Akuntan Dapur, dengan penanda hanya baca.
- [ ] **Cari tombol tambah atau ubah.** → Tidak tersedia.

### 4. Tengkulak mengelola produk dan stok
Login: Tani Makmur · Kartu: SCM#9, SCM#10, SCM#11, SCM#49

- [ ] **Buka Produk Saya.** → Bayam Hijau, Wortel Lokal, dan Cabai Merah Keriting tampil.
- [ ] **Tambah produk baru dengan satuan Ikat.** → Kolom berat per ikat (gram) wajib diisi. Harga harus lebih dari 0. Foto opsional, JPG/PNG maks. 2 MB.
- [ ] **Buka Stok Produk.** → Ada peringatan: Cabai Merah Keriting di bawah batas minimum (15 dari 20 kg).
- [ ] **Tambah stok Cabai 10 kg dengan catatan "Panen blok B".** → Stok jadi 25 kg, peringatan hilang, dan riwayat stok mencatat "Hasil Panen +10".
- [ ] **Di Produk Saya, klik "Seluruh stok" pada Wortel Lokal dan atur jumlah di katalog 30 kg.** → Tersimpan. Mengisi lebih dari stok (81) ditolak.

### 5. Dapur mencari produk dan memesan
Login: Dewi Lestari (Akuntan Dapur Margonda) · Kartu: SCM#36, SCM#12, SCM#14, SCM#49

- [ ] **Buka Katalog Produk.** → Produk dari kedua tengkulak tampil dengan foto/ikon, harga, satuan, stok, dan nama tengkulak. Selada Hidroponik tidak muncul.
- [ ] **Cari "umbi", lalu cari "pedas".** → "umbi" menampilkan Wortel dan Kentang (cari lewat kategori). "pedas" menampilkan Cabai (cari lewat deskripsi).
- [ ] **Centang "Hanya yang ada stok".** → Kangkung (stok 0) hilang dari daftar.
- [ ] **Buka detail Kentang Granola.** → Stok tersedia 50 kg, bukan 100, karena tengkulak hanya menawarkan 50 kg.
- [ ] **Buka Wortel Lokal, coba pesan 31 kg.** → Ditolak, maksimal 30 kg sesuai jumlah di katalog.
- [ ] **Pesan Bayam Hijau 20 ikat untuk besok.** → Muncul perkiraan berat 5 kg. Pesanan dibuat, nomor PO tampil, lalu pindah ke Pesanan Saya.
- [ ] **Pesan Tomat Merah 10 kg untuk besok (dari Kebun Segar).** → Pesanan kedua dibuat.

### 6. Tengkulak memproses pesanan
Login: Tani Makmur · Kartu: SCM#15, SCM#10

- [ ] **Buka Pesanan Masuk.** → Ada badge pesanan baru. Pesanan Bayam dari Dapur MBG Margonda berstatus Menunggu Konfirmasi.
- [ ] **Terima pesanan, lalu klik Tandai dikirim.** → Status berubah menjadi Diproses, lalu Dikirim.
- [ ] **Buka Stok Produk → riwayat Bayam Hijau.** → Tercatat "Pesanan −20" lengkap dengan nomor pesanan dan nama dapur.

### 7. Tengkulak menolak pesanan
Login: Kebun Segar Lembang · Kartu: SCM#15, SCM#16

- [ ] **Buka Pesanan Masuk, tolak pesanan Tomat tanpa mengisi alasan.** → Tidak bisa, alasan wajib diisi.
- [ ] **Tolak dengan alasan "Tomat belum matang".** → Status Ditolak, stok Tomat kembali ke 60 kg.
- [ ] **Buka tab Riwayat Penjualan.** → Pesanan yang ditolak tampil di sini beserta alasannya di detail.

### 8. Dapur mengonfirmasi penerimaan
Login: Dewi Lestari (Akuntan Dapur Margonda) · Kartu: SCM#39, SCM#16

- [ ] **Buka Pesanan Saya, klik Konfirmasi diterima pada pesanan Bayam.** → Muncul form jumlah diterima, kondisi, dan catatan.
- [ ] **Isi jumlah diterima 18.** → Kondisi otomatis menjadi Tidak sesuai dan catatan wajib diisi.
- [ ] **Isi catatan "Kurang 2 ikat, sebagian layu", lalu konfirmasi.** → Status Selesai. Di daftar muncul tag "Tidak sesuai".
- [ ] **Buka Detail pesanan tersebut.** → Ada kotak penerimaan "Diterima 18 dari 20 ikat (kurang 2 ikat)" dan riwayat status lengkap (dibuat, diproses, dikirim, selesai) beserta waktu dan pelakunya.

### 9. Privasi antar dapur dan tengkulak
Kartu: SCM#16, SCM#47

- [ ] **Login sebagai Rudi Hartono (Akuntan Dapur Beji), buka Pesanan Saya.** → Pesanan Dapur MBG Margonda tidak terlihat.
- [ ] **Login sebagai Kebun Segar Lembang, buka Pesanan Masuk.** → Pesanan Bayam milik Tani Makmur tidak terlihat.
- [ ] **Login sebagai Tani Makmur, buka tab Riwayat Penjualan.** → Pesanan Bayam tampil, total penjualan Rp70.000, dan ketidaksesuaian dari dapur ikut terlihat.

## Catatan

- Link aktivasi untuk akun yang dibuat saat pengujian dikirim ke alamat email yang diisi. Pakai email sungguhan milik tim kalau ingin mencoba aktivasi sampai selesai.
- Upload foto produk membutuhkan konfigurasi storage di server; kalau upload gagal, lanjutkan tanpa foto.
- Setelah pengujian selesai: hapus file ini dan akun demo (email berakhiran `@panenhub.test`).
