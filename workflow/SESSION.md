# Session Context

## Last Updated
2026-11-26T16:14:00+08:00

## Project Overview
Ordacy portfolio / lead-gen SPA plus an authenticated CMS, now full-stack: React 19 + Vite 8 + React Router 7 + TypeScript 6 + styled-components 6 front end; Node ESM Vercel functions in `api/`; Supabase Postgres for content and Supabase Auth (password + TOTP) for the owner; EmailJS for inquiry notifications. Public pages read one cached payload from `GET /api/content`; the admin writes through `/api/admin`; the contact form posts to `/api/inquiries`. `data/database/*.json` is the dev seed and static-content source. Conventions in `AGENTS.md` (wins on conflict). Implementation docs live in `docs/implementation/` (design decisions plus phases 00–05). Branch `develop`, HEAD `05958f3` (the prior SESSION.md docs commit); all phase 00–05 commits are pushed, and a large **uncommitted admin UI redesign** now sits on the working tree.

## Current Objective
Admin panel UI redesign, reference-image driven, across the admin pages, plus the requested behavior changes (SweetAlert2 feedback/confirmations, clickable rows, single ⋯ action menus, change-aware saves, money formatting, session loader). Implementation is complete locally and verified; **nothing is committed**. After this batch the previous objective returns: owner deployment and production verification.

