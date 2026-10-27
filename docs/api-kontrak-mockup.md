# Kontrak API — perbaikan Sprint 1 + Sprint 2

Endpoint dan field yang dipanggil frontend (branch `rauzan/dev`) tapi **belum ada** di backend `api-panenhub` per 20 Okt 2026. Sumber kebenaran ada di skema zod `src/service/*/model.ts`. Kalau backend berubah, sesuaikan dokumen ini dan skema itu bersamaan.

Konvensi sama dengan backend yang sudah ada:

- Semua respons dibungkus `{ status, message, data }`.
- List berpaginasi mengembalikan `data: { items: [...], meta: { total, page, limit, totalPages } }`.
- Field camelCase, id berupa UUID string, relasi dikirim *flattened* (mis. `masterKategoriName`, bukan objek).
- Error mengikuti format NestJS yang sekarang. Teks `message` ditampilkan apa adanya ke user, jadi tulis dalam Bahasa Indonesia.

Role: `admin` (Superadmin), `akuntan_dapur`, `kepala_dapur`, `tengkulak`. Kepala Dapur boleh **membaca** semua yang bisa dibaca Akuntan Dapur, tapi semua endpoint tulis menolak Kepala Dapur.

---

## 1. Auth

### `GET /auth/action-login` — tambah field
```jsonc
{ "id", "email", "name", "roles": [...], "kitchens": [{ "id": "uuid", "name": "Dapur Yellow" }], "createdAt", "updatedAt" }
```
`kitchens`: dapur tempat user ditugaskan. Kepala/Akuntan Dapur maks. 1, Tengkulak bisa banyak, Superadmin `[]`.

### `POST /auth/activate` — baru
Dibuka dari link aktivasi di email (`{FRONTEND_URL}/activate?token=...`).
```jsonc
// body
{ "token": "string", "password": "min 8, huruf + angka" }
// data
{ "message": "Akun berhasil diaktifkan" }
```
Set password dan ubah status user jadi `aktif`. User dengan status `menunggu_aktivasi` tidak bisa login.

---

## 2. Users — ubah

Semua item user mendapat dua field baru:
```jsonc
{ ..., "kitchens": [{ "id", "name" }], "status": "menunggu_aktivasi" | "aktif" }
```

| Method | Path | Siapa | Catatan |
|---|---|---|---|
| GET | `/users?page&limit&search&role` | admin, akuntan, kepala | `search` cocokkan nama/email. Non-admin cuma melihat user di dapurnya sendiri (tanpa Superadmin). |
| POST | `/users` | admin, akuntan | Body baru, lihat di bawah. **Tanpa password**: kirim email aktivasi. |
| PATCH | `/users/:id` | admin, akuntan | `{ name?, email?, password?, kitchenIds? }`. `roles` dihapus karena role tidak bisa diubah. Akuntan hanya untuk user di dapurnya dan tidak boleh mengirim `kitchenIds`. |
| DELETE | `/users/:id` | admin | Tidak boleh menghapus diri sendiri. |
| POST | `/users/:id/resend-activation` | admin, akuntan | Hanya untuk user `menunggu_aktivasi`. |

`POST /users` body:
```jsonc
{ "name": "string", "email": "email", "role": "akuntan_dapur" | "kepala_dapur" | "tengkulak" | "admin", "kitchenIds": ["uuid"] /* opsional */ }
```
Aturan:
- Akuntan Dapur tidak boleh membuat `admin`, dan `kitchenIds` dipaksa ke dapurnya sendiri.
- `kitchenIds` boleh kosong (ditugaskan nanti).
- Kepala/Akuntan Dapur maks. 1 dapur, Tengkulak boleh banyak, `admin` selalu kosong.
- 1 dapur = 1 Kepala Dapur: tolak kalau dapur sudah punya kepala.
- Kepala Dapur yang sudah punya dapur tidak bisa dipindah.
- Akuntan Dapur bisa dipindah ke dapur mana pun (oleh admin).
- User role `tengkulak` otomatis dibuatkan profil Tengkulak (lihat bagian 5) dan tetap sinkron (nama, email, dapur).

---

## 3. Dapur (`/kitchen`) — ubah

Item list mendapat tambahan:
```jsonc
{
  "id", "name", "address",
  "kepalaDapurId": "uuid", "kepalaDapurName", "kepalaDapurEmail",
  "kepalaDapurStatus": "menunggu_aktivasi" | "aktif",
  "akuntanDapur": [{ "id", "name", "email", "status" }],
  "tengkulakCount": 3,
  "createdAt", "updatedAt"
}
```

