# Arsitektur PanenHub Frontend

Dokumen ini menjelaskan **cara aplikasi ini disusun dan mengapa**: lapisan kode, kontrak dengan backend, alur bisnis, serta aturan peran. Untuk cara menjalankan project, lihat `README.md`; untuk panduan ringkas saat memakai Claude Code, lihat `CLAUDE.md`.

Terakhir diperbarui: 31 Oktober 2026.

---

## 1. Gambaran umum

PanenHub menghubungkan **dapur** (dapur umum/katering: Akuntan Dapur dan Kepala Dapur) dengan **tengkulak** (penyedia hasil panen), di bawah pengawasan **Superadmin**. Aktivitasnya: master data, katalog produk, pesanan, permintaan kebutuhan (*open tender*), sengketa pesanan, laporan, dan notifikasi.

| Hal | Keterangan |
| --- | --- |
| Jenis aplikasi | SPA (client-side rendering), tanpa SSR |
| Stack | React 19, TypeScript, Vite 8, antd 6, Tailwind 4, TanStack Query 5, Zustand, Zod 4, axios, react-router-dom 7 |
| Backend | NestJS `api-panenhub` (repo terpisah, lokal di `../dtpl-backend`), satu-satunya sumber data |
| Autentikasi | JWT access + refresh token, disimpan di localStorage |
| Bahasa | Seluruh UI, komentar kode, dan pesan commit memakai Bahasa Indonesia |

Tidak ada state server di frontend selain cache TanStack Query dan sesi auth: **semua aturan bisnis ditegakkan backend**, frontend menegakkan ulang sebagian (peran, validasi form, state tombol) hanya demi pengalaman pakai.

---

## 2. Lapisan dan alur data

Setiap fitur melewati empat lapisan yang sama, dengan satu arah ketergantungan:

```mermaid
flowchart LR
  P["pages/&lt;fitur&gt;/<br/>&lt;Fitur&gt;Page.tsx<br/>(JSX saja)"]
  F["pages/&lt;fitur&gt;/<br/>useForm.ts<br/>(state + handler)"]
  Q["react-query/<br/>use&lt;Fitur&gt;.ts<br/>(query & mutation)"]
  S["service/&lt;fitur&gt;/<br/>index.ts<br/>(panggilan HTTP)"]
  M["service/&lt;fitur&gt;/<br/>model.ts<br/>(skema zod)"]
  R["lib/request.ts<br/>(axios + interceptor)"]
  B(["Backend<br/>api-panenhub"])

  P --> F --> Q --> S --> R --> B
  S -.->|parse payload &amp; response| M
  Q -.->|tipe| M
  F -.->|tipe| M
```

Aturan yang dijaga:

- **Komponen halaman tidak pernah memanggil `api` atau `service` langsung.** Jalurnya selalu lewat hook react-query.
- **`useForm.ts` memegang semua state, mutation, dan handler**; `<Fitur>Page.tsx` hanya merakit JSX dari nilai yang dikembalikan `useForm()`. Pemisahan ini membuat halaman besar (mis. `pages/order/OrderPage.tsx`, ±390 baris JSX) tetap bisa dibaca dan logikanya bisa dibaca terpisah dalam ±90 baris.
- **Impor relatif**, tanpa path alias. `verbatimModuleSyntax` aktif, jadi impor tipe wajib `import type`.

### Struktur folder

| Folder | Isi |
| --- | --- |
| `src/service/<fitur>/` | `model.ts` (skema zod + tipe) dan `index.ts` (objek `<fitur>Service` berisi panggilan HTTP) |
| `src/react-query/` | `useHook.ts` (pembungkus generik), `handle-error.ts`, dan satu `use<Fitur>.ts` per fitur |
| `src/pages/<fitur>/` | `useForm.ts` + `<Fitur>Page.tsx`, plus modal/drawer khusus halaman itu |
| `src/routes/` | `router.tsx` dan komponen penjaga rute |
| `src/layouts/` | `DashboardLayout` (sidebar / shell HP), `PublicLayout` (nonaktif) |
| `src/components/` | Komponen lintas halaman; subfolder per domain (`stock/`, `notification/`, `permintaan/`, `layout/`, `login-scene/`) |
| `src/hooks/` | `useRole`, `useIsMobile`, `useMessage`, `useSessionWatcher`, `useDebouncedValue` |
| `src/lib/` | `env`, `request`, `api-envelope`, `theme`, `labels`, `format`, `guide`, `notification` |
| `src/store/` | `useAuthStore` (satu-satunya global state di luar cache query) |

