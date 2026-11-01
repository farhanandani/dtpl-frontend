# Prompt: alur prabayar (dapur bayar sebelum tengkulak kirim)

Prompt siap pakai untuk dijalankan di agent pada repo backend (`../dtpl-backend`).
Keputusan desainnya sudah dipatok, jadi tinggal dieksekusi. Bagian "Kontrak yang
dibutuhkan frontend" adalah daftar yang nanti dipakai menyesuaikan
`src/service/order/model.ts` dan `src/service/tagihan/model.ts` di repo ini.

---

Ubah alur pembayaran PanenHub dari pascabayar jadi **prabayar**: dapur wajib melunasi tagihan sebelum tengkulak boleh mengirim barang.

## Alur target

```
menunggu
  -> tengkulak accept -> diproses  + TAGIHAN PRABAYAR LAHIR (menunggu_pembayaran)
  -> dapur terbitkan link QRIS, bayar -> tagihan lunas (dana ditahan platform)
  -> tengkulak ship -> dikirim          [DITOLAK kalau tagihan belum lunas]
  -> dapur complete -> selesai          + rekonsiliasi selisih -> kredit dapur
                                        + setoran tengkulak lahir di sini
```

Sekarang kebalikannya: tagihan lahir di dalam transaksi `complete()` (`src/orders/orders.service.ts:306`, `buatTagihanPesanan`), jadi di status `diproses` belum ada apa pun yang bisa dibayar, dan `ship()` (`orders.service.ts:256`) hanya mengecek status + peran.

## Keputusan yang sudah diambil — jangan ditawar ulang

1. **Prabayar penuh**: nilai barang saat pesan (`quantity x unitPrice`) + biaya layanan. Satu tagihan per pesanan, tidak ada DP/tagihan kedua.
2. **Alur lama diganti total**, tidak berdampingan. Tidak ada lagi tagihan yang lahir di `complete()`.
3. **Selisih jadi saldo kredit dapur**, bukan refund. Tidak ada integrasi refund Sumopod. Kredit otomatis memotong tagihan prabayar pesanan berikutnya milik dapur itu.
4. **Dana ditahan platform sampai pesanan selesai**: `catatSetoran` tidak lagi dipanggil saat tagihan lunas, tapi saat pesanan `selesai`, dengan nilai barang yang benar-benar diterima. Platform tidak boleh berutang ke tengkulak atas barang yang belum dikirim.
5. **Tidak ada auto-batal** pesanan kalau prabayar lewat jatuh tempo pada iterasi ini — cukup notifikasi + blokir pesanan baru (perilaku `assertTidakAdaTunggakan` yang sudah ada). Catat sebagai follow-up di dokumen, jangan dikerjakan.

## Pekerjaan

**A. Tagihan pindah ke `accept()`**
- Panggil `buatTagihanPesanan` dari hook `apply` transisi `menunggu -> diproses`, bukan dari `complete()`.
- Nilai barang = `nilaiPesanan(order)` (jumlah yang dipesan), bukan `nilaiAkhirPesanan`.
- Biaya layanan dihitung di `accept()` juga (`terapkanBiayaLayanan`), dengan tarif yang sudah dibekukan di pesanan. Sadari efeknya: `feeChargedAt` ikut bergeser ke waktu accept, jadi pengakuan pendapatan di `src/biaya-layanan/pendapatan.service.ts` bergeser periode. Itu diterima; pastikan laporan tetap konsisten dan jelaskan di dokumen.
- Status awal tagihan `menunggu_pembayaran` (di titik accept belum mungkin ada sengketa, jadi cabang `ditahan` tidak relevan saat pembuatan).
- Pertahankan aturan **tanpa I/O jaringan di dalam transaksi** yang sudah didokumentasikan di `create-invoice.util.ts`: link QRIS tetap diterbitkan lewat request terpisah (`POST /payments/tagihan/:id/link`).
- Dua jalur pesanan sama-sama mulai dari `menunggu` (katalog lewat `orders.service.ts` dan penawaran terpilih lewat `src/permintaan/penawaran.service.ts:286`), jadi hook di `accept()` meng-cover keduanya. Verifikasi itu.

**B. Gerbang `ship()`**
- Tolak `PATCH /orders/:id/ship` kalau tagihan pesanan belum `lunas`, dengan `BadRequestException` berbahasa Indonesia (mis. "Dapur belum melunasi pembayaran, pesanan belum bisa dikirim.").
- Baca tagihan di dalam transaksi `transition()` yang sudah memegang lock pesanan, mengikuti urutan lock global **sengketa -> pesanan -> tagihan**.