`POST /kitchen` mengisi **salah satu** dari dua ini:
```jsonc
{ "name", "address", "kepalaDapurId": "uuid" }                                   // pilih akun yang sudah ada
{ "name", "address", "kepalaDapurBaru": { "name": "string", "email": "email" } } // buat akun baru + kirim aktivasi
```

`PATCH /kitchen/:id` sekarang cuma `{ name?, address? }`, karena Kepala Dapur tidak bisa diganti lewat edit.

`DELETE /kitchen/:id` ditolak kalau dapur masih punya pengguna. Pesan errornya: "Dapur masih memiliki pengguna. Pindahkan atau hapus akunnya dulu."

`/kitchen` (semua method) sekarang hanya untuk `admin` di frontend.

---

## 4. Master Satuan — tambah field `type`

```jsonc
{ ..., "type": "baku" | "turunan" }
```
- Wajib di `POST`, opsional di `PATCH`.
- Tolak perubahan `type` kalau satuan sudah dipakai produk. Pesan: "Jenis tidak dapat diubah karena satuan sudah dipakai produk."
- Untuk data lama, isi default `baku` di migration.

---

## 5. Tengkulak (`/tengkulak`) — baru

Entity:
```jsonc
{
  "id", "name", "businessType", "phone", "address", "postalCode", "email": "string | null",
  "operationalArea": "string | null",   // teks bebas dipisah koma
  "hasAccount": true,                   // punya user role tengkulak
  "accountStatus": "aktif | menunggu_aktivasi | nonaktif | null",
  "kitchens": [{ "id", "name" }],       // dapur yang dilayani
  "linkedToMyKitchen": true,            // terhubung ke dapur pemanggil
  "linkRequestStatus": "menunggu | ditolak | null", // permintaan hubung terakhir dapur pemanggil
  "catalogProductCount": 4,             // produk isVisible = true
  "createdAt", "updatedAt"
}
```

| Method | Path | Siapa | Catatan |
|---|---|---|---|
| GET | `/tengkulak?page&limit&search&area&masterKategoriId&scope&sort` | admin, akuntan, kepala | Dapur: bawaan `scope=dapur_saya`, `scope=semua` untuk semua tengkulak. Superadmin selalu semua. |
| GET | `/tengkulak/areas` | admin, akuntan, kepala | Area operasional unik untuk filter. |
| GET | `/tengkulak/lookup?phone=` | akuntan | Cari di **semua** dapur. `data` berisi entity, atau `null`. |
| POST | `/tengkulak` | akuntan | Otomatis terhubung ke dapur pemanggil. |
| POST | `/tengkulak/:id/link-kitchen` | akuntan | **Mengirim permintaan**, belum menghubungkan. Tengkulak diberi tahu (aplikasi + email) dan harus menyetujui. Tengkulak tanpa akun atau akunnya nonaktif → 400. Permintaan yang masih menunggu tidak dibuat ulang. |
| GET | `/tengkulak/me` | tengkulak | Profil tengkulak yang login. |
| PATCH | `/tengkulak/me` | tengkulak | Ubah profil sendiri (field sama dengan `POST /tengkulak` tanpa `createAccount`, semua opsional). Nama & email akun login ikut berubah. **Dapur tidak bisa mengubah data tengkulak**, juga lewat `PATCH /users/:id` (403, kecuali Superadmin). |
| GET | `/tengkulak/me/link-requests` | tengkulak | Permintaan hubung, yang `menunggu` paling atas. Item: `{ id, status: "menunggu" \| "diterima" \| "ditolak", kitchen: { id, name, address }, requestedByName, createdAt, respondedAt }`. |
| PATCH | `/tengkulak/me/link-requests/:id/accept` | tengkulak | Tengkulak terhubung ke dapur peminta. Permintaan yang sudah dijawab → 400. |
| PATCH | `/tengkulak/me/link-requests/:id/reject` | tengkulak | Dapur boleh mengirim permintaan lagi setelah ditolak. |

`POST /tengkulak` body:
```jsonc
{ "name", "businessType", "phone": "10–12 digit", "postalCode": "5 digit", "address", "email": "opsional", "createAccount": false }
```
- `phone` unik global. Kalau sudah ada, tolak dengan pesan: "Nomor HP sudah terdaftar. Gunakan tombol Hubungkan di atas."
- `createAccount: true` mewajibkan `email`. Backend membuat user role `tengkulak` (status `menunggu_aktivasi`) di dapur pemanggil dan mengirim email aktivasi.

---

## 6. Produk — baru