---

## 3. Kontrak dengan backend

Konvensi ini berlaku untuk **semua** endpoint; `lib/api-envelope.ts` memuat tipenya.

- **Semua respons dibungkus** `{ status, message, data }`. Service mengembalikan `data` saja.
- **List berpaginasi** mengembalikan `data: { items: [...], meta: { total, page, limit, totalPages } }`. Beberapa list menambahkan `summary` (mis. `permintaan` mengirim jumlah per status untuk dapur, `null` untuk tengkulak).
- **Field camelCase, id berupa UUID string, relasi dikirim *flattened*** — mis. produk membawa `masterKategoriName` dan `masterSatuanSymbol`, bukan objek kategori/satuan lengkap. Ini menghemat permintaan tapi berarti nama relasi bisa basi; halaman tidak menggabungkan data sendiri.
- **Kolom desimal bisa datang sebagai string** dari database, jadi field uang dibungkus `z.coerce.number()` (lihat `const money` di `service/dispute/model.ts` dan `correctionAmount`/`finalPrice` di `service/order/model.ts`).
- **Pesan error ditampilkan apa adanya** ke pengguna, jadi teksnya sudah Bahasa Indonesia dari backend. `getErrorMessage` di `react-query/handle-error.ts` meratakan bentuk error NestJS (string, array, atau objek bersarang) dan menimpa dua kasus khusus: kegagalan jaringan ("Tidak bisa terhubung ke server...") dan HTTP 429 (pesan rate limit yang ramah, bukan teks mentah `ThrottlerException`).

### Skema zod sebagai sumber kebenaran

Setiap service memvalidasi **dua arah**: `parse()` payload sebelum dikirim, dan `parse()` `data` yang diterima. Konsekuensinya penting untuk cara kerja tim:

- Perubahan kontrak backend muncul sebagai **error zod yang jelas**, bukan `undefined` yang menyebar ke komponen.
- `model.ts` adalah tempat aturan domain didokumentasikan (lihat komentar di `service/product/model.ts` soal `stock` vs `catalogStock` vs `availableStock`).
- `docs/api-kontrak-mockup.md` mencatat endpoint/field yang dipakai frontend tapi belum ada di backend. Dokumen itu **menunjuk skema zod sebagai sumber kebenaran**; kalau backend berubah, perbarui skema dan dokumen itu bersamaan.

### Peta endpoint

| Service | Endpoint |
| --- | --- |
| `auth` | `POST /auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/activate`; `GET /auth/action-login` (profil + roles + kitchens) |
| `user` | `GET/POST /users`, `PATCH /users/:id`, `DELETE /users/:id`, `PATCH /users/:id/status`, `POST /users/:id/resend-activation` |
| `kitchen` | `GET/POST /kitchen`, `PATCH`/`DELETE /kitchen/:id`, `GET /kitchen/available-kepala-dapur` |
| `master-satuan` · `master-kategori` · `master-sub-kategori` | CRUD standar `GET/POST`, `PATCH /:id`, `DELETE /:id` |
| `product` | `GET /products/mine`, `GET /catalog`, `GET /catalog/:id`, `POST /products`, `PATCH /products/:id`, `PATCH /products/:id/visibility`, `POST /products/:id/stock`, `PATCH /products/:id/low-stock-threshold`, `PATCH /products/:id/catalog-stock`, `GET /products/:id/stock-history` |
| `order` | `GET /orders`, `GET /orders/:id` (+ timeline), `POST /orders`, `PATCH /orders/:id/accept`·`reject`·`ship`·`complete` |
| `permintaan` | `GET/POST /permintaan`, `GET`/`PATCH /permintaan/:id`, `PATCH /permintaan/:id/cancel`, `GET /permintaan/:id/penawaran`, `PATCH /permintaan/:id/penawaran/:penawaranId/select` |
| `penawaran` | `GET /penawaran` (milik sendiri), `POST /penawaran`, `PATCH /penawaran/:id`, `PATCH /penawaran/:id/withdraw` |
| `dispute` | `GET /disputes`, `GET /disputes/:id`, `POST /disputes`, `POST /disputes/:id/messages`, `POST /disputes/:id/proposals`, `PATCH /disputes/:id/proposals/:entryId/approve`·`reject`, `PATCH /disputes/:id/escalate`, `PATCH /disputes/:id/decide` |
| `tengkulak` | `GET /tengkulak`, `GET /tengkulak/areas`, `GET /tengkulak/lookup?phone=`, `POST /tengkulak`, `POST /tengkulak/:id/link-kitchen`, `GET`/`PATCH /tengkulak/me`, `GET /tengkulak/me/link-requests`, `PATCH /tengkulak/me/link-requests/:id/accept|reject` |
| `notification` | `GET /notifications`, `GET /notifications/unread-count`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all` |
| `dashboard` · `report` | `GET /dashboard`, `GET /reports` — keduanya hanya menerima `startDate`/`endDate`; sudut pandang (pembelian untuk dapur, penjualan untuk tengkulak) ditentukan backend dari peran pemanggil |
| `file` | `POST /files` (multipart), `GET /files`, `DELETE /files/:id` — dipakai untuk foto produk (maks. 3 foto, 2 MB masing-masing) |

---

## 4. Autentikasi dan sesi

```mermaid
sequenceDiagram
  participant U as Pengguna
  participant L as LoginPage
  participant A as useLogin
  participant S as useAuthStore
  participant B as Backend

  U->>L: email + password
  L->>A: mutate()
  A->>B: POST /auth/login
  B-->>A: accessToken + refreshToken
  A->>S: setTokens()
  A->>B: GET /auth/action-login
  B-->>A: profil + roles[] + kitchens[]
  A->>S: setSession(tokens, user)
  A->>L: navigate(homePathFor(roles))
