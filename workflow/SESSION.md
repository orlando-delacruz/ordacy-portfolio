# Session Context

## Last Updated
2026-12-03T09:53:56.7310156+08:00

## Project Overview
Ordacy portfolio / lead-gen SPA plus an authenticated CMS. React 19 + Vite 8 + React Router 7 + TypeScript 6 + styled-components 6 front end; Node ESM Vercel functions in `api/`; Supabase Postgres for content, Supabase Auth (password + TOTP) for the owner, Supabase Storage for the private weekly `backups` dump and the public `media` bucket; EmailJS for inquiry notifications. Public pages read one cached payload from `GET /api/content`; admin writes go through `/api/admin` (content) and `/api/upload` (files); the contact form posts to `/api/inquiries`; the hero like button uses `/api/likes`. `data/database/*.json` is the dev seed and static-content source. Conventions in `AGENTS.md` (wins on conflict). Branch `develop`, HEAD `253e4d6`, `origin/develop` matches (pushed). Releases are manual (`vercel --prod --yes --scope orlando-workspace`) because Vercel Git integration is intentionally not connected.

## Current Objective
Owner-driven public UI polish is complete, deployed, and verified. The latest release is `253e4d6` (verified badge resized to match the Name font exactly). No implementation work is in progress; future work continues from owner review comments.

## Requirements and Constraints
- Free tiers only, no payment method: Supabase Free (daily keepalive), Vercel Hobby (personal/non-commercial only), EmailJS Free (200 emails/month).
- Security invariants: `SUPABASE_SERVICE_ROLE_KEY`, `EMAILJS_PRIVATE_KEY`, `CRON_SECRET`, `INQUIRY_IP_SALT`, `LIKES_IP_SALT`, `VIEWS_IP_SALT`, `FEEDBACK_IP_SALT`, `ADMIN_USER_ID`, and `ADMIN_TOTP_FACTOR_ID` are server-only, never behind a `VITE_` name. Admin requests verify bearer token + owner allowlist + pinned verified TOTP factor + AAL2; fail closed when unset. Sign-ups disabled; RLS deny-all with explicit service-role grants.
- Uploads: files go through `POST /api/upload` behind the full admin gate, service-role write to the public `media` bucket; 4 MB cap; MIME and magic-byte validation; UUID keys `<folder>/<uuid>.<ext>`; full public URLs stored; replaced/deleted files removed only when unreferenced. No direct browser-to-Storage writes.
- Content integrity: no samples/placeholders; only real feedback and permissioned projects; empty states are honest; never claim a service is connected before a real send/upload proves it.
- Inquiries: save-first, honeypot before validation/throttle/insert, salted-IP throttle (3/15 min), idempotent retries; database is the record, email the notification.
- Deletes use `remove(id)`; moves use one `update(id, { displayOrder })` per changed record; `replaceAll` (HTTP `PUT`) is import-only.
- `supabase/schema.sql` is drop/create and `scripts/seed-supabase.mjs` wipes every table including real inquiries — export first, never run casually against live data. Live schema changes use the small idempotent SQL files.
- Public UI decisions remain: no active sidebar rails, Menu/Pages groups, custom scrollbars, eye icon before View Profile, name above role, About breakpoints, FAQ `All` label, one icon per control, 44px public / 40px admin controls, 1.5 line-height, one `ClosingCta` + global footer, print rules, scroll contract, reduced motion.
- Modals: all admin modals use `AdminDialog`; `FormDialog` is the create/edit wrapper. Public modals (`Lightbox`) keep no header close button; outside click and Escape dismiss them.
- Social links are site content: `site.socials` holds five `https://` profile URLs, seeded with the owner's profiles. Settings → Social links edits them; a blank value hides that icon. The desktop rail and `SocialIcon.tsx` read the same list.
- Hero stats: Views, Projects, and Likes share one readiness gate, inline skeleton placeholders, a synchronized 800 ms count-up, and a 5 s cap. After the cap the fallback stays and late responses are ignored to avoid one stat moving alone. Counter reveal waits for the entry intro.
- Cover height: the home photo cover is viewport-height-aware (`svh`, with `vh` fallback); the home skeleton uses the same helper so content loading does not shift the hero.
- Avatar ring: 4px and uses `background.default` (light `#F1F7F4`, dark `#061722`); the same ring applies to the initials fallback. The teal hover halo remains.
- Verified badge: owner-requested UI mark, not CMS content. Facebook blue `#1877f2`, white check, `1em` footprint matching the Name font, 1px same-blue edge stroke, check stroke 2.8.
- `/save` writes only `workflow/SESSION.md`; leave it uncommitted unless the owner asks.

