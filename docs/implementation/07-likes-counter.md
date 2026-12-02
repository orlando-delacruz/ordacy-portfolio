# Phase 07 — Public likes counter

**Goal:** replace the static Likes figure with a shared anonymous counter. A click
adds one for every visitor; unliking removes it, and the count persists in Supabase.

**Status:** completed (`e03b17e`) — local checks, the live API, the hero in production,
the per-IP throttle, and the Settings fallback were verified on 2026-12-02.

**Prerequisites:** Phase 06 completed (`6640409`), including the public `media`
bucket and its authenticated upload API.

## Locked decisions

1. **Public endpoint, server-owned data.** `GET/POST /api/likes` is public by
   design; the `likes` table is RLS deny-all and written only with the service role.
2. **One row per browser.** A random UUID lives in `localStorage`
   (`ordacy-visitor-id`); the server stores `visitor_id`, a salted IP hash, and a
   `liked` flag. Toggling updates the same row.
3. **Salted IP hash only.** `LIKES_IP_SALT` (server only) hashes the client address
   for throttling; the raw address is never stored or logged. A missing salt fails
   closed with `503`.
4. **Bounded new visitors.** At most 12 new visitor rows per IP per 15 minutes.
   Toggles on an existing visitor bypass the limit. Anonymous likes are still
   inflatable by a determined visitor; the limit only slows it.
5. **Live count, content fallback.** The hero reads the live count. The Settings
   Likes value is only a fallback while the counter loads, and a blank value hides
   the Likes stat.
6. **No new build dependency.** The API reuses the shared client-address helpers
   extracted from the inquiry endpoint.

## Steps

- [x] **1. Schema.** Add `public.likes` with indexes, RLS deny-all, revokes, and
  explicit service-role grants to `supabase/schema.sql`. Add `supabase/likes.sql`
  as the one-time live migration. Never run `schema.sql` on live.
- [x] **2. Shared request helpers.** Move `hashIp`/`clientIp` from
  `api/_lib/inquiries.mjs` into `api/_lib/request.mjs`; re-export from inquiries so
  the existing tests and handler keep their imports.
- [x] **3. Rules and endpoint.** `api/_lib/likes.mjs`: strict UUID v4 visitor ids,
  `like`/`unlike` actions, and the per-IP new-visitor window. `api/likes.mjs`:
  `GET ?visitor=<uuid>` returns `{ count, liked }`; `POST { visitorId, action }`
  upserts and returns the new count. Errors: `400` invalid input, `429` throttled,
  `503` missing salt/config, `500` storage failure; `Cache-Control: no-store`.
- [x] **4. Client.** `src/services/likes.ts` owns the visitor id and the two
  requests. The hero loads the count once, toggles optimistically, rolls back on
  failure, guards double-clicks, and announces the count with `aria-live`. The
  existing local liked cache remains the pre-load fallback.
- [x] **5. Settings.** Relabel the Likes field as a fallback; blank hides the stat;
  the live count overrides the value once loaded.
- [x] **6. Tests and docs.** `tests/likes.test.mjs` covers visitor/action validation
  and the throttle window. Update `AGENTS.md`, `CLAUDE.md`, `README.md`,
  `.env.example`, this index, and the privacy policy note.

## Verification

- [x] `npm test`, `npm run lint`, `npm run typecheck`, `npm run check:grid`, and
  `npm run build` pass.
- [x] Pure tests cover malformed visitor ids, unknown actions, the 12-per-15-minute
  limit, expired rows, and invalid timestamps.
- [x] `supabase/likes.sql` run once in Supabase; `LIKES_IP_SALT` set in
  `.env.local` and Vercel (Production, Preview, Development).
- [x] Live: the API like/unlike and the production hero updated the same count;
  reload persisted the like; unlike decremented; console clean.
- [x] Throttle: the 13th new visitor id from one IP in the window returned `429`
  (verified against the local API; all test rows removed afterwards).
- [x] Settings shows `Likes fallback` with the fallback/hide hint; blank hides the
  stat (source + text verified locally).

## Checkpoint

With the table and salt in place, open the homepage in two browsers and click like in
one; the other shows the new count after reload. Unlike and confirm it returns. Delete
any test rows so the public count starts from a known number.

## Non-goals

No authenticated likes, no CAPTCHA, no per-post likes, no admin reset UI, no realtime
push, and no analytics on who liked. The count is engagement, not an audit metric.

## Commit

`feat: add the public likes counter`
