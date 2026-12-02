# Session Context

## Last Updated
2026-12-02T15:29:09+08:00

## Project Overview
Ordacy portfolio / lead-gen SPA plus an authenticated CMS. React 19 + Vite 8 + React Router 7 + TypeScript 6 + styled-components 6 front end; Node ESM Vercel functions in `api/`; Supabase Postgres for content, Supabase Auth (password + TOTP) for the owner, Supabase Storage for the private weekly `backups` dump and the public `media` bucket; EmailJS for inquiry notifications. Public pages read one cached payload from `GET /api/content`; admin writes go through `/api/admin` (content) and `/api/upload` (files); the contact form posts to `/api/inquiries`. `data/database/*.json` is the dev seed and static-content source. Conventions in `AGENTS.md` (wins on conflict). Implementation docs live in `docs/implementation/` (00–06); the implementation review lives in `docs/review/implementation-review.md`. Branch `develop`, HEAD `6ee6edf`, `origin/develop` matches (pushed).

## Current Objective
Maintain the shipped phase 06 uploads and CMS. The four Low implementation-review findings are fixed, committed, and recorded as Resolved in the review report; the report is committed. The latest fixes are not yet live: Vercel Git integration is intentionally **not** connected (owner declined), so production updates only through a manual `vercel --prod`. Remaining open review items: one Medium (pushes do not auto-deploy; owner chose manual deploys) and four Informational findings.

## Requirements and Constraints
- Free tiers only, no payment method: Supabase Free (daily keepalive), Vercel Hobby (personal/non-commercial only), EmailJS Free (200 emails/month).
- Security invariants: `SUPABASE_SERVICE_ROLE_KEY`, `EMAILJS_PRIVATE_KEY`, `CRON_SECRET`, `INQUIRY_IP_SALT`, `ADMIN_USER_ID`, `ADMIN_TOTP_FACTOR_ID` are server-only, never behind a `VITE_` name. Admin requests verify bearer token + owner allowlist + pinned sole verified TOTP factor + AAL2; fail closed when unset. Sign-ups disabled; RLS deny-all with explicit service-role grants.
- Uploads: files go through `POST /api/upload` behind the full admin gate, service-role write to the public `media` bucket; 4 MB cap; MIME and magic-byte validation; UUID keys `<folder>/<uuid>.<ext>`; full public URLs stored; replaced/deleted files removed by the API. No direct browser-to-Storage writes. No new env vars.
- Cleanup safety: media keys are deleted only when no current row still references them (`unreferencedMediaKeys`); the host check in `parseMediaUrl` uses the Supabase origin on the admin path; a failed reference read skips deletion.
- Content integrity: no samples/placeholders; only real feedback and permissioned projects; empty states are honest; never claim a service is connected before a real send/upload proves it.
- Inquiries: save-first, honeypot before validation/throttle/insert, salted-IP throttle (3/15 min), idempotent retries; database is the record, email the notification.
- Deletes use `remove(id)`; moves use one `update(id, { displayOrder })` per changed record; `replaceAll` (HTTP `PUT`) is import-only.
- `supabase/schema.sql` is drop/create and `scripts/seed-supabase.mjs` wipes every table including real inquiries — export first, never run casually against live data.
- Public UI decisions remain (no active sidebar rails, Menu/Pages groups, custom scrollbars, eye icon before View Profile, name above role, About breakpoints, FAQ `All` label, one icon per control, 44px public / 40px admin controls, 1.5 line-height, one `ClosingCta` + global footer, print rules, scroll contract, reduced motion).
- Admin UI: Quiet Authority tokens, both themes; every button carries an icon and bold text; save/reset disabled and dimmed at no changes; SweetAlert2 toasts/confirms; money formatting display-only; row ⋯ menus; 32px page titles; 5rem collapsed sidebar; session gate loader.
- Modals: all admin modals use `AdminDialog`; `FormDialog` is the create/edit wrapper and requires an icon; read views compose `AdminDialog` + `DialogKit`; confirmations stay SweetAlert2. The banner stays dark teal in both themes.
- Labels: required = red `*` beside the title (`danger.text`); optional = inline `(Optional)`; no right-aligned Optional. Markers must match actual validation. Text inputs carry `aria-required`; custom Dropdown/IconSelect labels include screen-reader-only "required"; FileField/ShotsField action names include the field label and required/optional state.
- Upload lock: `FormDialog` counts active uploads through `UploadActivityContext`, disables Save and blocks implicit submit while any field uploads.
- Controls: file and screenshot actions in dialogs use the 40px `$lg` `IconButton`; table row icon buttons stay 36px; public controls 44px.
- Review protocol: the sole report is `docs/review/implementation-review.md`, updated only through the bundled `report.py`; do not hand-edit it.
- `/save` writes only `workflow/SESSION.md`; leave it uncommitted unless the owner asks.

