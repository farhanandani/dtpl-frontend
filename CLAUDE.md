# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**PanenHub** — supply-chain app connecting communal kitchens (*dapur*) with produce suppliers (*tengkulak*): master data, catalog, orders, open-tender requests, disputes, reports, notifications.

The repo started life as the generic `template-frontend-react-vite`, so `package.json`'s name and most of `README.md` still describe that template. Where README and code disagree, **code wins** — notably the dev port (vite: `4049`, README: `4040`) and the backend (`api-panenhub`, not `template-backend-nestjs`).

All user-facing copy, code comments, and commit messages are in **Bahasa Indonesia**. Keep writing them that way.

## Commands

| Command | Purpose |
| --- | --- |
| `yarn dev` | Dev server on `http://localhost:4049` (`strictPort`, so it fails rather than shifting ports) |
| `yarn tsc -b` | Type-check only — the fastest full-correctness check |
| `yarn build` | `tsc -b` then `vite build` → `dist/` |
| `yarn lint` | ESLint (flat config, `dist` ignored) |
| `yarn preview` | Serve the built `dist/` |

There is **no test runner configured** — no vitest/jest, no test files. Verify changes with `yarn tsc -b`, `yarn lint`, and the browser.

Package manager is **yarn** (`yarn.lock`). Node >= 20.

### Backend

`.env` → `VITE_API_BASE_URL`. The committed `.env` points at **production** (`https://api-panenhub.digivow.com`); a commented line switches to `http://localhost:3049`. The NestJS backend repo lives at `../dtpl-backend`. For local work, make sure the backend's `CORS_ORIGIN` is exactly `http://localhost:4049`.

## Feature layering

Every feature follows the same four-layer chain; add a new one in this order:

1. `src/service/<fitur>/model.ts` — **zod schemas are the source of truth** for payloads/responses, plus inferred types, status enums, and label-grouping constants (e.g. `ORDER_VIEW_STATUSES`).
2. `src/service/<fitur>/index.ts` — a `<fitur>Service` object of raw `api.*` calls. Every call unwraps the `{ status, message, data }` envelope (`ApiSuccess<T>` in `lib/api-envelope.ts`) and `.parse()`s both the outgoing payload and the incoming `data`. A backend contract drift therefore surfaces as a zod error, not a silent `undefined`.
3. `src/react-query/use<Fitur>.ts` — query/mutation hooks built on `useApiQuery`/`useApiMutation` from `react-query/useHook.ts`. Query keys are arrays prefixed by the resource (`["orders", params]`) so `invalidateQueries({ queryKey: ["orders"] })` catches lists and details together. Mutations that affect other resources invalidate them explicitly (e.g. ordering mutates stock → invalidate `["products"]` too).
4. `src/pages/<fitur>/useForm.ts` + `<Fitur>Page.tsx` — **all state, mutations, and handlers live in `useForm.ts`; the page component is JSX that destructures it.** Keep that split; don't inline `useState`/mutation calls into the page. (A few older pages use `pages/<fitur>/index.tsx` instead; new pages follow the `useForm.ts` convention.)

`useApiQuery` defaults to `retry: 1`, `staleTime: 30_000`. `useApiMutation` shows an antd error message automatically via `getErrorMessage` (pass `silent: true` to suppress) and a success toast when you pass `successMessage`. Backend error text is Indonesian and displayed verbatim, so don't re-wrap it.

Imports are **relative** — there are no path aliases. `verbatimModuleSyntax` is on, so type-only imports must use `import type`. `noUnusedLocals`/`noUnusedParameters` are on, so dead bindings break the build.

## Auth & session

- `store/useAuthStore.ts` — zustand + `persist` under localStorage key `auth-storage`. Holds tokens, `accessTokenIssuedAt`, and the user (with `roles[]` and `kitchens[]`). A `storage` event listener rehydrates the store so a token refreshed in one tab is picked up by the others instead of each tab refreshing with a stale token.
- `lib/request.ts` — single axios instance. Request interceptor attaches the bearer token; response interceptor retries a 401 once after refreshing, with a module-level `refreshPromise` so concurrent 401s share one refresh. `/auth/refresh` and `/auth/login` are excluded. A failed refresh clears the session and hard-navigates to `/login`.
- `react-query/handle-error.ts` — `getErrorMessage` flattens NestJS error shapes (and special-cases network failures and 429). `classifyAuthError` distinguishes an expired refresh token (message contains "kedaluwarsa") from being **kicked out by a login elsewhere** (single-login enforcement), which drives different logout messages.
- `hooks/useSessionWatcher.ts`, mounted once in `routes/RootLayout.tsx` — throttled activity listeners refresh the access token once it is ≥10 min old and force logout after 15 min idle.

## Routing & roles

