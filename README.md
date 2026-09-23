# Template Frontend — React + Vite

Template frontend siap-clone untuk project baru: auth lengkap (login, signup, refresh token otomatis, single-login enforcement, idle auto-logout), dashboard dengan sidebar berbeda per role, dan pola kerja standar (`service` → `model` → `react-query hook`) yang gampang diikuti.

Pasangannya adalah backend [`template-backend-nestjs`](https://github.com/farhanandani/template-backend-nestjs) — dua-duanya harus jalan bareng.

## Tech Stack

- [React 19](https://react.dev) + [TypeScript](https://www.typescriptlang.org) + [Vite](https://vite.dev)
- [Tailwind CSS 4](https://tailwindcss.com) — util class dasar (`flex`, `p-4`, dst), keputusan layout mobile/desktop pakai `useIsMobile()` di JS, bukan breakpoint class
- [antd 6](https://ant.design) + `@ant-design/icons` — tema warna terpusat di `src/lib/theme.ts`
- [TanStack Query 5](https://tanstack.com/query) — data fetching & cache
- [Zustand](https://zustand-demo.pmnd.rs) — global state (sesi auth)
- [Zod 4](https://zod.dev) — validasi & tipe skema payload/response
- [axios](https://axios-http.com) — HTTP client, satu instance di `src/lib/request.ts`
- [react-router-dom 7](https://reactrouter.com) — routing (mode deklaratif)

## Prasyarat

- Node.js >= 20
- [Yarn](https://yarnpkg.com)
- Backend [`template-backend-nestjs`](https://github.com/farhanandani/template-backend-nestjs) sudah jalan (lihat langkah 1 di bawah) — frontend ini tidak bisa dipakai tanpa backend-nya nyala.

## Getting Started

### 1. Clone & jalankan backend

Clone di folder terpisah (di luar folder frontend ini):

```bash
git clone https://github.com/farhanandani/template-backend-nestjs.git be-template
cd be-template
pnpm install
```

Siapkan database kosong, lalu:

```bash
cp .env.example .env
```

Edit `.env` — **dua nilai ini wajib disesuaikan** supaya nyambung ke frontend template ini (bedakan dari default di `.env.example` backend):

```env
PORT=3060
CORS_ORIGIN=http://localhost:4040
```

Isi sisa `.env` (koneksi database, `ACCESS_TOKEN_SECRET`, `REFRESH_TOKEN_SECRET`, dst) — detail lengkap ada di README backend-nya. Lalu jalankan migration, seed, dan start:

```bash
npx mikro-orm migration:up
npx mikro-orm seeder:run
pnpm start:dev
```

Backend sekarang jalan di `http://localhost:3060`, dengan satu user contoh siap pakai:

```
email:    demo@example.com
password: password123
```

### 2. Clone frontend ini

```bash
git clone <url-repo-frontend-ini> nama-project-baru
cd nama-project-baru
```

### 3. Install dependency

```bash
yarn install
```

### 4. Konfigurasi environment variable

```bash
cp .env.example .env
```

Default-nya sudah cocok kalau backend dijalankan sesuai langkah 1 di atas:

```env
VITE_API_BASE_URL=http://localhost:3060
```

### 5. Jalankan dev server

```bash
yarn dev
```

Buka `http://localhost:4040` — otomatis redirect ke `/home`. Klik **Login**, pakai kredensial demo di atas.

## Available Scripts

| Script | Keterangan |
| --- | --- |
| `yarn dev` | Jalankan dev server (`http://localhost:4040`) |
| `yarn build` | Type-check (`tsc -b`) lalu build ke `dist/` |
| `yarn tsc -b` | Type-check saja, tanpa build |
| `yarn lint` | Lint (ESLint) |
| `yarn preview` | Preview hasil build |

## Struktur Project

```
src/
  routes/           # router.tsx + route guard (ProtectedRoute, GuestRoute, RoleRoute)
  layouts/          # PublicLayout (header+footer), DashboardLayout (sidebar)
  pages/<module>/    # satu folder per halaman — <Module>Page.tsx (JSX) + useForm.ts (logic & panggil hook)
  components/layout/ # Header, Footer, Sidebar
  store/            # useAuthStore (zustand, persist ke localStorage)
  lib/              # env.ts, request.ts (axios + interceptor auto-refresh), api-envelope.ts, theme.ts
  react-query/      # useHook.ts (wrapper generic useQuery/useMutation), handle-error.ts, use<Fitur>.ts (hook per fitur)
  service/<nama>/    # index.ts (fetch mentah) + model.ts (skema zod)
  hooks/            # useMessage (antd message), useIsMobile, useSessionWatcher (refresh & idle-logout otomatis)
```

**Pola nambah fitur CRUD baru** (contoh: `pages/user/`): buat `service/<nama>/model.ts` (skema zod) + `index.ts` (fetch), lalu `react-query/use<Nama>.ts` (hook query/mutation), lalu `pages/<nama>/useForm.ts` (state + panggil hook) dan `pages/<nama>/<Nama>Page.tsx` (JSX saja).

## Fitur Auth

- Login → simpan token → auto-refresh saat ada aktivitas (mouse/keyboard) kalau access token sudah berumur ≥ 10 menit.
- Idle 15 menit tanpa aktivitas → otomatis logout.
- Login di device lain → sesi lama otomatis ke-invalidasi (single-login), device lama dapat pesan & diarahkan ke `/login`.
- Halaman publik (`/home`, `/login`, `/signup`) otomatis redirect ke `/dashboard` kalau sudah login, dan sebaliknya.
- Role `admin` dapat menu **User Management**; role `user` cuma dapat **Dashboard**. Akses langsung ke URL yang tidak sesuai role → halaman 403.

## Troubleshooting

- **Error CORS di console browser** → pastikan `CORS_ORIGIN` di `.env` backend persis `http://localhost:4040` (tanpa trailing slash), lalu restart backend.
- **Login gagal / network error** → pastikan backend jalan di port yang sama dengan `VITE_API_BASE_URL` di `.env` frontend (default berdua sudah `3060`).
- **401 terus setelah beberapa saat** → wajar kalau idle 15 menit (auto-logout) atau login ulang di tab/device lain (single-login).