```

Login sengaja dua langkah: token disimpan lebih dulu supaya `GET /auth/action-login` ikut membawa `Authorization` lewat interceptor, baru profilnya melengkapi sesi.

**Penyimpanan sesi** — `store/useAuthStore.ts`, Zustand + `persist` pada key localStorage `auth-storage`. Isinya token, `accessTokenIssuedAt`, dan user (`roles[]`, `kitchens[]`). Ada listener event `storage`: kalau tab lain menulis token baru, tab ini **merehidrasi store** alih-alih ikut me-refresh dengan token lama.

**Refresh token** — `lib/request.ts`:

- Interceptor request menempelkan `Authorization: Bearer <accessToken>`.
- Interceptor response menangkap 401, menandai request dengan `_retry`, me-refresh, lalu mengulang request sekali. `/auth/refresh` dan `/auth/login` dikecualikan agar tidak berputar.
- Satu variabel `refreshPromise` di level modul membuat **beberapa 401 bersamaan berbagi satu panggilan refresh**, bukan menembakkan refresh berkali-kali (yang justru saling membatalkan karena backend merotasi refresh token).
- Refresh gagal → sesi dibersihkan dan browser dialihkan keras ke `/login`.

**Dua sebab logout, dua pesan** — `classifyAuthError` di `react-query/handle-error.ts` membedakan refresh token yang memang kedaluwarsa (pesan backend memuat kata "kedaluwarsa") dari **sesi yang direbut login di perangkat lain** (401 tanpa kata itu, karena hash refresh token di database sudah diganti). Yang pertama berpesan "Sesi Anda telah berakhir", yang kedua "Akun Anda login di perangkat lain".

**Pengawas sesi** — `hooks/useSessionWatcher.ts`, dipasang satu kali di `routes/RootLayout.tsx`. Mendengarkan `mousemove`/`keydown`/`click`/`scroll`/`touchstart` dengan throttle 60 detik, lalu: me-refresh access token bila usianya ≥ 10 menit, dan **memaksa logout setelah 15 menit tanpa aktivitas**.

---

## 5. Peran dan otorisasi

Peran: `admin` (Superadmin), `akuntan_dapur`, `kepala_dapur`, `tengkulak`. Satu user bisa memegang **beberapa peran** dan ditugaskan ke **beberapa dapur** (many-to-many di backend), jadi kode tidak pernah mengasumsikan satu peran saja.

`hooks/useRole.ts` adalah satu-satunya tempat peran diterjemahkan jadi kemampuan:

| Yang dikembalikan | Arti |
| --- | --- |
| `myKitchen` | `kitchens[0]` — sah karena Kepala/Akuntan Dapur ditugaskan maksimal satu dapur (tengkulak bisa banyak) |
| `isKepala` | `true` hanya kalau user Kepala Dapur **dan bukan** Akuntan Dapur, sehingga user dengan dua peran tidak terjebak mode baca saja |
| `isDapurRole` | Akuntan atau Kepala Dapur — dipakai untuk menu dan hak baca yang sama |

Aturan yang ditegakkan kode:

- **Superadmin tidak boleh melihat transaksi.** Tidak ada menu Pesanan, Katalog, Laporan, atau Dashboard; satu-satunya jalan Superadmin melihat isi pesanan adalah lewat sengketa yang dieskalasi (`disputeOrderSchema`). Halaman awalnya `/kitchen` (lihat `homePathFor` di `lib/labels.ts`).
- **Kepala Dapur membaca semua yang bisa dibaca Akuntan Dapur, tapi tidak menulis apa pun.** Semua endpoint tulis menolaknya di backend; di UI, tombol aksi disembunyikan berdasarkan `isKepala` dan halaman menampilkan `<ReadOnlyBadge />`.
- **Kepala/Akuntan Dapur yang belum ditugaskan ke dapur** bisa login tapi dihentikan `KitchenAssignedRoute` dengan pesan "belum ditugaskan", sehingga halaman di dalamnya boleh mengasumsikan sebuah dapur selalu ada.

| Area | Superadmin | Akuntan Dapur | Kepala Dapur | Tengkulak |
| --- | :-: | :-: | :-: | :-: |
| Dapur, Master Data | ✅ | — | — | — |
| User Management | semua | dapurnya | baca | — |
| Tengkulak | pantau (baca) | dapurnya | baca | — |
| Katalog, Pesanan | — | ✅ | baca | ✅ (Pesanan Masuk) |
| Permintaan Kebutuhan (tender) | — | ✅ | baca | ✅ (Kebutuhan Dapur) |
| Produk, Stok, Profil tengkulak | — | — | — | ✅ |
| Dashboard, Laporan | — | ✅ | baca | ✅ |
| Sengketa | hanya eskalasi | ✅ | baca | ✅ |
| Notifikasi | — | ✅ | ✅ | ✅ |

### Rute sebagai pohon penjaga

`routes/router.tsx` adalah satu pohon rute bersarang; otorisasi ada di struktur rute, bukan di dalam komponen halaman:

```
RootLayout (useSessionWatcher)
├── GuestRoute                     → / (redirect ke /login), /login, /forgot-password, /reset-password, /activate
├── ProtectedRoute
│   └── DashboardLayout
│       └── KitchenAssignedRoute
│           ├── RoleRoute admin                                   → /kitchen, /master-satuan, /master-kategori, /master-sub-kategori
│           ├── RoleRoute admin+akuntan+kepala                    → /users, /tengkulak
│           ├── RoleRoute akuntan+kepala                          → /katalog, /permintaan-kebutuhan
│           ├── RoleRoute tengkulak                               → /produk, /stok, /permintaan-dapur, /kebutuhan-dapur, /profil
│           ├── RoleRoute akuntan+kepala+tengkulak                → /dashboard, /pesanan, /laporan, /notifikasi
│           └── RoleRoute admin+akuntan+kepala+tengkulak          → /sengketa
└── *                              → NotFoundPage
```

`RoleRoute` menampilkan `ForbiddenPage` **di tempat** (tanpa redirect) supaya URL tetap terlihat dan pengguna paham ia salah masuk. Halaman 403/404 memakai `homeLabelFor`/`homePathFor` agar tombol kembalinya sesuai peran.

Menu sidebar disusun dari tiga daftar (`adminNav`, `dapurNav`, `tengkulakNav`) di `components/layout/Sidebar.tsx`, digabung lalu **dideduplikasi by key** untuk user multi-peran. Lencana angka di menu diambil dari query ringan: sengketa berstatus `eskalasi` (Superadmin) dan permintaan hubung berstatus `menunggu` (tengkulak).

---

## 6. Domain dan alur bisnis

### Master data → produk → katalog

Satuan (`baku` atau `turunan`), kategori, dan sub kategori dikelola Superadmin. Satuan **turunan** (mis. ikat, sisir) mewajibkan produk mengisi `gramPerUnit`, yang dipakai `formatConversion`/`formatEstimatedWeight` untuk menampilkan "1 ikat = 250 g" dan "± 7,5 kg".

Tiga angka stok yang mudah tertukar (lihat komentar di `service/product/model.ts`):

| Field | Arti |
| --- | --- |
| `stock` | Stok gudang tengkulak; bagi dapur di katalog, ini jumlah yang bisa dipesan |
| `catalogStock` | Bagian stok yang ditawarkan di katalog; `null` = seluruh stok. Hanya dikirim ke tengkulak pemilik |
| `availableStock` | `catalogStock ?? stock` — yang benar-benar bisa dipesan dapur. Hanya untuk tengkulak pemilik |

`lowStockThreshold` (`null` = tanpa peringatan) menghidupkan `isLowStock` dan notifikasi `stok_menipis`/`stok_habis`. Stok tidak pernah diubah lewat `PATCH /products/:id`; penambahan selalu lewat `POST /products/:id/stock` agar tercatat di riwayat stok dengan jenis `stok_awal`, `panen`, `pesanan`, atau `pesanan_ditolak`.

Foto produk dua langkah: file diunggah dulu satu per satu ke `POST /files`, lalu id-nya dikirim sebagai `photoFileIds` (urutan array = urutan tampil, maks. 3).

### Pesanan

```mermaid
stateDiagram-v2
  [*] --> menunggu : dapur POST /orders<br/>(stok langsung berkurang)
  menunggu --> diproses : tengkulak accept
  menunggu --> ditolak : tengkulak reject<br/>(stok dikembalikan)
  diproses --> dikirim : tengkulak ship
  dikirim --> selesai : dapur complete<br/>(receivedQuantity + kondisi)
  ditolak --> [*]
  selesai --> [*]