`routes/router.tsx` is one nested-guard tree: `RootLayout` → `GuestRoute` (public) or `ProtectedRoute` → `DashboardLayout` → `KitchenAssignedRoute` → `RoleRoute allow={[...]}` → pages. Add new screens inside the `RoleRoute` block whose `allow` list matches, rather than role-checking inside the page.

Roles (`Role` in `store/useAuthStore.ts`): `admin` (Superadmin), `akuntan_dapur`, `kepala_dapur`, `tengkulak`. Rules the code encodes:

- **Superadmin never sees transactions** — no orders, catalog, or dashboard; only kitchens, tengkulak, master data, users, and escalated disputes. Its post-login landing page is `/kitchen` (see `homePathFor` in `lib/labels.ts`).
- **Kepala Dapur reads everything Akuntan Dapur can read, but writes nothing.** `useRole()` returns `isKepala` already excluding users who are also `akuntan_dapur`; gate write affordances on it and render `<ReadOnlyBadge />`.
- Users have **many roles and many kitchens**. `useRole().myKitchen` is `kitchens[0]` — valid because a Kepala/Akuntan Dapur is assigned at most one kitchen; a tengkulak can have several.
- `KitchenAssignedRoute` shows a "belum ditugaskan ke dapur" notice for kitchen staff with no kitchen yet, so those pages can assume a kitchen exists.
- `RoleRoute` renders `ForbiddenPage` inline (no redirect) when the role doesn't match.

The public landing page lives in `pages/landing/` (`/`, `/cara-kerja`, `/untuk-dapur-dan-tengkulak`), outside `GuestRoute` so logged-in users can open it too. Its catalog marquee reads `GET /catalog/public` (no auth; excluded from the 401-refresh redirect in `lib/request.ts`). Product cards link to `/katalog?produk=<id>` — or `/login?next=...` when logged out; `postLoginPathFor` in `lib/labels.ts` validates `next`.

Features that were switched off (signup, settings, files) are **commented out rather than deleted** in `router.tsx` and `Sidebar.tsx`, with a note why. Preserve that style when disabling something.

## UI conventions

- **antd 6 + Tailwind 4 coexist by CSS layer order**, declared in `src/App.css`: `@layer theme, base, antd, components, utilities`, with antd's styles injected into the `antd` layer by `<StyleProvider layer>` in `App.tsx`. antd therefore overrides Tailwind preflight but loses to utility classes. Don't reorder those layers.
- **The "Kebun" palette is defined twice** — as the `palette` object + antd `ThemeConfig` in `src/lib/theme.ts` and as CSS variables + `@theme` tokens in `src/App.css`. Change both together. Tailwind color utilities use the Indonesian token names (`text-tinta`, `border-garis`, `bg-embun`, `text-tanah`).
- **Mobile/desktop branching happens in JS via `useIsMobile()` (768px), not responsive classes.** `DashboardLayout` swaps the sidebar for `MobileShell` (bottom tab bar; nav items opt in with `tab: true`), and `ResponsiveTable` re-renders each antd table row as a card on phones — it finds the action column by the title text `"Aksi"` and puts it in the card footer, so keep that column title. Mobile-only CSS tweaks live in the `@media (max-width: 767px)` block in `App.css` (`.ph-filters` for filter rows, `.ph-bottom-nav-space` for tab-bar clearance).
- Every page uses `<PageHeader title subtitle actions guide />`. The `guide` prop feeds `PageGuide`, an antd `Tour` that targets elements by `data-guide="<key>"`; mark the first row/card of a list with `guideFirst(index, key)` from `lib/guide.ts`.
- Status/role **labels and antd tag colors are centralized in `src/lib/labels.ts`**; `id-ID` number, currency, date, relative-time, and unit-conversion helpers in `src/lib/format.ts`. Reuse them instead of formatting inline. antd is locale-configured to `id_ID` and dayjs to `id`.
- The **React Compiler** is enabled (`babel-plugin-react-compiler` via `@rolldown/plugin-babel` in `vite.config.ts`), so don't add manual `useMemo`/`useCallback`/`memo` for performance.

## Docs in the repo

- `docs/api-kontrak-mockup.md` — endpoints and fields the frontend calls that the backend did not have yet. It explicitly defers to the zod schemas in `src/service/*/model.ts` as the source of truth; when the backend changes, update the schema **and** this document together.
- `PANDUAN-UJI-ALUR.md` — a temporary manual test script (demo accounts, seed data, step-by-step expectations per role). Useful as a spec of intended business behavior; marked for deletion once that test round is done.

## Git

Conventional commits with Indonesian subjects and module scopes, often referencing Jira-style ticket ids: `feat(sengketa): tampilan Sengketa Pesanan untuk dapur, tengkulak, dan Superadmin`, `feat(permintaan): ... (SCM#37, SCM#38)`. Work happens on per-person branches (`rauzan/dev`, `nabillah/dev`, `maharani/dev`, `chia/dev`) merged into `main` by PR.