**C. Kredit dapur (entity baru)**
- Buat ledger beralur entri, bukan satu kolom saldo: `KitchenCreditEntry` (tableName `kitchen_credit_entry`) dengan `kitchen`, `order` (nullable, sumber/pemakaian), `invoice` (nullable), `amount` bertanda (+ masuk, - terpakai), `type` enum baru (`penerimaan_kurang`, `koreksi_sengketa`, `potong_tagihan`), `note`. Saldo = `SUM(amount)`.
- Ikuti pola entity yang ada (`defineEntity`, `extends: BaseEntity`, komentar Bahasa Indonesia yang menjelaskan *kenapa*, bukan *apa*) — lihat `src/payments/entities/setoran-tengkulak.entity.ts` sebagai contoh terdekat.
- Saat tagihan prabayar lahir di `accept()`, pakai saldo kredit dapur untuk memotongnya: kunci baris dapur (atau pakai `SELECT ... FOR UPDATE` pada ledger) supaya dua pesanan bersamaan tidak memakai kredit yang sama dua kali. Simpan nominal potongan di kolom baru `OrderInvoice.creditApplied`, dan `totalAmount` jadi nilai yang benar-benar harus dibayar. Kalau kredit menutup seluruh tagihan, tandai tagihan `lunas` tanpa gateway (`paidAt` = sekarang, `paidAmount` = 0, `methodCode`/catatan yang menjelaskan bahwa ini dibayar dengan kredit) sehingga `ship()` lolos.
- Endpoint baca untuk frontend: `GET /payments/kredit` -> saldo + riwayat entri berpaginasi, dibatasi ke dapur pemanggil (Superadmin boleh filter `kitchenId`). Ikuti bentuk envelope & paginasi yang sudah dipakai `payments.controller.ts`.

**D. Rekonsiliasi di `complete()`**
- Hapus pembuatan tagihan dari sini. Yang tetap: validasi `receivedQuantity`, `terapkanPenerimaan`, dan penulisan kondisi penerimaan.
- Hitung ulang biaya layanan mengikuti nilai yang diterima, lalu catat selisih (nilai barang + selisih biaya layanan) sebagai entri kredit `penerimaan_kurang`. Tagihan itu sendiri **tidak** diubah nilainya — link QRIS sudah terbit dan nominalnya sudah dibayar.
- Catat setoran tengkulak di sini (lihat F).
- `logNote` harus tetap informatif; sesuaikan kalimatnya karena tidak ada lagi nomor tagihan yang baru lahir — sebutkan nominal kredit kalau ada.

**E. Sengketa**
- `assertSengketaMasihBoleh` di `src/payments/sync-invoice.util.ts` **harus dicabut/diganti**. Aturannya "tidak bisa mengajukan sengketa setelah link tagihan terbit"; dengan prabayar, link selalu terbit sebelum barang datang, jadi aturan itu akan mematikan sengketa sepenuhnya. Sengketa tetap boleh diajukan untuk pesanan `dikirim` dan `selesai` (`DISPUTABLE_ORDER_STATUSES` di `src/disputes/disputes.service.ts:49`).
- Di `resolve()` (`disputes.service.ts:570`): koreksi nilai tidak lagi menurunkan tagihan. `correctionAmount` tetap ditulis ke pesanan (laporan & dashboard memakainya), tapi efek uangnya jadi entri kredit `koreksi_sengketa`. Pangkas peran `sinkronkanTagihan` seperlunya — tagihan prabayar selalu beku setelah link terbit.
- Kalau setoran tengkulak atas pesanan itu sudah tercatat dan koreksi menurunkan nilai barang: kurangi setoran yang masih berstatus `menunggu`; kalau sudah `selesai`, catat baris penyesuaian dan tandai `needsReview` supaya Superadmin meninjau. Jangan biarkan platform menyetor lebih dari nilai barang yang sah.

**F. Setoran tengkulak**
- `catatSetoran` (`src/payments/create-setoran.util.ts`) pindah pemanggilannya dari jalur webhook `lunas` (`payments.service.ts:423`) ke transisi `selesai`.
- Nilainya = nilai barang yang **diterima** (`nilaiAkhirPesanan` setelah `terapkanPenerimaan`), bukan `invoice.goodsAmount` yang beku di nilai pesanan.
- Pertahankan idempotensi lewat unique `invoice_id`. Pesanan yang `ditolak` sebelum accept tidak punya tagihan, jadi tidak ada setoran — pastikan jalur itu masih aman.
- Pikirkan pesanan yang sudah dibayar tapi tidak pernah selesai (mis. ditahan selamanya di `dikirim`). Jangan bangun mekanisme baru; cukup pastikan tidak ada setoran yang lahir diam-diam, dan catat kondisinya di dokumen.