## Requirements and Constraints
- Free tiers only, no payment method: Supabase Free (daily keepalive prevents the pause), Vercel Hobby (personal, non-commercial only — a client's business site needs Pro or a commercial-friendly host), EmailJS Free (200 emails/month).
- Security invariants: `SUPABASE_SERVICE_ROLE_KEY`, `EMAILJS_PRIVATE_KEY`, `CRON_SECRET`, `INQUIRY_IP_SALT`, `ADMIN_USER_ID`, `ADMIN_TOTP_FACTOR_ID` are server-only, never behind a `VITE_` name. Every admin request verifies the bearer token, the owner id, the pinned TOTP factor (the only verified factor), and AAL2; all fail closed when unset. Supabase sign-ups are disabled. RLS is deny-all with explicit service-role grants.
- Inquiries: save-first (a failed EmailJS send never loses a lead or fails the visitor), honeypot before validation/throttle/insert, salted-IP throttle (3 per 15 minutes), idempotent retries by draft id. The database is the record; email is the notification.
- Deletes use `remove(id)`; moves use one `update(id, { displayOrder })` per changed record. `replaceAll` (HTTP `PUT`) is import-only.
- `supabase/schema.sql` is drop/create and `scripts/seed-supabase.mjs` wipes every table including real inquiries. Export first; never run either casually against live data.
- Content integrity: no sample or placeholder records; only real client feedback and permissioned projects; empty states are the honest fallback; never claim a service is connected before a real send/upload proves it.
- Public UI decisions remain: no active sidebar rails, Menu/Pages groups, custom scrollbars, eye icon before View Profile, name above role, About breakpoints, FAQ `All` label, one icon per control, 44px public / 40px admin controls (44px coarse), global 1.5 line-height, one `ClosingCta` plus global footer per public page, print rules, scroll contract, reduced motion.
- Admin UI decisions this session (owner mandates): follow the supplied reference images; Quiet Authority tokens only, both themes; every button carries an icon and bold text; **save/reset buttons must be disabled and visibly dimmed when there are no changes**; money output is formatted with thousands separators; SweetAlert2 is the feedback/confirmation mechanism; no invented data in the UI (no fake trends); list rows are clickable to their full view where requested; secondary copy (FAQ answers, service descriptions) appears only in the full view; row actions live in a single ⋯ menu where requested.
- `/save` may write only `workflow/SESSION.md`; Git is read-only for it.

## Decisions Made
- Keep the prior stack/backend decisions: Supabase Postgres + Auth + Storage (later uploads); Vercel functions plus crons; EmailJS server-side REST; edge-cached `/api/content` with a last-good browser cache; API handlers are plain Node ESM `.mjs` shared by Vercel and the Vite dev plugin; owner allowlist + pinned sole TOTP factor + AAL2; seed policy (no samples, profile stats start at "0"); documented throttle shortcut; EmailJS template details; public state system.
- **SweetAlert2** (owner-mandated) replaced the custom toast UI and the native delete dialog: `ToastProvider` fires themed Swal toasts (success 3s, error 6s, bottom-right), `ConfirmDialog` is a Swal confirm; theme options live in `src/features/admin/components/swal.ts`. `styles/toast.styled.ts` was deleted.
- **Reusable `Dropdown`** (new): the native select's option list can't be styled, so it is a custom listbox with focus/arrow/Home/End/Escape/Tab handling, fixed positioning with flip, portaled to body or the open dialog, a chevron/selected check, hidden input for FormData, and a bubbling `change` event so surrounding forms can track dirty state.
- **Change-aware saves admin-wide**: `FormDialog` marks dirty via native form listeners (covers text, switches, and the custom dropdown); Website Content and Settings forms track input/change; Reset remounts forms. Disabled action buttons render at 45% opacity with `pointer-events: none` via the shared admin action wrappers.
- **Shared pagination** redesigned: "Showing X–Y of Z" + optional `noun`, numbered pages with a window/ellipsis, page-size dropdown; the admin count paragraph on Inquiries was removed.
- **Row actions/menus**: one ⋯ button per row on Team, FAQs, Pricing, and Services (Services keeps the visibility switch visible); menu items carry edit/order actions with boundary-disable; Team/FAQs/Inquiries/Services rows are clickable to their full view and action cells stop propagation.
- **Inquiries** redesigned to its reference: 4 accent stat cards, toolbar filter, avatar/type-icon/status-pill table, fixed column grid, reply/⋯ actions; the Email column and toolbar count were removed (email/budget remain in the details dialog).
- **FAQs** redesigned: gradient banner, search/category/status filters, list/grid toggle, bulk selection with publish/unpublish/delete, 10 rows per page, category pills (Homepage replaces the pricing pill when featured), answers only in the details dialog.
- **Website Content** redesigned: "Managed separately" banner with manager chips, sticky Pages rail, section cards with per-card Reset/Save (dirty-aware), CTA icon pickers; the Public page bar with View page.
- **Pricing** redesigned: read-only plan cards with prices/definition list + Add/Edit/Delete via dialogs; three fixed categories plus "Custom category" with a text input; quoted-per-project toggle; money display formatter (display-only; stored strings unchanged); the amber approval notice was removed at the owner's request.
- **Team**: reference table (member/role/published/updated/actions), slug removed from rows, circular theme toggle (global), single ⋯ menu, clickable rows; **Services**: compact list, 16px titles, hover, clickable rows, ⋯ menu, no description in the list; page titles across admin are now 32px; the sidebar collapses to a 5rem icon rail from the top bar.
- **Session gate**: centered branded "Checking your session…" loader (ring + logo + hint) in a dedicated full-screen container; the shell's sidebar grid previously misplaced it.
- **Dashboard** recomposed: hero summary card + 4 section cards, Inquiries panel with a dashed empty slot, Recent inquiries table, Website content links, Quick actions, "How pricing works" notes panel (Pricing page).
- Money formatting is display-only; stored values stay exactly as typed.

## Completed Work
- All admin redesign work above, uncommitted on the working tree (33 modified files + 8 untracked; `git diff --stat` = 3,597 insertions, 994 deletions).
- Areas touched: admin shared components (`Dropdown`, `swal`, `FormDialog`, `ConfirmDialog`, `ToastProvider`, `Pagination`, `TextField`, `RecordControls`, `AdminPage` and styles), layout (session gate, top bar, nav, sidebar collapse, styles), pages and page styles for Dashboard, Inquiries (+styles), Website Content (+styles), Team (+styles), Services (+styles), FAQs (+styles), Pricing (+styles), Projects, Testimonials, Settings, SEO, plus `format.ts` (`formatTime`), `Lightbox` focus type.
- `package.json`/`package-lock.json`: added `sweetalert2`.
- Deleted `src/features/admin/components/styles/toast.styled.ts`.
- One real page save was submitted on Website Content (Hero heading, value unchanged) to verify the SweetAlert2 toast; content is unchanged.
- Prior completed phases/commits (all pushed): `c12a5bf` state system; `6984cb8` docs; `5a05023` phase 00; `007ff22` phase 01; `d9069a9` phase 02; `1bd1d92` phase 03; `30c5ff5` phase 04; `d128a99`+`e6185de` phase 05; `e8ef379`+`96a2a1e` profile stats; `05958f3` prior session snapshot.

## Current Implementation State
- Locally the admin redesign works and was exercised in the owner's authenticated browser tab across the redesigned pages; static gates are green.
- The dev server (5173) repeatedly served stale/intermediate module transforms during this session (page reloads and file nudges resolved each); restart before trusting a mismatch.
- Database state is unchanged by the redesign. The Inquiries list shows one real inquiry ("Orlando Arcangel Dela Cruz") that appeared during the session (owner-entered), not created by the agent.
- `.env.local` still holds the 13 variables (ignored); Vercel environment variables remain unconfirmed.
- All admin redesign work is uncommitted on `develop`.

## Git Changes
- Repository `C:/Users/SSD-ORLANDO/Documents/Project/ordacy-portfolio`; branch `develop`; HEAD `05958f3`; no commits this session.
- Staged: none (`git diff --cached --stat` empty).
- Unstaged modified (33): `package.json`, `package-lock.json`, `src/components/ui/Lightbox.tsx`, and under `src/features/admin/**`: `components/` (AdminPage, ConfirmDialog, FormDialog, Pagination, RecordControls, TextField, ToastProvider, styles/admin-page, styles/admin-ui, styles/form, styles/pagination), `components/styles/toast.styled.ts` (deleted), `content/ContentAdminPage.tsx` + styles, `dashboard/DashboardPage.tsx` + styles, `faqs/FaqsAdminPage.tsx`, `format.ts`, `inquiries/InquiriesPage.tsx` + `InquiryDetails.tsx`, `layout/AdminLayout.tsx` + `AdminNav.tsx` + `AdminTopBar.tsx` + styles, `pricing/PricingAdminPage.tsx`, `projects/ProjectsAdminPage.tsx`, `services/ServicesAdminPage.tsx`, `settings/SettingsAdminPage.tsx`, `team/TeamAdminPage.tsx`, `testimonials/TestimonialsAdminPage.tsx`.
- Untracked (8): `components/Dropdown.tsx`, `components/styles/dropdown.styled.ts`, `components/swal.ts`, and style folders `faqs/styles/`, `inquiries/styles/`, `pricing/styles/`, `services/styles/`, `team/styles/`.
- Git emitted CRLF-normalization warnings for several rewritten files (LF will become CRLF on the next Git touch); informational.
- This save modifies only `workflow/SESSION.md`; no staging, commits, or branch operations were performed.

## Important Files
- Backend: `api/content.mjs`, `api/admin.mjs`, `api/inquiries.mjs`, `api/keepalive.mjs`, `api/backup.mjs`, `api/_lib/*`, `supabase/schema.sql`, `scripts/seed-supabase.mjs`, `scripts/auth-info.mjs`, `scripts/api-dev.mjs`, `vercel.json`, `.env.example`.
- Data/services: `src/data/index.ts`, `src/data/icon-fallback.mjs`, `src/services/index.ts`, `src/services/inquiries.ts`, `src/services/supabase.ts`, `data/database/*.json`, `data/icons.json`.
- State system: `src/components/state/*`, `src/components/skeletons/*`, feature `skeletons/` folders, `src/app/RouteLoading.tsx`, `src/app/RouteErrorPage.tsx`, `src/app/router.tsx`, `src/main.tsx`.
- Admin (new/updated): `src/features/admin/components/{Dropdown,swal,FormDialog,ConfirmDialog,ToastProvider,Pagination,TextField,RecordControls,AdminPage}.tsx`, `layout/{AdminLayout,AdminNav,AdminTopBar}.tsx`, page folders `dashboard/`, `inquiries/`, `content/`, `team/`, `services/`, `faqs/`, `pricing/` with their `styles/` folders, and `src/features/admin/login/*`.
- Docs/workflow: `docs/implementation/README.md` plus `00`–`05`, `AGENTS.md`, `CLAUDE.md`, `README.md`, `workflow/save-session.md`, `workflow/load-session.md`, `workflow/SESSION.md`.

## Issues and Blockers
- **All admin work is uncommitted** — the primary risk; nothing is staged.
- Dev-server stale transforms recurred throughout (fixed per file by touching/nudging; recommend a restart).
- Row-menu pattern and menu styles are duplicated across Inquiries, Team, FAQs, Pricing, and Services — a candidate shared component.
- Deployment is unverified: Vercel env vars (13 names), deploy, production smoke test, cron and backup confirmation are pending.
- Vercel Hobby is personal, non-commercial; EmailJS free tier is 200/month; legal pages are not lawyer-reviewed; no OG image; hero PNGs remain large.
- Phase 05 review: the `NoSuchBucket` discriminator change had no re-review; live retention deletion and the "existing public bucket" path were not exercised. The backup snapshot still contains the earlier QA inquiry.
- No CI; tests cover API rules, backup planning, icon fallback, and map round-trips only; there is no UI test framework.
- `npm install sweetalert2` reported 9 moderate audit advisories (tree-level, not investigated).

## Testing and Verification
- This session: `npm test` 38/38 pass (run after the Dropdown adoption; no API changes since). `npm run typecheck`, `npm run lint`, `npm run check:grid`, and `npm run build` all pass after the final changes (latest build 6,879 modules).
- Live browser checks in the owner's authenticated tab: sidebar collapse/expand, theme toggle circle, dropdown keyboard/selection and custom category, pagination pages, table column alignment, clickable rows and dialog opens, ⋯ menus and boundary states, bulk selection enablement, change-aware save buttons (Content, Settings, FormDialog via native listeners), hover states, Session gate centering (controlled capture, temporary delay removed), SweetAlert2 toast/confirm, and the removed notices/captions.
- Not performed: real create/update/delete round-trips (only one identical-value Website Content save), exhaustive mobile-width sweeps for every page, screen-reader audit, production checks.

## Pending Tasks
- Commit the admin redesign in coherent batches (owner action; Git stays read-only unless asked).
- Optional cleanup: extract the shared row-menu component; review the duplicated modal/menu styles; re-run a responsive and both-theme sweep of every redesigned page; verify real saves/deletes (and clean up any test records).
- Update `AGENTS.md`/`CLAUDE.md`/`README.md` admin sections for the new patterns (SweetAlert2, change-aware saves, Dropdown, 32px titles, row menus, FAQs page, pagination, session gate); optionally add an implementation-phase doc.
- Owner deployment: add the 13 environment variables to Vercel (Production, Preview, Development), deploy, then verify the public site, admin login, and one real inquiry.
- Confirm both crons in the Vercel dashboard and one fresh file in the private `backups` bucket.
- Optional launch polish: optimize the hero PNGs, confirm client permissions/assets, lawyer review of legal copy, add an OG image.
- Keep `workflow/SESSION.md` uncommitted unless the owner asks (it was committed once before as `05958f3`).

## Next Recommended Steps
1. Restart `npm run dev`, review `git diff`, and commit the admin redesign in coherent batches.
2. Update the admin docs to the new behavior; run the responsive/theme sweep and one real create/update/delete pass, cleaning up test records.
3. Proceed with the owner deployment and cron/backup confirmation.
4. Keep Git read-only until the owner asks for commits.

## Important Warnings
- Never expose `SUPABASE_SERVICE_ROLE_KEY`, `EMAILJS_PRIVATE_KEY`, `CRON_SECRET`, `INQUIRY_IP_SALT`, or `ADMIN_*` to the client; only `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` are public. Do not re-enable Supabase sign-ups; keep the owner allowlist, the sole verified TOTP factor pin, and the AAL2 gate.
- Do not lose the uncommitted admin redesign; commit it before other work.
- The dev server can serve stale transforms; restart or touch the file before trusting a mismatch.
- Change-aware saves depend on dirty tracking: keep the FormDialog native form listeners and the Dropdown's bubbling `change` dispatch in step.
- Money formatting is display-only; stored values remain exactly as typed.
- Preserve per-record deletes and moves; do not reintroduce `replaceAll` for single records.
- `schema.sql` is drop/create and `seed-supabase.mjs` wipes tables including real inquiries. Export first.
- Keep the inquiry flow order (honeypot → validation → idempotency → throttle → insert → email) and the salted-IP hashing.
- Keep the public UI decisions and the state system; the `?state=` preview must stay dev-only and production must never add artificial latency.
- `npm run preview` has no API; use `npm run dev` or a Vercel preview for end-to-end checks.
- `/save` writes only `workflow/SESSION.md`.

## Execution Recommendation
- Phase: Admin UI redesign complete locally; uncommitted; deployment pending
- Current mode: not verified
- Recommended next mode: owner review, commits, then deployment
- Current model: DeepSeek V4.1 Flash 1017
- Recommended model: keep the current setup; no escalation needed for review/commits
- Effort: low to medium
- Ultracode: OFF
- Token optimization: follow the commit and deployment checklists; return only if a check fails
- Reason: implementation and local verification are complete; the remaining work is review/commit and owner environment configuration.