## Decisions Made
- File uploads go through the authenticated API rather than direct-to-Storage, so the API stays the single security boundary. No storage RLS policies.
- Records store the full public Storage URL; public renderers and data types are unchanged; legacy external URLs keep working until re-uploaded.
- Cleanup lives in `api/admin.mjs` (diff on PATCH/DELETE/PUT), best-effort and never failing a save; it now loads the resource's current rows and deletes only unreferenced keys.
- `parseMediaUrl` compares the Supabase origin when supplied. The base URL is still optional; making it required remains an Informational finding.
- Hidden file inputs are controlled (`value` + `readOnly`). Hidden inputs reflect the value attribute, so `defaultValue` would overwrite an uploaded URL on re-render.
- Centralized modal: `AdminDialog` + `DialogKit` in `src/features/admin/components/`; `Lightbox` gained an optional `feature` header (public dialogs keep the default). Read view `InquiryDetails` uses the same shell.
- Required/optional markers were derived from each page's validation; two markers (Services audience, Pricing fits) were removed because no validation enforced them. Optional project `details`/`challenge`/`solution` now accept blank strings.
- Accessibility: `aria-required` on text controls; FileField/ShotsField buttons include the field name and state; custom labels use `F.SrOnly` "required"; hints/errors are referenced with `aria-describedby`.
- Upload progress is tracked with a small `UploadActivityContext`; `FormDialog` disables Save and guards submit while any upload is active.
- File dialog controls use a 40px `$lg` IconButton variant; table row controls remain 36px.
- Vercel Git integration is deliberately not connected (owner decision); releases use manual `npx vercel --prod`. Production currently runs build `4r4n4tpau` from `7ce3ff7`; the latest fixes are not deployed.
- The implementation review is the canonical evidence log: 4 Low findings Resolved with fresh evidence; 5 open (1 Medium, 4 Informational).
- The dev server caches shared `api/_lib` imports; restart it after editing those files. Restarting did **not** clear the admin session this run.
- A dev server stale-transform showed `IMAGE_HINT is not defined` once; touching the file or restarting clears it.

## Completed Work
- Phase 06 from `docs/implementation/06-file-uploads.md`: `api/upload.mjs` (POST/GET/DELETE), `api/_lib/upload.mjs`, `api/_lib/storage.mjs`, `readBinaryBody`, cleanup in `api/admin.mjs`, backup refactor onto the shared Storage helpers, `src/services/uploads.ts`, `FileField`, `ShotsField`, Settings storage status, tests, and docs.
- Centralized modal across all admin dialogs; read-view `InquiryDetails`; all 8 create/edit pages rewired; old project-dialog styles and `DialogBody` removed.
- Red `*` / inline `(Optional)` labels, login password reveal toggle, project-dialog URL move, and media-card redesign.
- Review fixes: media host check, marker/validation alignment, stale team copy, blank optional project fields, OG hint, spoofed-MIME test, 48 tests.
- Low-finding fixes: upload/save lock via `UploadActivityContext`; `aria-required` and named file actions; screen-reader required text on custom labels; shared-media reference guard with `unreferencedMediaKeys`; 40px file/dialog controls.
- Upload checkpoint: team photo, dark photo, and resume uploaded to Storage (public URLs 200; profile renders them); gallery upload verified then deleted with object cleanup; project thumbnail + screenshot verified then deleted with both objects cleaned up; 1200×630 OG image uploaded and live in `og:image`.
- Deployment: production `https://ordacy.vercel.app` (also `ordacy-4r4n4tpau-orlando-workspace.vercel.app`), deployment `4r4n4tpau` from `7ce3ff7`; 13 Vercel env vars present; both crons registered; keepalive 204; backup 200 wrote `backups/2026-12-02.json`; private bucket confirmed.
- Implementation review written and committed at `docs/review/implementation-review.md` (run `f24d4e39…`, verify run `b805d707…`).