**G. Tunggakan & jatuh tempo**
- `assertTidakAdaTunggakan` tetap memblokir pembuatan pesanan baru (`orders.service.ts:335`, `permintaan.service.ts:217`, `penawaran.service.ts:247`).
- Komentar di `orders.service.ts:304` ("sengaja TIDAK memanggil assertTidakAdaTunggakan karena memblokir konfirmasi penerimaan membuat utang mustahil dilunasi") sudah tidak berlaku lagi dengan prabayar — perbarui komentarnya supaya tidak menyesatkan pembaca berikutnya.
- `overdue-sweep.util.ts` dan notifikasi `TAGIHAN_JATUH_TEMPO` tetap jalan. Tambah jenis notifikasi kalau memang perlu (mis. tagihan prabayar terbit -> dapur; pembayaran diterima -> tengkulak boleh kirim), pakai `src/enum/notification-type.enum.ts` dan ikuti pola yang ada.

**H. Migrasi**
- Satu migrasi baru di `src/database/migrations` dengan penamaan yang sama (`MigrationYYYYMMDDHHmmss_<topik>.ts`): tabel `kitchen_credit_entry` + kolom `creditApplied` di `order_invoice`.
- Data berjalan: pesanan yang sekarang berstatus `diproses`/`dikirim` belum punya tagihan. Putuskan dan jalankan strateginya di migrasi (membuat tagihan prabayar untuk pesanan yang sudah `diproses`/`dikirim` adalah pilihan paling aman daripada membiarkan pesanan macet tidak bisa dikirim), dan tulis alasannya di dokumen.

## Invarian yang tidak boleh rusak

- **Urutan lock global sengketa -> pesanan -> tagihan.** Membaliknya di salah satu jalur bikin deadlock MySQL — ini sudah didokumentasikan di `sync-invoice.util.ts`.
- **Tanpa I/O jaringan di dalam transaksi** yang memegang lock baris pesanan.
- **Dedupe webhook & idempotensi**: `payment-webhook-event.entity.ts`, unique `invoice_id` di setoran, `linkAttempt` membekukan nilai tagihan.
- **Biaya layanan tidak dirinci ke dapur**: field fee hanya dikirim untuk peran dapur (`showFee`, `orders.service.ts:572`), dan tengkulak tidak boleh melihat biaya layanan maupun `totalDibayar`.
- Envelope respons `{ status, message, data }`, pesan error Bahasa Indonesia, komentar & commit message Bahasa Indonesia, conventional commit dengan scope modul.

## Kontrak yang dibutuhkan frontend

Frontend (`../dtpl-frontend`) mem-`parse` setiap respons dengan zod, jadi field yang hilang atau berubah tipe langsung jadi error, bukan `undefined`. Yang dibutuhkan:

1. Ringkasan tagihan di **daftar** pesanan, bukan cuma di detail: minimal `invoiceStatus` (atau `tagihan: { id, invoiceNumber, status, totalAmount, dueAt }`) pada tiap item `GET /orders`, supaya daftar bisa menandai "menunggu pembayaran".
2. Tengkulak juga perlu tahu pesanannya sudah dibayar atau belum (untuk menyembunyikan tombol "Kirim"), **tanpa** melihat rincian biaya layanan. Kirim status pembayaran saja ke tengkulak, bukan nominalnya.
3. `creditApplied` pada tagihan, dan `GET /payments/kredit` untuk saldo + riwayat kredit dapur.
4. Pesan error yang jelas dari `ship()` dan dari pembuatan pesanan saat ada tunggakan — teksnya ditampilkan apa adanya ke pengguna.

Tulis perubahan kontrak ini di `docs/` (ikuti dokumen API yang sudah ada di repo backend) supaya saya bisa menyesuaikan `src/service/order/model.ts` dan `src/service/tagihan/model.ts` di frontend.

## Verifikasi

- `yarn build` dan `yarn lint` harus bersih.
- `yarn test` — tambah/sesuaikan unit test. Yang sudah ada dan relevan: `src/orders/order-fee.util.spec.ts`, `src/payments/overdue.util.spec.ts`, `src/payments/webhook-event.util.spec.ts`, `src/payments/invoice-number.util.spec.ts`, `src/payments/payment-config.util.spec.ts`. Kasus yang wajib ditutup: tagihan lahir saat accept dengan nilai pesanan penuh; `ship()` tertolak saat belum lunas dan lolos saat lunas; kredit dari penerimaan kurang; kredit terpakai memotong tagihan berikutnya; kredit menutup tagihan penuh -> langsung lunas; koreksi sengketa setelah bayar jadi kredit; setoran lahir saat selesai dengan nilai yang diterima.
- Jelaskan di akhir: apa yang berubah, kenapa, dan daftar perilaku yang bergeser (periode pengakuan pendapatan biaya layanan, waktu lahirnya setoran, hilangnya pembatasan pengajuan sengketa).

Mulailah dengan membaca `src/orders/orders.service.ts`, `src/payments/` (terutama `create-invoice.util.ts`, `create-setoran.util.ts`, `sync-invoice.util.ts`, `payments.service.ts`), dan `src/disputes/disputes.service.ts`. Kalau ada keputusan yang ternyata bertabrakan dengan kode, berhenti dan tanya dulu — jangan diam-diam ganti desainnya.