## Decisions Made
- Owner social profiles are live in the Supabase `site` document and in `data/database/site.json`; GitHub was normalized from `http://` to `https://`. `scripts/seed-supabase.mjs` now includes `socials` when rebuilding the site row (it previously dropped them).
- Verified badge uses the site name's heading font size: `1em` is exactly 24px at desktop and scales with the fluid Name size on mobile. The badge keeps the blue/white treatment and a bolder blue edge instead of a larger box.
- Cover height uses a shared `photoCoverHeight(theme)` helper: mobile `clamp(9rem, 30svh, 12rem)`, `md+` `clamp(10rem, min(34vw, 40svh), 30rem)`, with `vh` fallbacks. The home skeleton consumes the same helper.
- Avatar ring color is the page background token, not the neutral border token; the ring is 4px at rest. Hover still switches the border to teal and adds the halo.
- Hero stats reveal is intro-aware (`useIntroDone`) and synchronized; subsequent Like changes jump immediately rather than replaying the count-up.
- Trusted client logos never navigate; desktop uses hover, touch uses tap-to-toggle pressed state.
- Project thumbnails use the 23 Card-ready 1200×1200 assets; old replaced media was deleted after reference checks.
- Public modal header close buttons stay removed; admin dialogs retain theirs.
- Vercel Git integration remains disconnected by owner decision; releases use `vercel --prod --yes --scope orlando-workspace`.
- `workflow/SESSION.md` stays uncommitted after saves.

## Completed Work
- `253e4d6` fix: match verified badge to name size — badge `1em` / 24px, production verified 24×24 against Name 23.9995px.
- `b468401` fix: recolor and enlarge verified badge — Facebook blue, white check, prior 1.25em/30px size, bolder edge.
- `07ef2df` fix: use page-colored avatar ring — 4px `background.default`, initials fallback included.
- `d73fc89` content: set owner social profiles — live Supabase site document, seed, seed mapping fix, docs.
- `d34931f` feat: add verified badge and adaptive hero cover — badge, photoCoverHeight helper, skeleton match.
- `b1ad697` fix: clarify profile stat fallback copy.
- `bb7ba7f` fix: synchronize hero stat reveal — one readiness gate, skeleton, intro-aware count-up, 5s fallback.
- `4d6ceb2` fix: activate client logo highlights on touch.
- `3869cf3` content: update project card thumbnails.
- Live social links verified: five rail anchors with the correct owner destinations, `target="_blank"`, `rel="noopener noreferrer"`; `/api/content` includes the same URLs.
- Verified badge verified in production: `#1877f2` fill, white check, 24×24, Name font 23.9995px, no overflow.
- Avatar ring verified in production: computed border equals body background exactly in light (`rgb(241, 247, 244)`) and dark (`rgb(6, 23, 34)`); home and team profiles.
- Cover heights verified: 1440×760 → 304px, 1440×600 → 240px, 1920×1080 → 432px, 768×600 → 240px, 390×844 → 192px, 844×390 → 160px. Skeleton matched 304px and 192px at the same breakpoints.
- Stats verified: all three final values landed in the same animation frame (0 ms spread); no negative frames; intro held values back; fallback path did not jump after late responses.

## Current Implementation State
- Branch `develop`; HEAD `253e4d6`; `origin/develop` `253e4d6` (pushed).
- Working tree: `workflow/SESSION.md` modified (this save; it was already modified before this save). No staged or untracked changes.
- Production runs deployment `dpl_HcADDGAMJCfhnZewEQRXJrnbNxvd` at `https://ordacy-r7nac80pt-orlando-workspace.vercel.app`, aliased to `https://ordacy.vercel.app`, built from `253e4d6`.
- Supabase content: 23 projects with 115 screenshots; live `site.socials` added; the site document otherwise retains its existing fields. Likes/views counters are live.
- Vercel: manual production deploys; keepalive/backup crons were previously registered (not rechecked this session).
- Content delivery: `GET /api/content` uses `public, s-maxage=60, stale-while-revalidate=86400`; content edits can serve stale until the cache revalidates. New deployments get a fresh edge cache.

## Git Changes
- Repository `C:/Users/SSD-ORLANDO/Documents/Project/ordacy-portfolio`; branch `develop`; HEAD `253e4d6`; `origin/develop` `253e4d6`.
- Staged: none. Unstaged: `workflow/SESSION.md` (this snapshot; pre-existing edits were merged). Untracked: none. Deleted/renamed: none.
- Recent commits: `253e4d6` fix: match verified badge to name size; `b468401` fix: recolor and enlarge verified badge; `07ef2df` fix: use page-colored avatar ring; `d73fc89` content: set owner social profiles; `d34931f` feat: add verified badge and adaptive hero cover.
- No Git write commands were run by this save.

## Important Files
- Hero, badge, cover: `src/features/home/sections/Hero.tsx`, `src/features/home/sections/styles/hero.styled.ts`, `src/components/ui/styles/profile-hero.styled.ts`, `src/components/skeletons/styles/skeletons.styled.ts`, `src/app/useIntroDone.ts`, `src/app/boot.ts`, `src/main.tsx`, `src/hooks/useCountUp.ts`.
- Social links/content: `data/database/site.json`, `scripts/seed-supabase.mjs`, `src/data/socials.ts`, `src/components/navigation/DesktopSidebar.tsx`, `src/components/navigation/SocialIcon.tsx`, `src/features/admin/settings/SettingsAdminPage.tsx`.
- Stats: `src/features/home/sections/Hero.tsx`, `src/hooks/useCountUp.ts`.
- Content/seed/API: `api/content.mjs`, `api/admin.mjs`, `data/database/projects.json`, `supabase/schema.sql`.
- Docs/constraints: `AGENTS.md`, `workflow/save-session.md`, `workflow/SESSION.md`.

