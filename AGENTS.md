# AGENTS.md

Marketing/portfolio SPA for Ordacy. React 19 + Vite 8 + React Router 7 + TypeScript 6 + styled-components 6 front end, with Node serverless functions in `api/`, Supabase Postgres for content, and Supabase Auth (password + TOTP) for the owner. npm only.

## Commands

- `npm run dev` — Vite dev server, including the real `api/*.mjs` handlers
- `npm run lint` and `npm run typecheck` — fast verification
- `npm run build` — full verification (`tsc -b && vite build` → `dist/`)
- `npm run preview` — serve the production build (`dist/`); it has no `api/` handlers, so public content comes from the last-good browser cache or the error page. Use `npm run dev` for API work.
- `npm test` — pure API rules, backup retention, icon fallback, and data-mapping tests (`node --test`)

Verify changes with lint, typecheck, build, and a browser check; run `npm test` when the API rules, record shapes, or map layers change.

## Environment

`npm run dev` loads `.env.local` (gitignored by `*.local`); copy `.env.example`. Vercel needs the same names in project settings.

- Client (public by design): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
- Server only: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_USER_ID`, `ADMIN_TOTP_FACTOR_ID`, `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY`, `INQUIRY_IP_SALT`, `LIKES_IP_SALT`, `VIEWS_IP_SALT`, `FEEDBACK_IP_SALT`, `CRON_SECRET`.
- `ADMIN_USER_ID` and `ADMIN_TOTP_FACTOR_ID` are the owner allowlist and the pinned verified TOTP factor. Both fail closed: unset means the admin API denies every request. `node --env-file=.env.local scripts/auth-info.mjs` prints them after enrollment; re-record the factor id after any reset.
- `INQUIRY_IP_SALT` salts the contact form's per-IP throttle hashes and fails closed: unset means `/api/inquiries` returns `500`.
- `LIKES_IP_SALT` salts the like counter's per-IP hashes and fails closed: unset means `/api/likes` returns `503`.
- `VIEWS_IP_SALT` salts the view counter's per-IP hashes and fails closed: unset means `POST /api/views` returns `503`.
- `FEEDBACK_IP_SALT` salts the public testimonial form's per-IP throttle and fails closed: unset means `POST /api/testimonials` returns `503`.
- `CRON_SECRET` protects `/api/keepalive` and `/api/backup`; both fail closed with `401` when it is unset or wrong. Vercel cron requests carry it automatically once the variable is set. The weekly backup lands in the private Supabase Storage bucket `backups`; `api/backup.mjs` creates it on first run, forces it private, and keeps the newest 8 files.
- Never put a server variable behind a `VITE_` name or in client code.

## Where things live

- `src/app/router.tsx` — all routes; `src/app/App.tsx` wires providers.
- `src/components/navigation/navigation.ts` — single source of truth for nav labels, paths, icons, and Top Bar page titles.
- `src/features/<route>/` — one folder per page. All pages are built; Home lives under `src/features/home/` (`sections/`, shared `components/`, copy/data in `home.data.ts`); public content arrives from `GET /api/content` through `@/data` (JSON in `data/database/` is the seed and static-page source); shared UI is in `src/components/ui`.
- `api/` — Vercel functions: `content.mjs` (public payload), `admin.mjs` (authenticated CRUD), `inquiries.mjs` (public contact submit + EmailJS), `likes.mjs` (public like count/toggle), `views.mjs` (public view counter), `testimonials.mjs` (public feedback submit), `upload.mjs` (authenticated media upload), `keepalive.mjs` (daily Supabase activity ping), `backup.mjs` (weekly JSON dump), and `_lib/` (`auth.mjs`, `cron.mjs`, `backup.mjs`, `storage.mjs`, `upload.mjs`, `likes.mjs`, `views.mjs`, `feedback.mjs`, `request.mjs`, `rules.mjs`, `inquiries.mjs`, `map.mjs`, `http.mjs`). `data/icons.json` is the icon allowlist shared by `src/data/icons.ts` and `api/_lib/rules.mjs`; keep them in step.
- `src/services/` — the admin and contact data layer. Admin calls go through `/api/admin` with a Supabase bearer token; `uploads.ts` sends files to `/api/upload`; `likes.ts` reads and toggles the public counter; `views.ts` records the public view counter; `visitor.ts` owns the shared anonymous visitor id; `feedback.ts` posts public testimonial submissions; `inquiries.ts` posts the public contact form and drains pre-phase-04 drafts; `scripts/seed-supabase.mjs` re-seeds from JSON; `scripts/auth-info.mjs` prints the owner auth ids.
- `src/styles/theme.ts` — design tokens; `src/types/styled.d.ts` — styled-components theme typing.
- `RootLayout` owns the shell (sidebar, Top Bar, mobile bottom nav, skip link, content width). Pages render content only.
- Shared surfaces: `src/components/ui/CtaBanner.tsx` is the teal closing banner used by Home and Projects; `src/features/projects/components/ProjectCard.tsx` is the image-led card used by the Home 3D carousel (`ProjectsCarousel.tsx`), the Projects desktop white-card grid, and the Projects mobile horizontal row list (below `md`, with segmented filter bar + pagination).
- Public hero likes and views are live anonymous counters (`GET/POST /api/likes`, `POST /api/views`): one random visitor id per browser, a salted IP hash, 12 new visitor rows per 15 minutes per IP, and one row per visitor in `likes` / one row per visitor session in `views`. The Settings Likes and Views values are fallbacks and hide the stat when blank. Projects counts published projects. Never present a count as tamper-proof; a determined visitor can still inflate it.
- Public testimonials: `/testimonials` has a **Give us feedback** button that opens a modal form (public `Lightbox`) backed by `POST /api/testimonials`; the form is not in the page DOM until opened. Every submission is `pending`, unpublished, and carries the submitter's consent; the form requires name, role, company, feedback, and the consent checkbox (rating optional). The server owns id, initials, status, order, and timestamps; a client cannot publish. Honeypot + salted IP throttle (3 per 15 min); quote 20–1000 chars. The admin reviews in Testimonials → Pending, edits/translates to English, and only then approves and publishes. Rejected rows stay hidden; Delete removes them.
- Shared logic: `src/hooks` (`useDialogFocusTrap` for any modal dialog, `useMediaQuery`, `useScrollDirection`), `useHomePageMeta` (`src/features/home`). Theme state lives in `src/app/ThemeProvider.tsx` (always starts light, see below).
- Social links are site content: `site.socials` holds five `https://` profile URLs, seeded with the owner's profiles. Settings → Social links edits them; a blank value hides that icon. The desktop rail and the local brand marks in `src/components/navigation/SocialIcon.tsx` read the same list.