## Current Implementation State
- Branch `develop`; HEAD `6ee6edf`; `origin/develop` `6ee6edf` (pushed). All code and the review report are committed.
- Working tree: `workflow/SESSION.md` modified by this save only; no staged or untracked changes.
- Dev server is running on `http://localhost:5173` with the current code (restarted after the `api/_lib` edits); the admin session survived the restart.
- Production is one release behind the repo: latest production build is `4r4n4tpau` from `7ce3ff7`; commits `22741e4` (fixes) and `6ee6edf` (report) are not deployed. No Git-triggered deploys.
- Supabase: team photo/dark photo/resume now use `media` URLs; OG image set on the home SEO record; gallery and projects are empty; 1 real inquiry remains. No test records were left behind.
- Vercel env vars/crons confirmed. The private `backups` bucket holds `2026-11-20.json` and `2026-12-02.json`.

## Git Changes
- Repository `C:/Users/SSD-ORLANDO/Documents/Project/ordacy-portfolio`; branch `develop`; HEAD `6ee6edf`; `origin/develop` `6ee6edf`.
- Staged: none. Unstaged: `workflow/SESSION.md` (this save). Untracked: none.
- Recent commits: `6ee6edf` docs: record implementation review and resolutions; `22741e4` fix(admin): close upload, accessibility, and cleanup findings; `7ce3ff7` fix: allow blank optional project fields and correct the OG hint; `23270bf` fix: verify media hosts and align admin labels with validation; `62aaad1` fix(admin): keep uploaded media URLs in hidden form fields; `084ec8b` feat(admin): unify dialogs, labels, and project media polish; `6640409` feat(uploads): store admin media in Supabase Storage; `45d316c` fix(admin): remove the public page label from Website Content.
- No Git write commands were run by this save.

## Important Files
- Upload backend: `api/upload.mjs`, `api/_lib/upload.mjs`, `api/_lib/storage.mjs`, `api/_lib/http.mjs`, `api/admin.mjs`, `api/backup.mjs`.
- Upload client/UI: `src/services/uploads.ts`, `FileField.tsx`, `ShotsField.tsx`, `upload-activity.tsx`, `styles/file-field.styled.ts`, `SettingsAdminPage.tsx`.
- Shared modal/forms: `AdminDialog.tsx`, `DialogKit.tsx`, `FormDialog.tsx`, `TextField.tsx`, `styles/dialog.styled.ts`, `styles/form.styled.ts`, `styles/admin-ui.styled.ts`, `src/components/ui/Lightbox.tsx` + styles.
- Review/report: `docs/review/implementation-review.md`, `docs/implementation/06-file-uploads.md`.
- Docs/workflow: `AGENTS.md`, `CLAUDE.md`, `README.md`, `workflow/SESSION.md`, `workflow/save-session.md`, `workflow/load-session.md`.

## Issues and Blockers
- Production is not Git-connected (owner declined). Pushing does not deploy; the latest fixes are not live until a manual `npx vercel --prod`.
- Review findings still open: Medium `IR-E2A5CEB4CFC0E788` (deployment automation) and Informational `IR-29191FDFB3068545` (optional host guard), `IR-CF2FC552438A53B3` (duplicated upload flow), `IR-AFC2D170FC3BEB45` (backup missing-object semantics), `IR-47D184863732A4F3` (admin banner in public Lightbox).
- Orphaned media from abandoned dialogs is a documented phase 06 non-goal; cancelled uploads leave objects unless deleted manually.
- No UI test framework; the upload-lock and accessibility fixes were verified in Chromium, not by automated component tests or a screen reader.
- Dev server shared-module cache requires a restart after editing `api/_lib`.
- 9 moderate npm audit advisories (tree-level, from the earlier SweetAlert2 install; not investigated).
- Hero PNGs remain large; no lawyer review of legal pages; Vercel Hobby is non-commercial only; row-menu pattern is duplicated across five admin pages.

