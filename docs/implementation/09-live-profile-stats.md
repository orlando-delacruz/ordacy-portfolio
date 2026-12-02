# Phase 09 — Live Views and Projects stats

**Goal:** replace the static Views and Projects figures in the homepage hero with
real values. Views becomes a shared anonymous counter; Projects counts published
project records.

**Status:** completed (`a47c504`, animation follow-up `1019835`) — the live SQL,
Vercel environment variable, production hero, 30-minute dedupe, direct-page
recording, per-IP throttle, count-up motion, and reduced-motion jump were verified on
2026-12-02. Production: https://ordacy.vercel.app.

**Prerequisites:** Phase 08 completed (`5d10741`), including the public feedback form
and its pending admin review.

## Locked decisions

1. **Projects comes from content.** The hero reads `projects.length` from the same
   published `/api/content` payload the Projects page uses. There is no manual count.
2. **One row per visitor session.** `POST /api/views` records a row keyed by
   `(visitor_id, bucket_start)`, where `bucket_start` is the start of the current
   30-minute window. Retries and refreshes inside the window are no-ops.
3. **All public pages count.** `RootLayout` records a view once per page load. The
   hero reuses the same in-flight request to display the returned total, so a Home
   load still sends one request.
4. **Salted IP hash only.** `VIEWS_IP_SALT` (server only) hashes the client address
   to bound how fast new visitor rows can appear. The raw address is never stored or
   logged. A missing salt fails closed with `503`; the hero keeps the Settings
   fallback.
5. **Bounded new visitors.** At most 12 new visitor rows per IP per 15 minutes.
   Later sessions for an existing visitor bypass the limit. Throttled requests still
   return `200` with the current total so the stat keeps working.
6. **Settings keeps fallbacks.** Views and Likes remain editable fallbacks shown
   while a counter loads; the Projects field is removed. Projects always renders, even
   at zero.
7. **No new dependency.** The API reuses the shared visitor id and client-address
   helpers extracted for the likes counter.

## Steps

- [x] **1. Schema.** Add `public.views` with a composite primary key, an index on
  `(ip_hash, created_at)`, RLS deny-all, revokes, and an explicit service-role grant
  to `supabase/schema.sql`. Add `supabase/views.sql` as the one-time live migration.
  Never run `schema.sql` on live.
- [x] **2. Rules and endpoint.** `api/_lib/views.mjs`: 30-minute bucket and the
  per-IP new-row window. `api/views.mjs`: `POST { visitorId }` upserts the session row
  and returns `{ count }`; `400` invalid input, `405` wrong method, `503` missing
  config, `500` storage failure; `Cache-Control: no-store`.
- [x] **3. Client.** Extract `getVisitorId()` into `src/services/visitor.ts`.
  `src/services/views.ts` memoizes one request per page load. `RootLayout` records;
  `Hero` displays the count and falls back to the Settings Views value.
- [x] **4. Projects and Settings.** Hero reads `projects.length`. Remove the Projects
  field, relabel Views/Likes as fallbacks, and drop `profileStats.projects` from the
  site type, rules, seed JSON, and tests.
- [x] **5. Privacy and docs.** Update the automatic-collection paragraph in
  `legal.json`, `.env.example`, `README.md`, `AGENTS.md`, `CLAUDE.md`, and this index.
- [x] **6. Tests.** `tests/views.test.mjs` covers bucket boundaries and the throttle
  window; `tests/rules.test.mjs` confirms legacy `profileStats.projects` is dropped.
- [x] **7. Count-up motion.** `src/hooks/useCountUp.ts` eases each numeric stat toward
  its target over 800 ms with an ease-out curve. The animated text is `aria-hidden`;
  a visually hidden final value keeps screen readers and the Likes live region on the
  settled number. Reduced-motion visitors jump straight to the target.

## Verification

- [x] `npm test`, `npm run lint`, `npm run typecheck`, `npm run check:grid`, and
  `npm run build` pass.
- [x] `supabase/views.sql` run once in the live Supabase SQL editor; the table, index,
  RLS, and grants were created.
- [x] `VIEWS_IP_SALT` set in `.env.local` and Vercel (Production, Preview,
  Development).
- [x] Local API: first POST returned `1`, the same visitor in the same bucket returned
  `1`, `GET` returned `405`, and an invalid visitor id returned `400`.
- [x] Local browser: the hero showed the live Views total and `7` Likes; a reload in
  the same bucket did not increment; console had no errors.
- [x] Direct `/projects` load recorded one session; repeating the same visitor did not.
- [x] Throttle: 12 new visitor rows were accepted, then the count stayed flat while the
  endpoint kept returning `200`. All test rows were deleted afterwards.
- [x] Production: the live hero shows the live counter, and a reload in the same
  30-minute bucket does not increment it; the console was clean.
- [x] Count-up: local samples showed Views `0 → 14 → 17`; with
  `prefers-reduced-motion: reduce` emulated, the same samples jumped `0 → 17` with no
  intermediate frames. The visible and accessible stat values matched after settling.
- [ ] Admin Settings save with the slimmer stats document (requires the owner's TOTP
  session). The rules test covers the dropped `projects` field; a live save is still
  pending.

## Checkpoint

Open the homepage in production, confirm Views matches the database row count and
Projects matches the published project count, then reload and confirm Views does not
increase. Open `/projects` directly in a fresh browser session and confirm it records
a session without changing the count for an existing visitor.

## Non-goals

No third-party analytics, no unique-visitor dedupe beyond the 30-minute session, no
admin dashboard chart, no realtime push, and no CAPTCHA. Anonymous counts are not
tamper-proof; the throttles only slow inflation.

## Commit

`feat: add live profile views and project count`
`feat: animate the hero stat counters`