```

Harga **dikunci saat pesanan dibuat** (`unitPrice`, `totalPrice`), jadi perubahan harga produk setelahnya tidak mengubah pesanan berjalan. `GET /orders/:id` menambahkan `timeline` berisi riwayat perubahan status beserta pelakunya. Daftar pesanan dibagi dua tab lewat konstanta `ORDER_VIEW_STATUSES`: `aktif` (`menunggu`, `diproses`, `dikirim`) dan `riwayat` (`selesai`, `ditolak`).

Karena stok ikut berubah saat pesanan dibuat/ditolak, setiap mutation pesanan meng-invalidate `["orders"]` **dan** `["products"]`.

### Sengketa

Hanya bisa dibuka untuk pesanan berstatus `dikirim` atau `selesai`.

```mermaid
stateDiagram-v2
  [*] --> terbuka : dapur/tengkulak POST /disputes
  terbuka --> ditanggapi : pesan atau usulan penyelesaian
  ditanggapi --> ditanggapi : usulan baru<br/>(usulan lama jadi "dibatalkan")
  ditanggapi --> selesai : usulan disetujui pihak lain
  terbuka --> eskalasi : salah satu pihak eskalasi
  ditanggapi --> eskalasi : salah satu pihak eskalasi
  eskalasi --> selesai : Superadmin decide