Entity:
```jsonc
{
  "id", "name", "description": "string | null",
  "masterKategoriId", "masterKategoriName", "masterKategoriIcon",
  "masterSatuanId", "masterSatuanName", "masterSatuanSymbol", "masterSatuanType": "baku" | "turunan",
  "gramPerUnit": 250,              // null kalau satuan baku
  "price": 3500, "stock": 120, "isVisible": true,
  "photos": [{ "id", "url" }],     // url presigned, siap untuk <img>
  "tengkulakId", "tengkulakName", "tengkulakAddress",
  "createdAt", "updatedAt"
}
```

| Method | Path | Siapa | Catatan |
|---|---|---|---|
| GET | `/products/mine?page&limit` | tengkulak | Produk milik tengkulak yang login. |
| POST | `/products` | tengkulak | Body di bawah. |
| PATCH | `/products/:id/visibility` | tengkulak (pemilik) | `{ "isVisible": boolean }`, mengembalikan entity. |
| POST | `/products/:id/stock` | tengkulak (pemilik) | `{ "quantity": int > 0 }`, menambah stok dan mengembalikan entity. |
| GET | `/catalog?page&limit&search&masterKategoriId&onlyMyKitchen` | akuntan, kepala | Hanya `isVisible = true`, dari semua tengkulak. `search` cocokkan nama produk, nama kategori, dan deskripsi. `onlyMyKitchen=true` membatasi ke tengkulak yang terhubung ke dapur pemanggil. |

`POST /products` body:
```jsonc
{
  "name", "masterKategoriId", "masterSatuanId",
  "gramPerUnit": 250,              // wajib > 0 kalau satuan turunan, abaikan kalau baku
  "price": "> 0", "stock": "int >= 0", "description": "opsional", "isVisible": true,
  "photoFileIds": ["uuid"]         // maks. 3, id dari POST /files yang sudah ada
}
```
Frontend meng-upload foto lewat `POST /files` (endpoint yang sudah ada) satu per satu sebelum membuat produk. Validasi foto: JPG/PNG, maks. 2 MB, maks. 3. Catatan: storage RustFS harus dikonfigurasi supaya upload jalan.

---

## 7. Pesanan (`/orders`) — baru

Entity:
```jsonc
{
  "id", "orderNumber": "PO-2610-001",
  "status": "menunggu" | "diproses" | "dikirim" | "selesai" | "ditolak",
  "kitchenId", "kitchenName", "tengkulakId", "tengkulakName",
  "productId", "productName", "satuanSymbol",
  "quantity": 30, "unitPrice": 3500, "totalPrice": 105000,
  "deliveryDate": "2026-10-21", "note": "string | null", "rejectionReason": "string | null",
  "createdAt", "updatedAt"
}
```

| Method | Path | Siapa | Transisi |
|---|---|---|---|
| GET | `/orders?page&limit` | akuntan, kepala, tengkulak | Dapur melihat pesanan dapurnya, tengkulak melihat pesanan masuk untuknya. Terbaru dulu. **Superadmin ditolak.** |
| POST | `/orders` | akuntan | Buat pesanan dengan status `menunggu`. |
| PATCH | `/orders/:id/accept` | tengkulak (penerima) | `menunggu` → `diproses` |
| PATCH | `/orders/:id/reject` | tengkulak (penerima) | `menunggu` → `ditolak`, body `{ "reason": "wajib" }`, stok dikembalikan. |
| PATCH | `/orders/:id/ship` | tengkulak (penerima) | `diproses` → `dikirim` |
| PATCH | `/orders/:id/complete` | akuntan (dapur pemesan) | `dikirim` → `selesai` |

`POST /orders` body:
```jsonc
{ "productId": "uuid", "quantity": "int > 0", "deliveryDate": "YYYY-MM-DD, >= hari ini", "note": "opsional" }
```
- Dapur diambil dari Akuntan Dapur yang login.
- `unitPrice` dikunci dari harga produk saat itu.
- Tolak kalau `quantity > stock` atau produk tidak `isVisible`.
- **Stok langsung berkurang** saat pesanan dibuat dan dikembalikan saat ditolak. Kerjakan dalam transaksi supaya stok tidak minus kalau ada pesanan bersamaan.

Semua aksi transisi mengembalikan entity terbaru. Transisi yang tidak valid untuk status saat ini ditolak (400).

---

## Asumsi dari mockup yang masih perlu divalidasi

- Akuntan Dapur hanya bisa menambah/mengubah akun di dapurnya. Hapus akun dan pindah dapur hanya oleh Superadmin.
- Akun Kepala/Akuntan yang belum punya dapur bisa login, tapi hanya melihat pesan "belum ditugaskan".
- Mockup mengasumsikan satu akun satu role, padahal backend sekarang many-to-many. Frontend menampilkan semua role, dan untuk form edit memakai role pertama.
- Superadmin tidak punya menu Pesanan dan tidak bisa melihat transaksi antara dapur dan tengkulak.
