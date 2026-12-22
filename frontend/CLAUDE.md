@AGENTS.md

# Nemouw frontend (monorepo)

Web clients for Nemouw, a specialist discovery and referral platform for Lebanon (patients find verified allied health specialists; specialists refer to colleagues). The backend is a Spring Boot API in `../backend`.

This folder is a **pnpm + Turborepo monorepo**: two independent Next.js apps sharing internal packages.

## Layout

```
apps/
  web/     public site (patients & specialists)  -> domain.com,        dev port 3000
  admin/   staff dashboard (credential review)   -> admin.domain.com,  dev port 3001
packages/
  ui/                 shadcn components, Nova theme (globals.css), cn()   -> @workspace/ui
  api/                Spring Boot client: error types, fetch helpers      -> @workspace/api
  i18n/               supported locales, names, text direction            -> @workspace/i18n
  auth/               sign-in screens, sessions, form helpers, bar controls -> @workspace/auth
  dashboard/          signed-in shell, action buttons, specialist review    -> @workspace/dashboard
  e2e/                Playwright setup and helpers both apps' suites share  -> @workspace/e2e
  eslint-config/      shared ESLint configs
  typescript-config/  shared tsconfig bases
```

Inside each app, code lives in `src/`; `@/*` maps to that app's `src/*`:

- `src/app/` routes and layouts (keep them thin)
- `src/features/<feature>/` business logic per domain (auth, specialists, credentials, ...), mirroring the backend's package-by-feature layout
- `src/components/` app-specific components
- `src/hooks/`, `src/lib/` app-specific hooks and helpers

## Ownership and boundaries

- `apps/web` and `apps/admin` are owned by different people and deploy independently. **An app must never import from another app.** Code both apps need goes into `packages/`.
- A change in `packages/*` affects both apps; keep shared packages stable and check both apps when changing them.
- `packages/api` is **plain TypeScript**: no React, no `next/*` imports, no browser-only APIs beyond `fetch`. Next-specific glue (reading cookies on the server, redirects) belongs in the app.
- `packages/ui` holds generic UI primitives only, never business logic or API calls.
- `packages/i18n` is plain TypeScript too (no next-intl, no React). It also names things in the page's language: `regionName` (a country from its ISO code) and `localizedLabel` (a specialty or condition from its `label_fr` / `label_ar`). UI primitives take translated strings as props (e.g. `ThemeToggle label`), never translate themselves.
- `packages/auth` and `packages/dashboard` are the shared packages that may use `next/*` and next-intl. `packages/auth`: log in, forgot and reset password (`@workspace/auth/login`, `/forgot`, `/reset`), sessions (`/session`: cookie reading, `createRouteAccess`, `endSession`, `signOut`; `/session/server` for Server Components), the form helpers (`/forms`), password rules and fields (`/password`), auth page pieces (`/components`), and the sign-in layout and bar controls (`/shell`, `/shell/auth-shell`). It links with its own locale-aware navigation (`/i18n/navigation`, from the routing both apps share).
  - Its texts live in `packages/auth/src/messages/{en,fr,ar}.json`. Each app's `i18n/request.ts` merges them under its own with `mergeMessages`: an app adds its keys (page titles, its brand panel) and may reword a shared key by repeating it (the admin app's "invited with" wording). `global.d.ts` types `Messages` as both files.
  - What differs per app is passed in, never imported: each app wraps its root layout in a small client provider (`AuthConfigProvider`: its `authApi`, `loginDestination`, optionally `verifyEmailPath` and `allowedRoles`), builds its route table with `createRouteAccess`, and gives `AuthShell` its brand panel.
  - Tailwind only sees classes in files it scans: `packages/ui/src/styles/globals.css` lists `packages/auth/src` and `packages/dashboard/src` with `@source`. A new package with classes needs its own line there.