## Testing and Verification
- Fresh this session: `npm test` 48/48 pass; `npm run lint`, `npm run typecheck`, `npm run check:grid`, `npm run build` all pass.
- Browser (Chromium, local admin): Save disabled and labelled "Uploading…" during a delayed `/api/upload`, re-enabled with the normal label after; hidden input held the new URL; Remove Photo measured 40×40; Title/Name expose `aria-required="true"`; Type label reads "Type required"; file actions read "Upload Thumbnail, required" and "Add screenshot to Gallery screenshots".
- Review report updated via `report.py` and read back: 4 Resolved, 5 Open.
- Earlier production checks: home + og:image, team profile + resume, admin login, 401 on unauthenticated admin/upload, invalid inquiry 400, keepalive 204, backup 200, crons listed.
- Not performed: screen-reader software, production deploy of the latest fixes, a real inquiry submission, load/performance measurement.

## Pending Tasks
- Manually deploy the latest commits when desired: `npx vercel --prod`, then smoke-test the public site and admin.
- Optional: resolve the four Informational review findings; add a UI test harness before further upload/dialog work; optimize hero PNGs; investigate npm audit advisories; arrange legal review.
- Keep `workflow/SESSION.md` uncommitted after this save unless the owner asks.
- Do not connect Vercel to GitHub unless the owner changes their decision.

## Next Recommended Steps
1. Deploy `22741e4`/`6ee6edf` manually and verify production (admin upload lock and a11y included).
2. Decide whether to address the four Informational findings; the host-guard one is the most defense-in-depth relevant.
3. Keep the implementation report current via `report.py`; run `/save` after the next meaningful change.

## Important Warnings
- Never expose `SUPABASE_SERVICE_ROLE_KEY`, `EMAILJS_PRIVATE_KEY`, `CRON_SECRET`, `INQUIRY_IP_SALT`, or `ADMIN_*` to the client; only `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` are public. Keep the allowlist, sole TOTP pin, AAL2 gate and sign-ups disabled.
- The `media` bucket is public by design; the `backups` bucket must stay private. New keys are `<folder>/<uuid>.<ext>` inside `media`, never `media/...`.
- Cleanup deletes only keys parsed from the Supabase media URL and only when no current row references them; external URLs are never deleted. Keep `fileUrls`/`removedMediaKeys` in step with new media fields.
- Keep hidden file inputs controlled; `defaultValue` on a hidden input reintroduces the stale-URL bug.
- `FormDialog` requires an icon; new create/edit dialogs use `AdminDialog`; read views use `AdminDialog` + `DialogKit`; do not reintroduce the old plain layout or a right-aligned "Optional".
- Keep the upload activity lock: Save must stay disabled while `UploadActivityContext` reports an active upload.
- Required markers must match validation; text controls use `aria-required`; custom labels keep the screen-reader "required" text.
- Money formatting is display-only; stored values remain exactly as typed. Per-record deletes/moves only; `replaceAll` is import-only.
- `schema.sql` is drop/create and `seed-supabase.mjs` wipes tables including real inquiries — export first.
- Keep the inquiry order (honeypot → validation → idempotency → throttle → insert → email) and salted-IP hashing.
- Keep public UI decisions and the state system; `?state=` preview is dev-only, production never adds artificial latency.
- `npm run preview` has no API; use `npm run dev` or a Vercel preview/deploy.
- Restart the dev server after editing `api/_lib`; stale shared-module imports cause API failures.
- Pushing does not deploy; production is manual by owner decision.

## Execution Recommendation
- Phase: maintenance after phase 06 + review; four Low findings resolved and reported; latest fixes not yet deployed
- Current mode: implementation (verified this session)
- Recommended next mode: owner deploy decision, then optional Informational cleanups
- Current model: DeepSeek V4.1 Flash 1017 (from the harness; not independently verified)
- Recommended model: keep current setup; no escalation needed
- Effort: low for the manual deploy; medium for the remaining Informational cleanups
- Ultracode: OFF
- Token optimization: use the review report IDs instead of re-reviewing resolved findings; stop on the first failed check
- Reason: implementation and local/prod verification are complete; remaining work is deployment and optional polish