```

Seluruh percakapan adalah satu array `entries` dengan `kind`: `pesan`, `usulan`, `eskalasi`, `putusan`. `DisputeDetail` membawa `myParty` (`dapur` | `tengkulak` | `superadmin`) — **sudut pandang pemanggil inilah yang menentukan tombol mana yang boleh tampil**, bukan peran mentah dari store.

Aturan tombol di `pages/dispute/DisputeDrawer.tsx`: semua aksi tersedia selama status **bukan** `selesai`; tombol eskalasi disembunyikan kalau sudah `eskalasi`; `decide` hanya untuk Superadmin pada sengketa `eskalasi`; dan sebuah usulan hanya bisa disetujui/ditolak oleh **pihak seberang** selagi `proposalStatus === "menunggu"`. Yang boleh beraksi adalah Akuntan Dapur dan Tengkulak — Kepala Dapur tetap hanya membaca.

Penyelesaian berupa `koreksi_nilai` (dengan `amount`, maksimal sisa nilai pesanan), `retur_ganti`, atau `tidak_dikabulkan`. Koreksi nilai menumpuk di `correctionAmount` pesanan, dan nilai akhir pesanan menjadi `finalPrice = totalPrice - correctionAmount` — karena itu mutation sengketa meng-invalidate `["disputes"]`, `["orders"]`, dan `["notifications"]` sekaligus.

### Permintaan kebutuhan (open tender)

Dipakai saat bahan yang dibutuhkan tidak ada di katalog. Dapur membuka permintaan; semua tengkulak melihatnya di menu "Kebutuhan Dapur" dan mengajukan penawaran.

```mermaid
stateDiagram-v2
  state "Permintaan" as P {
    [*] --> terbuka
    terbuka --> terpenuhi : dapur memilih penawaran<br/>→ pesanan otomatis terbentuk
    terbuka --> dibatalkan : dapur cancel (dengan alasan)
    terbuka --> kedaluwarsa : lewat offerDeadline
  }
  state "Penawaran" as N {
    [*] --> diajukan
    diajukan --> dipilih
    diajukan --> ditolak : permintaan terpenuhi oleh penawaran lain
    diajukan --> ditarik : tengkulak withdraw
  }