- `packages/dashboard` holds what signed-in areas share (the specialist dashboard, the syndicate area, the admin app), with next-intl and its own texts (`src/messages`, merged like the auth ones): the shell (`/shell`: `DashboardShell`, `SiteHeader`, `MobileMenu`), the kit (`/components`: `ActionButton`, `ConfirmButton`, `FormDialog`, `LoadError`, `NavList`), the credential card (`/credentials`), specialist review (`/review`: `SpecialistReviewPage`, `SpecialistReview`; `/queue`: `SpecialistQueue`, given a loader for a syndicate's or every specialist; built on `/paged-list`: `PagedList`, tabs, a search, the area's filters and one page of rows from the backend), a syndicate's staff (`/staff`: `StaffManager`; `canManage` for the owner, `canAdminister` adds the admin's "Fix email" and "Make owner") and its name and contact (`/syndicate-details`: `SyndicateDetailsForm`), who an invite goes to (`/invite`: `InviteeFields` and `createInviteeShape`, for staff and admin invites), a list an admin manages in popups (`/crud`: `CrudList`, `CrudRow`, `useCrudList`: search, add, edit, delete, the list kept in step without reloading: the admin's catalog; a syndicate's staff builds on `useCrudList`), the phone field (`/phone`) and the visitor's country (`/visitor-country`, `/visitor-country/server`). The kit also has `LinkRow` (a list row that opens a record), `BackLink`, and `RecordPage` (a `…?id=` page: loads the record, says when it is missing). `NavList` marks the link with the longest path containing the page's (`currentHref`), so a record's page marks its section; its `tabs` variant links a section's pages (the admin's catalog).
  - These screens get the API and page paths from `DashboardConfigProvider` (`/config`: `reviews`, `syndicates`, `reviewPath`), which each area wraps around its pages (web's `SyndicateConfig`, admin's `AdminConfig`). Its shared wording suits a syndicate's staff; the admin app rewords a few keys (`Review.*`, `Staff.form.editDescription`).
  - When the admin app needs a screen the web app already has, move it here (or to `packages/ui` when it has no business logic) and point both apps at it; never copy it.

## Commands

Use **pnpm** only. Run from `frontend/` (the monorepo root):

- `pnpm dev` runs both apps (web :3000, admin :3001)
- `pnpm dev --filter=web` / `pnpm dev --filter=admin` runs one app
- `pnpm build`, `pnpm lint`, `pnpm typecheck`, `pnpm test` run across all workspaces (Turborepo caches results). Unit tests use Vitest (`*.test.ts` next to the code)
- `pnpm --filter web test:e2e` runs the Playwright end-to-end suite (`apps/web/e2e/`) against a production build and the real local backend; setup in `apps/web/e2e/README.md`. Run it after changing any auth flow. `pnpm --filter admin test:e2e` runs the admin app's (`apps/admin/e2e/`, port 3101). Both build on `@workspace/e2e` (`/config`, `/auth`, `/api`, `/mailbox`); helpers only one app needs stay in its `e2e/support`. The backend sends at most 10 code emails per IP every 10 minutes, so run the web suite a few specs at a time (see its README). Next keeps pages visited by client navigation mounted but hidden (React `<Activity>`), so count or match elements with `:visible` (e.g. `main [data-slot=card]:visible`)
- Add a dependency to one workspace: `pnpm add <pkg> --filter=web`
- Add a shadcn component (lands in `packages/ui`): `pnpm dlx shadcn@latest add <component> -c apps/web`
  Import it as `import { Button } from "@workspace/ui/components/button"`.

Before calling a change done, run `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm build`.

## Stack

- Next.js 16 (App Router, `cacheComponents` on), React 19, TypeScript strict
- Tailwind CSS v4: no `tailwind.config`; theme tokens live in `packages/ui/src/styles/globals.css`
- shadcn/ui, style `base-nova`, built on **Base UI** (`@base-ui/react`), not Radix. Icons: `lucide-react`
- `cn()` from `@workspace/ui/lib/utils`; dark mode via `next-themes`

Next.js 16 differs from older versions. Check `node_modules/next/dist/docs/` (inside an app folder) before using an API you are not sure about (see AGENTS.md).

## Conventions

- Add UI primitives with the shadcn CLI instead of writing them by hand.
- Style with Tailwind classes and the theme's CSS variables (`bg-background`, `text-muted-foreground`, ...). No hard-coded colors.
- Prefer Server Components; add `"use client"` only where state, effects or browser APIs are needed.
- Follow SOLID with a few focused files: when a hook, component or module has several parts, give it a folder of about 4 to 6 files, split by responsibility (public `index.ts`, `types.ts`, framework-free core logic, pure state/helpers, the thin hook or component that wires them). See `packages/ui/src/hooks/use-request/` and `packages/api/src/client/`. Tiny helpers stay inside the file that uses them rather than getting their own file. Test the core logic and the public hook or component.
- Don't repeat yourself, especially in UI: when a second screen needs the same markup or logic (a step header, a submit button with spinner, an error alert, submit and error state), extract a shared component or hook and move the first caller onto it. Feature-wide pieces live in `src/features/<feature>/components` or `lib`; app-agnostic ones (generic hooks, primitives) in `packages/ui`.
- Every form builds on the shared kit: `@workspace/ui/components/form/*` (`FormField`, `FormTextField`, `FormTextareaField`, `FormControllerField` for non-native controls, `FormCheckboxField` for a yes/no field, `SelectControl`, `SubmitButton`, `FormAlert`, `FormCard` for a form's card or popup content), `@workspace/ui/components/page-header`, `card-heading`, `status-badge` and `password-input`, `FormDialog` from `@workspace/dashboard/components`, plus `@workspace/auth/forms` (`useFormRequest`, `useCooldownRequest`, `createFieldRules`, `applyFieldErrors` for a 422's field errors, `applyCodeErrors` to put a known error code such as `EMAIL_TAKEN` on its field, and the `Form.errors` messages). Search boxes use `SearchField` (`@workspace/ui/components/search-field`), filtering as you type or on Enter; a list's "all or one" filter is `FilterSelect`. Status badges: `StatusBadge` for reviews, `AccountStatusBadge` for accounts (`status-badge`); short label and value facts go in `FactsCard` (`data-list`). Data a screen loads once goes through `useLoad` from `@workspace/ui/hooks/use-load`.
- Public pages (web) sit in `PublicPage` (`src/components/public/public-page.tsx`): the navbar, the page, then the footer (`src/components/footer/`), kept at the bottom of short pages. The navbar and the footer list the same sections (`NAV_ITEMS`). The privacy policy and terms (`/privacy`, `/terms`, `features/legal/`) keep their texts in `content/{en,fr,ar}.ts` rather than the messages, so only those pages load them; every language has the same sections (a unit test checks), and changing a text means changing all three and `LEGAL_UPDATED`.
- The home page (`features/home/`) is made of sections, composed in `app/[locale]/page.tsx`. The ones built from the backend (specialties, conditions, syndicates: `catalog/`) load through `loadCatalog`, which waits for a visit (`connection()`), so the build never calls the backend (the Docker build has none), and returns `null` when the backend fails, so those sections hide instead of breaking the page. Each sits in its own `<Suspense>`. The conditions section (`ConditionChips`) is hidden for now, commented out in `page.tsx` with its e2e test skipped, to bring back later. The specialty cards are a swipe carousel on phones, two cards a slide (CSS scroll snap, no script) and a grid from tablets up. "How it works" (`how-it-works/`, `#how-it-works`) stays pinned while the page scrolls through it, its title kept at the top, one step per screen. The pinned part is only as tall as its content and sticks centered below the bar (`pinPlacement`), with a screen of scrolling per further step after it, so the section is spaced like the others; on the server and for visitors who ask for less motion it renders the steps one after another, and on short phones its picture narrows to fit (`sceneMaxWidth`), so the words keep their size and the section's full width. Its pictures (`how-it-works/scenes/`) are small illustrated scenes with Nemouw's own characters (`Sprout`: a rounded body with the logo's sprout on its head; parent violet, child green), drawn in SVG on a 600 × 500 grid, with their texts laid over in HTML so they stay translated; the idle movements (`SceneMotion`) stop for visitors who ask for less motion. The specialists' section (`join-section.tsx`, `#for-specialists`) is a brand block with the logo's mark faintly behind it (`LeafMark`, as on the map section) and the steps to join as a timeline, ending on the verified profile. The FAQ is the shared `Accordion` (`@workspace/ui/components/accordion`, Base UI): its answers ease their height open and shut (`--accordion-panel-height`), so the page below slides instead of jumping. The page ends on a map of Lebanon in dots (`lebanon-map/`: the border is Natural Earth's, simplified; `buildDotMap` makes the dots and shades them around each place), with the logo's mark on each place, opening the search there (`?location=`). It shows no figures until the API gives specialists per place: the places (`MAP_PLACES`) have no `specialists`, so every place shades the same, pointing at one says "Find specialists in …" and the corner invites a choice. With real figures, add `specialists` to each place and pass `total` (`roundedTotal`) to `LebanonMap`: the dots darken where more work and the counts come back, with nothing else to change. The hero (`hero.tsx`, `hero-cards.tsx`) is a lavender sky (dusk in the dark theme) with the words centered, then a specialist teaching a child cut out at the bottom (taking the width on phones and tablets, as the photo is wide), what Nemouw does floating around them on wide screens (`lg`; on phones and tablets the people fill the width). Each card sits by the one it is about: the specialist's verified profile beside her, the family's search and WhatsApp message beside the child, so the badge never reads as the child's. The cards reuse the `Home.how.scene` texts and are hidden from screen readers; the people are mirrored in Arabic, as the cards are. It starts at the top of the page, under the bar (`-mt-[calc(5rem+1px)]`, the bar's height and border), and `PublicPage clearBarAtTop` takes the bar's background away at the very top (`ClearBarAtTop`); it comes back as soon as the page scrolls. Its pictures (`hero-sky.jpg` from Pexels, `hero-people.webp` from Unsplash) are stock placeholders, to replace with our own: the people were cut out with rembg's `birefnet-general` model (the smaller ones lost the raised, motion-blurred hand), stray specks dropped, and faded at the bottom, where the photo crops them.
- Files: `src/components/upload/`. `ImageUpload` for a photo that saves as soon as it is picked (live preview, round `avatar` or wide `cover`); `FileUpload` for a file sent with a form (a thumbnail for images, an icon by type otherwise, the saved file with View and Replace). Both check type and size before sending, take drag and drop, and word every problem the same way (`useUploadTexts`). Accepted types and limits mirror the backend's (`IMAGE_TYPES`, `DOCUMENT_TYPES`, `app.media.*.max-size`).
- Phone numbers: `PhoneInput` from `@workspace/dashboard/phone` (country picker with flags, then the national number) gives the international number (`+96170123456`, or `""`); validate with `optionalPhone(message)` in a zod schema. A form that also picks a country lists them with `useCountryOptions` (flags, names in the page's language) and starts the phone on it with `phoneCountryOf`. An empty field starts on the visitor's country, read on the server from the host's geo-IP header (`x-vercel-ip-country`, `cf-ipcountry` or `cloudfront-viewer-country`; Lebanon without one) by `VisitorCountryProvider`, so the browser never asks for location. That provider reads request headers: render it inside `<Suspense>` (the dashboard shell does). Without it the field starts on Lebanon (the admin app has none). Flags are SVG files served by each app's `src/app/flags/[file]/route.ts`, a one-line re-export of `@workspace/dashboard/phone/flags-route`, prerendered at build.

## Internationalization

Locales are `en`, `fr` and `ar` (Arabic is right-to-left), matching the backend's `LocaleCode`. Both apps use [next-intl](https://next-intl.dev) with the locale in every URL (`/en/...`, `/fr/...`, `/ar/...`).

- Every route lives under `src/app/[locale]/`; that layout is the root layout and sets `<html lang dir>`. `src/proxy.ts` redirects paths without a locale (cookie `NEXT_LOCALE`, then `Accept-Language`, then `en`).
- No hard-coded user-facing text. Strings live in each app's `messages/{en,fr,ar}.json`; `en.json` is the source of the key types, so add a key there first, then to `fr` and `ar`.
- Read them with `useTranslations("Namespace")` (Server and Client Components) or `await getTranslations("Namespace")` in async server code and `generateMetadata`.
- Import `Link`, `redirect`, `useRouter` and `usePathname` from `@/i18n/navigation`, never from `next/link` / `next/navigation`, so links keep the current locale.
- Change the locale only with a full page load (as `src/components/locale-switcher.tsx` does), never `<Link locale>` or `router.replace(..., { locale })`: the locale is the root layout's param, and a client-side switch re-renders the root layout in the browser (React then warns about next-themes' inline `<script>`).
- Write direction-neutral styles: logical utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`) instead of `ml-*`/`mr-*`/`left-*`/`text-left`, and `rtl:` for the rare exception (e.g. flipping an arrow icon).
- A `Sheet`'s `side` is physical: a drawer at the end of the line passes `left` in Arabic (`MobileMenu`, the search's filters), and it slides in from the side it sits on in every language.
- Arabic uses IBM Plex Sans Arabic instead of Geist (`src/lib/fonts.ts`).
- Send the current locale (`useLocale()` / `getLocale()`) as `locale` on sign-up and password-reset requests so emails arrive in the same language.

## Talking to the backend

API docs live in `../docs/backend/` (auth, errors, architecture). The OpenAPI contract (`../backend/src/main/resources/static/openapi.yaml`, Swagger UI at `http://localhost:8080/swagger-ui.html` when `API_DOCS_ENABLED=true`) is the source of truth for request and response shapes. Local API: `http://localhost:8080`.

- Call the backend through `@workspace/api`, never with raw `fetch`: `createApiClient({ baseUrl })` plus typed endpoint groups such as `createAuthApi(client)`. Paths are written without `/v1` (`client.get("/specialists/me")`).
- In Client Components, run calls through `useRequest` from `@workspace/ui/hooks/use-request`: it debounces (300 ms by default, `debounceMs: 0` to send at once), aborts the superseded request, and tracks `data` / `error` / `isPending`. Always pass its `signal` on (`(signal, body) => auth.signup(body, { signal })`). Use `run()` for fire-and-forget calls (search), `runAsync()` when you need the result (form submit; ignore rejections where `isAbortError(e)`), and `restart()` to repeat the last call at once (a "Try again" button).
- Types come from the contract: `pnpm --filter @workspace/api generate` rewrites `packages/api/src/generated/openapi.ts` (never edit it by hand); use named aliases from `types.ts` or `Schema<"Name">`. Regenerate whenever the backend changes `openapi.yaml`.
- Base path `/v1`. JSON keys are `snake_case`, in requests, responses and our types (no case conversion).
- Auth uses **HttpOnly cookies** (`access_token`, `refresh_token`). Tokens never appear in response bodies, so never try to read or store them in JS. The client sends `credentials: "include"`.
- A 429 outside `/auth/*` that asks to wait 5 s or less (the backend's per-IP rate limit, about 5 requests a second) is waited out and retried, twice at most, so quick clicks never surface it. Longer waits and every `/auth/*` 429 reach the screen, which explains them (code resend cooldown and the like). `throttleRetry: false` turns this off.
- On a 401 outside `/auth/*` the client calls `POST /v1/auth/refresh` once (shared by concurrent callers) and retries; if that fails it calls `onSessionExpired`. This covers `UNAUTHENTICATED` too: the browser drops `access_token` after its 15-minute Max-Age while the 90-day `refresh_token` is still valid. Server-side clients pass `autoRefresh: false` (rotated cookies could not reach the browser).
- Errors share one shape: `{ status, code, message, trace_id }`, plus `errors: [{ field, code, message }]` on 422. Every failure is thrown as `ApiError` (`status`, `code`, `fieldError(field)`, `retryAfter` from 429s), including `NETWORK_ERROR` (status 0) and `UNEXPECTED_RESPONSE` (no standard body). Branch on `code`, never on `message`.
- Local testing: with `MAIL_DELIVERY=file` and `DEV_FIXED_OTP=000000` in `backend/.env`, sign-up codes are always `000000` and emails are written to files instead of being sent.
- The backend allows CORS only from origins in `CORS_ALLOWED_ORIGINS` (or any localhost port when `ALLOW_LOCALHOST_ORIGINS=true`).
- Public profiles count visits for the specialist's statistics: `ProfileEvents` (`features/discovery/profile/events/`) sends one `profile_view` when the page opens and `WhatsappLink` a `whatsapp_click` per tap (`POST /specialists/{username}/events`, `discoveryApi.recordEvent`). Each browser keeps a random `visitor_id` in localStorage (the backend stores only a keyed hash, and counts a visitor once per kind and day); failures are ignored. Any new WhatsApp button on a profile uses `WhatsappLink`. The specialist sees the figures in `features/specialists/stats/`: `PerformanceCard` on the dashboard home (`GET /specialists/me/dashboard`: last 30 days, with the last 7) and `/dashboard/statistics` (`GET /specialists/me/analytics`, last 7, 30 or 90 days: `StatTiles`, a `DayColumns` chart per figure and a table). Days are Beirut calendar days, as the backend counts them (`ranges.ts`).

## Sessions and redirects (web)

- `src/proxy.ts` reads the access cookie's JWT payload (role, setup scope, expiry; the signature is the backend's job) and redirects by the table in `features/auth/session/routes.ts` (built with `createRouteAccess` from `@workspace/auth/session`; the admin app's is `features/auth/routes.ts`, admins only, other roles' sessions count as signed out): protected pages (optionally per role) send signed-out visitors to `/login?next=…`, guest pages (login, sign-up) send signed-in users to their home (`homePathFor`: `/dashboard` for specialists, `/` for others), sign-up step 3 needs the password-setup token. A new protected page is one line in that table.
- Server Components that show different things to signed-in users (the navbar's account buttons) read the same cookie with `getCookieSession()` (`@workspace/auth/session/server`) inside `<Suspense>`, so the rest of the page still prerenders. It is for choosing what to show, never for authorizing.
- The proxy only sees the access cookie (15 min). Returning users with a live refresh cookie land on the login page, which refreshes quietly and continues to `next` (`useResumeSession` in `@workspace/auth/login`). Links on the sign-in pages to signed-in-only pages must not be prefetched (`prefetch={false}`): a prefetch made while signed out caches the redirect to login and replays it right after logging in. `next` must pass `safeNextPath` (internal paths only).
- When an API call's 401 survives the refresh, the client signs out (clearing the cookies, retrying after a 429 since the rate limit counts the logout too) and loads `/login?next=…` (`endSession` in `@workspace/auth/session`, given the app's `isGuestPath`).
- Production needs the access cookie to reach the Next server: the backend must set it on the parent domain, or the API must be served from the same origin. Until then the proxy cannot see sessions there.

## Secrets

Never commit `.env*` files. Only `NEXT_PUBLIC_*` variables reach the browser, and they are fixed at build time; never put secrets in them.