## Admin (authenticated CMS)

- `/admin/*` lives in `src/features/admin/` with its own shell (not `RootLayout`); routes are lazy children in `router.tsx`, nav config in `data/database/admin-navigation.json`.
- **Authenticated.** Supabase Auth (password + TOTP) gates `/admin`; `api/_lib/auth.mjs` additionally enforces the owner allowlist (`ADMIN_USER_ID`), the pinned verified TOTP factor (`ADMIN_TOTP_FACTOR_ID`), and AAL2 on every request. Both variables fail closed. An admin shell that renders is not proof of data access: the API is the security boundary.
- Admin UI reads and writes only through `src/services` → `/api/admin` (content) and `/api/upload` (files) → Supabase. Public pages read the published payload from `/api/content` via `@/data`. Never put content or mock records in JSX.
- Keep noindex and robots `Disallow: /admin`. Settings lists Email notifications as "Connected (EmailJS)" — a real server-side send was verified — and File storage as "Connected (Supabase Storage)" only after `GET /api/upload` confirms the media bucket; otherwise it stays "Not configured". Never claim a service is connected before a real send or upload proves it.
- File uploads: gallery images, project thumbnails and screenshots, team photos, the resume PDF, and the SEO Open Graph image upload through `/api/upload` to the public Supabase Storage bucket `media` (4 MB cap). Records store the full public URL; the API deletes media a save replaces or removes. No file URL inputs remain — link fields (live project URL, site URL, canonical) stay URLs.
- All admin modals use the shared `AdminDialog` shell: teal gradient banner with an icon tile and subtitle, bordered `DialogPanel` sections with icon headers, `IconField`/`DataRow` rows, and a footer fixed below the scrolling body. `FormDialog` is the create/edit wrapper; read views compose `AdminDialog` + `DialogKit`; delete confirmations stay SweetAlert2. Keep the banner dark teal in both themes and use theme tokens for the rest.
- Testimonials review: the page tabs filter All/Pending/Approved/Rejected and default to Pending when submissions exist. Pending rows offer Review (the edit dialog), Reject (keeps the row, hides it), and Delete. The review dialog's quote hint requires editing for clarity and English without adding claims; a consent badge marks public submissions. `status = approved` **and** `isPublished` are both required to appear publicly; rejected rows never do.
- Inquiries are real records: the contact form posts to `/api/inquiries`, which saves before emailing. Browser-local drafts are retired; `drainInquiryDrafts()` delivers any records left in `ordacy-cms:v3:inquiries` from before phase 04 and clears each only after the API confirms it. `inquiriesService` reads and writes the database only, with no draft merge. The drain is legacy-only and can be removed one release after phase 04.
- Deletes use `remove(id)` and moves use one `update(id, { displayOrder })` per changed record; `replaceAll` (HTTP `PUT`) is import-only, so a stale device cannot overwrite another device's changes.
- Empty collections show their empty states in the admin and on the public site. There are no sample or placeholder records, badges, locks, or fallbacks; only real client feedback and permissioned client projects are stored.

