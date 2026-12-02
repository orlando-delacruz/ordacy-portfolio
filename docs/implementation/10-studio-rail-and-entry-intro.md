# Phase 10 — Studio rail and entry intro

**Goal:** replace the flat desktop sidebar with an identity-led studio rail and add
a brand entry sequence that resolves into the page at every viewport size.

**Status:** completed (`8d9c82f`, deployed `dpl_3WhXwJ95KxSg7iekWg1jp71Qnqda`) —
the intro, rail, and placeholder social links were verified on
https://ordacy.vercel.app. The owner still needs to save the real profile URLs in
Settings with a TOTP session.

## Locked decisions

1. **Studio rail, not a personal profile.** The rail uses the Ordacy 3D mark,
   tagline, and markets from `site`; no invented social profiles or verification.
2. **Five social links are site content.** `site.socials` holds Facebook,
   Instagram, GitHub, LinkedIn, and TikTok URLs. They are edited in
   Admin → Settings → Social links. A blank field hides that icon; non-empty
   values must be absolute `https://` URLs.
3. **Placeholders are real links.** Each platform root is seeded as the initial
   value. The public rail and admin form fall back to those placeholders when the
   live site document predates the field, so no SQL backfill is required. The
   first Settings save persists the object.
4. **Entry intro is a first-visit home experience.** It plays once per tab
   session, skips deep links, back/forward navigation, and reduced motion, and
   runs at every viewport size. `?intro=1` replays it; `?intro=0` suppresses it.
   It is skipped under `prefers-reduced-motion: reduce`.
5. **The intro hands off to the rail.** The mark flies to the visible boot target
   (sidebar on desktop, Top Bar on mobile) while the shell reveals. It is
   decorative (`aria-hidden`), has a real Skip intro button, and Escape skips.
6. **No new dependency.** Brand marks are local monochrome SVGs; the sequence
   uses the Web Animations API and styled-components tokens.

## Steps

- [x] **1. Site content.** Add `SocialLinks` to `SiteRecord`, seed five platform
  placeholders in `data/database/site.json`, and add
  `src/data/socials.ts` with the ordered platform list, defaults, and
  `resolveSocialLinks()`.
- [x] **2. Server rules.** Add optional-https validation for all five URLs in
  `sanitizeSiteDocument`; update the rules fixture and add valid, blank, invalid,
  and missing-object tests.
- [x] **3. Admin.** Add Settings → Social links with five URL fields, per-field
  errors, a dirty-state Save, and blank-to-hide behavior. Normalize the loaded
  site document once so every Settings save carries the social fields.
- [x] **4. Rail.** Widen the expanded rail to `18.75rem` (300px), add the
  identity block, five 44px social links, 44px nav rows, active beacon, and the
  collapsed rail. Theme toggle stays in the Top Bar.
- [x] **5. Intro.** Add `src/app/BootIntro.tsx`, `boot.ts`, the styled timeline,
  the inline pre-hydration veil, and the `is-booting` reveal contract. Mount the
  intro in its own `#boot-root` before content loading; it holds its Ready frame
  until `RootLayout` calls `markAppReady()`, so the intro covers the content
  fetch instead of waiting behind the plain veil.
- [x] **6. Responsive and accessibility.** Verify 320, 390, 1024, and 1440
  widths; reduced-motion bypass; Skip/Escape; focus returns to `#main-content`
  on skip; social labels and new-tab attributes.
- [x] **7. Production.** Deploy; confirm the rail, placeholders, and intro on the
  live site. Owner saves the real profile URLs in Settings; the public rail
  updates after the content cache refreshes (about 60 seconds).

## Verification

- [x] `npm test` — 65 tests pass, including the five social URL rules.
- [x] `npm run lint`, `npm run typecheck`, `npm run check:grid`, `npm run build`.
- [x] Local browser: intro visible at 320, 390, 1024, and 1440; title and
  pipeline fit; skip works; `?intro=1` replays; reduced motion bypasses it.
- [x] Local rail: 300px desktop / 84px collapsed, five social links with
  `target="_blank"` and `rel="noopener noreferrer"`, placeholder hrefs, light and
  dark themes.
- [ ] Admin browser save with the owner TOTP session (sign-in required).
- [x] Production deployment and live intro/rail checks; the owner's social URL
  save and the subsequent content refresh remain.