## Issues and Blockers
- No UI test framework; badge, cover, avatar, social links, and stats were verified in Chromium, not by automated component tests or a screen reader.
- Manual deployment only; pushing does not deploy. Vercel Git integration remains an owner decision.
- Content API cache can serve stale content for up to ~60 seconds (plus stale-while-revalidate). Use a cache-busted query or a new deployment when immediate verification is required.
- A cold production function can exceed the 5 s stats cap: first load after a deployment was observed showing `0 / 23 / 0`; a warm load showed live values. This is the documented fallback, not a new regression.
- `workflow/SESSION.md` remains uncommitted by design.
- Optional pre-existing concerns: large hero PNG assets, npm audit advisories, no lawyer review of legal pages, Vercel Hobby non-commercial restriction, no physical-device verification.
- If an avatar is later placed on a different section surface, the page-colored ring needs a section-level override.

## Testing and Verification
- Fresh this session on `253e4d6`: `npm run typecheck`, `npm run lint`, `npm run check:grid`, and `npm run build` pass; `npm test` **65/65** pass.
- Production badge: computed 24×24, Name font 23.9995px, fill `rgb(24, 119, 242)`, check `rgb(254, 254, 254)`, Name height 40px, no overflow.
- Production avatar: 4px border; light border `rgb(241, 247, 244)` = body background; dark border `rgb(6, 23, 34)` = body background; team profile matched too.
- Production cover: measurements listed above; skeleton/live heights matched at 304px and 192px.
- Production social links: five anchors on the desktop rail with the owner URLs; `/api/content` matched all five; each opens in a new tab with `noopener noreferrer`.
- Production stats: prior frame-sampling verified all three final values in the same frame, intro gating, and the bounded fallback.
- Not performed this session: physical mobile/tablet hardware, screen-reader software, load/performance profiling, a full legal review.

## Pending Tasks
- No active implementation. Continue from owner review comments on the public site.
- If content changes, verify with a cache-busted `/api/content` request or after a fresh deployment.
- Optional future work: optimize hero PNGs, review npm advisories, arrange legal review, add a UI test harness before more interactive changes.
- Keep `workflow/SESSION.md` uncommitted after this save unless the owner asks.

## Next Recommended Steps
1. Resume from `develop` at `253e4d6`; no code action is required.
2. For future changes, run `npm run typecheck`, `npm run lint`, `npm run check:grid`, `npm test`, and `npm run build`, then deploy manually.
3. Verify user-facing changes in Chromium at the affected viewport, in both light and dark themes.
4. Do not connect Vercel to GitHub or commit `workflow/SESSION.md` unless the owner asks.

## Important Warnings
- Never expose `SUPABASE_SERVICE_ROLE_KEY`, `EMAILJS_PRIVATE_KEY`, `CRON_SECRET`, `INQUIRY_IP_SALT`, `LIKES_IP_SALT`, `VIEWS_IP_SALT`, `FEEDBACK_IP_SALT`, or `ADMIN_*` to the client; only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are public.
- Keep the admin allowlist, pinned sole TOTP factor, AAL2 gate, and disabled sign-ups.
- The `media` bucket is public by design; `backups` must stay private. New keys are `<folder>/<uuid>.<ext>` inside `media`, never `media/...`.
- Do not run `supabase/schema.sql` against live data; it drops and recreates tables. Do not run `seed-supabase.mjs` casually; it wipes real inquiries.
- Keep the inquiry order (honeypot → validation → idempotency → throttle → insert → email) and salted-IP hashing.
- Keep the socials in the live site document and `data/database/site.json` in step; the seed script must keep `socials: site.socials`.
- Keep the badge at `1em` to match the Name font; the blue is an owner-requested one-off color, not a theme action token.
- Keep the avatar ring on `background.default`; a different section surface needs an override.
- Keep the stats 5 s fallback freeze and the intro-aware reveal; do not reintroduce per-counter fetches or staggered animation.
- `npm run preview` has no API; use `npm run dev` or a Vercel deployment.
- Restart the dev server after editing `api/_lib` or `.env.local`; stale shared-module imports can cause API failures.
- Pushing does not deploy; production is manual by owner decision.
- Existing hero PNGs are large; performance work is still optional.

## Execution Recommendation
- Phase: owner public UI review polish complete, deployed, and verified
- Current mode: implementation complete
- Recommended next mode: monitor / await owner review; optional polish only
- Current model: DeepSeek V4.1 Flash 1017 (from the harness; not independently verified)
- Recommended model: keep current setup; no escalation needed
- Effort: low for review/monitoring; medium for optional UI or performance work
- Ultracode: OFF
- Token optimization: use this snapshot instead of replaying the session; stop on the first failed check
- Reason: the latest production release is verified and no implementation work remains open