## Routing and content

- Add a route in **both** `router.tsx` and `navigation.ts`. Top Bar titles, sidebar/mobile nav, and footer all derive from `navigation.ts`; an unlisted route makes the Top Bar show "Page not found". Bottom-nav entries additionally require a Phosphor `mobileIcon` (`MobileNavigationItem`). Dynamic routes (`/team/:slug`) are resolved in `getPageTitle()` via the published data.
- Homepage `/#<id>` links rely on `HomePage`'s hash-scroll effect. New homepage sections should use `Section` with an `id` (e.g. `services`, `pricing`, `work`, `faqs`). The hero team strip uses `id="team"` on a plain `div`.
- Every page calls `usePageMeta(seo.<page>)` for title, description, OG, canonical and noindex.
- Content integrity: only real client feedback and permissioned projects are stored; never invent quotes, client results, or case studies. With none, the public Projects and Testimonials empty states are the honest fallback.

## Public state system

- Public pages wrap the hero and content in `PageState` (`src/components/state/`); page-specific skeletons live in `src/features/<route>/skeletons/` and compose the shared primitives in `src/components/skeletons/`.
- Empty, error, and success copy lives in `data/database/states.json` and is read through `@/data`. Never hardcode page-level state copy in JSX.
- Empty policy: primary collections (Projects, Pricing, FAQs, Testimonials, About services, legal sections) show a page-level empty state; optional Home sections hide instead.
- The contact submit is the only real public write request today, so it is the only public spinner. Public content is read from `/api/content` with the loading skeleton; everything else stays instant.
- Dev preview: append `?state=loading|empty|error|success` while the dev server runs (`success` is contact-only). Production ignores the query and never adds artificial latency.
- Route boundaries: `HydrateFallback` and `errorElement` live on the public route in `src/app/router.tsx`; `PublicThemeProvider` supplies the fluid public type to route states rendered outside `RootLayout`.

## Buttons and labels (user mandates — don't regress these)

- Every button carries an icon: text buttons, nav/sidebar/footer links, toggles, and tabs. Only pure image buttons (hero cover/avatar) are exempt.
- Button text is bold site-wide (nav links semibold at rest, bold when active). `SecondaryButton` is a filled subtle-background button, not an outline.
- Project cards: one row of actions; globe icon left of the label. Desktop shows `Visit` + `Details`; mobile stretches `Visit Website` with an icon-only Details button.
- Project modal (`Details` dialog): thumbnail first, screenshots under it in a single horizontally scrolling thumb row; card and modal descriptions render the same `summary` text; modal actions wrap to two rows.

## Design language (Quiet Authority — keep it consistent)

- Whitespace first: public sections use fluid vertical rhythm (`clamp(3.5rem, 8vw, 5.5rem)`); separate sections with rhythm, not nested cards.
- Horizontal rhythm: one public content column (`layout.contentColumnMaxWidth`, 70rem) is shared by the PageHero copy and every page section; full-bleed bands keep their background edge-to-edge. Use the `contentColumn` mixin, never per-page padding.
- Neutral surfaces; teal is reserved for actions, active states, and small highlights. Static cards are border-only with no shadow; hover elevation only on clickable elements.
- Motion only for state change: entrances, dialogs, drawers, tabs, toasts, route fades (200ms). No ambient loops except the testimonial marquee, the skeleton pulse, and the sidebar's more-links chevron (user-requested; static under `prefers-reduced-motion`). Every animation respects `prefers-reduced-motion`.
- The homepage entry intro (`src/app/BootIntro.tsx`) is a user-requested, once-per-tab exception: about 3.4s, runs at every viewport size, skips reduced motion and deep links, has a real Skip intro button, and never replays on SPA route changes. It mounts in `#boot-root` before content loading and holds its Ready frame until `RootLayout` signals the shell is mounted.
- Controls are 44px public / 40px admin, 44px on coarse pointers. Icon-only buttons always carry `aria-label`.
- In-page anchors (`/#id`) clear sticky bars via the global `scroll-margin-top` — no per-section offset hacks.
- Scroll contract (`usePageScrollRestoration`, mounted in both shells): PUSH/REPLACE without a hash starts at the top; with a hash it jumps to the element; browser back/forward restores the exact saved position. `#more` is menu UI state, never an anchor — the manager ignores it. Never add per-page scroll effects or render `<ScrollRestoration />`.
- Admin: `$sticky` toolbars for long lists, `TableSkeleton` for data tables, split-view (list + editor) for Website Content. Toasts: 3s success, 6s error. Tables stay paginated, so headers scroll with content.
- Copy budgets: page header ≤110 chars, section description ≤80, card summary ≤100, FAQ answer ≤240, helper text only when it prevents an error. Legal/financial terms and warnings are never trimmed for brevity.