```

Catatan alur: `offerDeadline` berlaku **sampai akhir hari** dan harus jatuh antara hari ini dan `neededDate` (`formatDaysLeft` menampilkan "3 hari lagi" / "hari ini" / "sudah lewat"). Penawaran boleh **sebagian** dari jumlah yang diminta, dan produk yang ditawarkan harus bersatuan sama dengan permintaan. Memilih penawaran mengembalikan `{ penawaran, order }` — pesanan baru langsung terbentuk dari penawaran itu, dan pesanan hasil tender membawa `permintaanId`. Satu endpoint list melayani dua sudut pandang: dapur mendapat permintaan dapurnya sendiri plus `offerCount` dan `summary.counts`, tengkulak mendapat seluruh permintaan terbuka plus `myOffer`.

### Relasi dapur–tengkulak

Dapur hanya bisa memesan dari tengkulak yang **terhubung** dengan dapurnya. Jalurnya dua:

1. Akuntan Dapur **membuat** tengkulak baru (`POST /tengkulak`) — backend langsung menghubungkannya ke dapur pembuat; dengan `createAccount: true` sekaligus dibuatkan akun login dan dikirim link aktivasi (email wajib).
2. Akuntan Dapur **mencari tengkulak yang sudah ada** (`GET /tengkulak/lookup?phone=` atau daftar semua tengkulak) lalu mengirim permintaan hubung (`POST /tengkulak/:id/link-kitchen`). Tengkulak menyetujui atau menolaknya di menu "Permintaan Dapur". Field `linkedToMyKitchen` dan `linkRequestStatus` pada tiap tengkulak menandai statusnya dari sudut pandang dapur pemanggil.

### Notifikasi

Tiga belas jenis (`notificationTypeSchema`) mencakup siklus pesanan, peringatan stok, dan sengketa; **teks pesan dirangkai backend** dan ditampilkan apa adanya. Frontend hanya memetakan jenis → ikon/warna dan tujuan klik (`lib/notification.tsx`): peringatan stok ke `/stok`, sengketa ke `/sengketa?order=<id>`, sisanya ke `/pesanan?order=<id>`.

Halaman tujuan membaca query param itu untuk **langsung membuka detail** pesanan/sengketa terkait, lalu membersihkan param dengan `setSearchParams({}, { replace: true })` agar tidak terbuka lagi saat navigasi balik (lihat `pages/order/useForm.ts`).

Belum ada push dari server, jadi lencana lonceng memakai polling 30 detik plus refetch saat tab kembali aktif (`react-query/useNotification.ts`).

### Dashboard dan laporan

Frontend hanya mengirim rentang tanggal; backend menentukan sudut pandang dari peran (`pembelian` untuk dapur, `penjualan` untuk tengkulak). Dashboard mengembalikan ringkasan + pembanding periode sebelumnya, `statusCounts`, tren (granularitas `day`/`month`), produk dan mitra teratas, serta `stockAlerts` (hanya tengkulak). Laporan menghitung ringkasan **dari pesanan selesai saja**; status lain hanya muncul di `statusCounts`.

---

## 7. State dan caching

| Jenis state | Tempatnya |
| --- | --- |
| Data server | Cache TanStack Query (satu `QueryClient` di `App.tsx`) |
| Sesi auth | `useAuthStore` (Zustand + persist) |
| State UI per halaman | `useState`/`Form` antd di dalam `useForm.ts` halaman itu |
| State lintas halaman non-auth | *Tidak ada* — sengaja; kebutuhan seperti ini diselesaikan lewat query param URL |

**Pembungkus query** — `react-query/useHook.ts`:

- `useApiQuery(key, fn, options)` → default `retry: 1`, `staleTime: 30_000`.
- `useApiMutation(fn, options)` → otomatis menampilkan `message.error(getErrorMessage(e))` (matikan dengan `silent: true`) dan `message.success` bila diberi `successMessage`. Callback `onSuccess`/`onError` diteruskan memakai rest args agar tetap cocok dengan tanda tangan versi react-query yang terpasang.

**Konvensi query key** — array yang diawali nama resource: `["orders", params]`, `["orders", "detail", id]`, `["notifications", "unread-count"]`. Karena detail memakai prefix yang sama dengan list, satu `invalidateQueries({ queryKey: ["orders"] })` menyegarkan keduanya.

**Invalidasi lintas resource** ditulis eksplisit sebagai helper di atas file hook, bukan disebar di tiap mutation:

```mermaid
flowchart LR
  OM["mutation pesanan"] --> O["orders"]
  OM --> PR["products"]
  DM["mutation sengketa"] --> D["disputes"]
  DM --> O
  DM --> N["notifications"]
  NM["mutation notifikasi"] --> N