- styled-components only — no Tailwind, CSS modules, or inline style objects.
- Component styles live in `styles/` folders next to their components (e.g. `sections/styles/hero.styled.ts`), imported as `import * as S from './styles/x.styled'`; keep JSX and coordination in the component file. Section styled files re-export shared pieces from `../components/styles/` (`buttons`, `icon-badge`, `empty-state`, `card`) — reuse them instead of duplicating.
- Use tokens from `theme.ts` (`colors`, `spacing`, `radii`, `typography`, `breakpoints`, `transitions`, `layout`); mobile-first `@media (min-width: theme.breakpoints.*)`. Shared one-off dark-mode/problem-tone overrides live in the section styled file — check both modes.
- `lightTheme` and `darkTheme` share the `AppTheme` shape. Update both when adding tokens; check both modes.
- Styling-only props use transient `$` names (`$open`, `$collapsed`) so they don't reach the DOM.
- A few deliberate hex values remain for dark-mode teal surfaces and cover art; follow the existing comments rather than adding new hardcoded colors.
- Preserve `aria-*`, `tabIndex`, focus styles, and the skip link when editing layout/navigation.
- Custom JS animations (theme overlay, lightbox) guard `prefers-reduced-motion` themselves; `GlobalStyles` only covers CSS animations.

## Spacing and sizing (4/8-point grid)

- Spacing and fixed sizes are multiples of **4px**; prefer **8px** steps at 16px and above. Allowed: 4, 8, 12, 16, 24, 32, 40, 48, 64, 96. Use `theme.spacing` tokens where one exists; no new tokens for one-offs.
- Fixed widths/heights follow the same steps. Control heights stay 44px public / 40px admin.
- **Exempt, by rule**: container widths and column layouts, fluid/`clamp()`/percentage dimensions, font sizes and line heights (separate type scale), 1–3px borders and hairlines, optical radii, and background/position percentages. Dynamic card widths follow the column system — never fix a width just to satisfy the grid.
- **Icons**: multiples of 4 (16/20/24/28/32). **14 and 18 are approved optical sizes** for inline and button icons; never introduce new off-grid icon sizes.
- True optical exceptions carry a `grid-exempt: <reason>` comment so `npm run check:grid` skips them.

## Pricing section notes

- No `Recommended` badge and no tinted price panel — Growth is distinguished by accent border/price and primary CTA only. Currency toggle has no visible text label (accessible name only).
- Plan `NameRow` stacks title above category badge on mobile, side-by-side at `lg`.

## Theme pre-hydration

Theme is the saved manual choice, else light. It does not follow the OS theme. `index.html` has the pre-hydration script and background colors. If you change the default background tokens in `theme.ts`, update `index.html` too to avoid a flash.

## Imports, TypeScript, and style

- `@/*` → `src/*` (configured in both `vite.config.ts` and `tsconfig.app.json`). Use `@/` across top-level folders; within a feature folder, existing code uses relative imports (`../components/...`, `../home.data`), and `styles/` subfolders climb with `../../components/styles/...`.
- TS is strict: `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax` (use `import type`), and `erasableSyntaxOnly` (no enums/namespaces/parameter properties).
- Code style is no semicolons, single quotes, 2-space indent, named exports only. No Prettier config; ESLint checks correctness only.
- Icons default to `lucide-react`; the mobile bottom nav uses `@phosphor-icons/react` because it has designed `regular`/`fill` weights. Keep that exception scoped to the bottom nav.
- No new dependencies or abstractions without a strong reason.

## Deployment

`vercel.json` rewrites all paths except `/api/*` to `/index.html` and schedules two Hobby-compatible crons: `/api/keepalive` daily at 09:00 and `/api/backup` Mondays at 03:00 (both UTC). Vercel adds `Authorization: Bearer <CRON_SECRET>` to those invocations. Verify the crons in the Vercel dashboard after deploy, and that the private `backups` bucket receives one file per week. The public `likes` table is created once with `supabase/likes.sql` and the public `views` table with `supabase/views.sql`; the testimonial queue's `rejected` status, `consent` column, and `feedback_throttle` table are created with `supabase/testimonial-feedback.sql`. Never run `supabase/schema.sql` against live data.