```

Pola "detail menyusul": halaman menampilkan dulu baris dari list, lalu query detail mengisi data tambahan (timeline, entries). Agar tidak menampilkan detail milik baris lain selama transisi, kodenya membandingkan id dulu — `detailQuery.data?.id === detailOrder?.id ? detailQuery.data : undefined`.

---

## 8. Sistem UI

**antd 6 + Tailwind 4 berdampingan lewat urutan layer CSS.** `src/App.css` mendeklarasikan `@layer theme, base, antd, components, utilities`, dan `<StyleProvider layer>` di `App.tsx` menyuntikkan gaya antd ke layer `antd`. Hasilnya: antd menimpa preflight Tailwind, tapi kalah dari utility class. **Jangan mengubah urutan layer ini.**

**Tema "Kebun"** diambil dari ilustrasi halaman login dan didefinisikan **dua kali**: sebagai objek `palette` + `ThemeConfig` antd di `src/lib/theme.ts`, dan sebagai CSS variable + token `@theme` Tailwind di `src/App.css`. Keduanya harus diubah bersamaan. Nama tokennya memakai Bahasa Indonesia: `ladang` (sidebar), `daun` (warna utama), `matahari` (penanda aktif), `embun` (latar), `tanah` (teks sekunder), `tinta` (teks utama), `garis` (border) — tersedia sebagai utility `bg-ladang`, `text-tinta`, `border-garis`, dan seterusnya. Huruf: Nunito untuk judul (`font-display`), Nunito Sans untuk teks.

**Responsif diputuskan di JavaScript, bukan dengan breakpoint class.** `hooks/useIsMobile.ts` (768 px, `matchMedia`) menjadi dasar:

- `DashboardLayout` menukar sidebar dengan `MobileShell` (tab bar bawah; item menu ikut tampil di sana kalau ditandai `tab: true`, dengan `shortLabel` bila labelnya panjang).
- `ResponsiveTable` (`components/ResponsiveTable.tsx`) merender tiap baris antd `Table` sebagai kartu di HP: kolom pertama jadi judul, kolom lain jadi pasangan label–nilai, dan **kolom yang judulnya "Aksi" dipindah ke kaki kartu** — deteksinya berdasarkan teks judul, jadi judul kolom aksi harus tetap "Aksi". Komponen ini juga menangani paginasi server (ada `total` + `current`) maupun lokal.
- Penyesuaian khusus HP lain ada di blok `@media (max-width: 767px)` di `App.css`: `.ph-filters` (baris filter jadi grid dua kolom), `.ph-bottom-nav-space` (ruang untuk tab bar + safe area), target sentuh tombol kecil, dan modal selebar layar.

**Komponen lintas halaman yang membentuk tampilan baku:**

| Komponen | Peran |
| --- | --- |
| `PageHeader` | Judul + subjudul + tombol aksi di setiap halaman; prop `guide` memunculkan tombol "Panduan" |
| `PageGuide` | antd `Tour` langkah demi langkah; menyasar elemen lewat atribut `data-guide="<key>"`, dengan `guideFirst(index, key)` dari `lib/guide.ts` untuk menandai baris/kartu pertama. Langkah yang elemennya tidak ada (mis. tabel kosong) tampil di tengah layar |
| `ResponsiveTable` | Tabel desktop ⇄ kartu HP (di atas) |
| `ReadOnlyBadge` | Penanda "Mode baca saja (Kepala Dapur)" |
| `StockStatusTag`, `AddStockModal`, `CatalogStockModal`, `ProductThumb` | Komponen domain stok/produk yang dipakai beberapa halaman |
| `NotificationBell`, `NotificationItem` | Lonceng (sidebar & shell HP) dan satu baris notifikasi |

**Label dan format dipusatkan**, jangan diformat di tempat: `lib/labels.ts` memegang semua label dan warna tag antd untuk peran, status pesanan, permintaan, penawaran, sengketa, dan pergerakan stok (plus `homePathFor`/`homeLabelFor` dan aturan kata sandi); `lib/format.ts` memegang format `id-ID` untuk rupiah, angka, tanggal, waktu relatif, dan konversi satuan. antd dikonfigurasi `locale={idID}` dan dayjs `locale("id")`, jadi DatePicker dan teks komponen ikut Bahasa Indonesia.

---

## 9. Build dan konfigurasi

- **Vite 8** dengan `@vitejs/plugin-react`, `@tailwindcss/vite`, dan **React Compiler** (`babel-plugin-react-compiler` lewat `@rolldown/plugin-babel`). Karena compiler aktif, **jangan menambah `useMemo`/`useCallback`/`memo` demi performa**.
- Dev server dipaku di port **4049** (`strictPort: true`) — backend harus mengizinkan origin itu di `CORS_ORIGIN`.
- Satu-satunya variabel environment: `VITE_API_BASE_URL`, dibaca lewat `lib/env.ts`. `.env` yang ter-commit menunjuk ke **production**; baris lokal (`http://localhost:3049`) tersedia dalam komentar.
- **TypeScript ketat pada hal yang mudah terlewat**: `noUnusedLocals`, `noUnusedParameters`, `erasableSyntaxOnly`, `verbatimModuleSyntax`, `noFallthroughCasesInSwitch`. `yarn tsc -b` adalah pemeriksaan tercepat sebelum commit.
- **Belum ada test otomatis** di repo ini (tidak ada vitest/jest maupun berkas test). Jaring pengamannya: `yarn tsc -b`, `yarn lint`, validasi zod saat runtime, dan skenario manual di `PANDUAN-UJI-ALUR.md`.

---

## 10. Konvensi dan catatan

- **Bahasa Indonesia** untuk teks UI, komentar kode, dan pesan commit. Komentar dipakai untuk menjelaskan *aturan bisnis* dan *kenapa*, bukan mengulang kode.
- **Fitur yang dinonaktifkan dikomentari, tidak dihapus**, dengan alasannya — landing page, signup, Settings, dan Files di `routes/router.tsx` serta `components/layout/Sidebar.tsx`. Pertahankan gaya ini supaya fitur mudah dihidupkan lagi.
- **Dokumen pendamping**: `docs/api-kontrak-mockup.md` (kontrak endpoint yang belum ada di backend — selalu sinkronkan dengan skema zod) dan `PANDUAN-UJI-ALUR.md` (skrip uji manual per peran, bersifat sementara).
- **Git**: conventional commit dengan subjek Bahasa Indonesia dan scope per modul, sering menyertakan id kartu (`SCM#37`). Pengembangan di branch per orang (`rauzan/dev`, `nabillah/dev`, `maharani/dev`, `chia/dev`) lalu di-merge ke `main` lewat pull request.
- **Catatan warisan template**: repo ini berawal dari `template-frontend-react-vite`, sehingga `package.json` masih bernama demikian dan sebagian `README.md` masih menjelaskan template itu (termasuk port 4040 dan backend `template-backend-nestjs` yang sudah tidak dipakai). Kalau README dan kode berbeda, **kode yang benar**. Sisa template yang belum terpakai: `pages/files/*`, `pages/settings/*`, `pages/home`, `pages/signup`, dan `service/file` (yang kini dipakai ulang untuk foto produk).
