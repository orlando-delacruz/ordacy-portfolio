# Phase 08 — Public testimonial feedback + admin review

**Goal:** let visitors submit feedback on `/testimonials`, keep every submission
pending and unpublished, and give the owner a review queue to edit/translate it to
English, approve + publish it, reject it, or delete it.

**Status:** completed (`5d10741`) — the schema, env, modal form, admin review, reject,
delete, honeypot, throttle, and production flow were verified on 2026-12-02. Vercel's
60-second content cache can delay the public appearance/removal after approval.

**Prerequisites:** Phases 00–07 completed, including the public site, the admin CMS,
the likes counter, and the shared admin dialog kit.

## Locked decisions

1. **Submissions are not content.** Every public submission is stored in
   `testimonials` with `status = pending`, `isPublished = false`, and its server-owned
   id/initials/order/timestamps. A client cannot set status, publish, order, or id.
2. **Admin review is the only publish path.** Pending rows appear in a Pending tab.
   Review opens the edit dialog; the owner edits/translates the quote to English
   without adding claims, then sets Approved and Publish. Reject keeps the row but
   hides it; Delete removes it permanently.
3. **Consent is stored.** The public form requires a consent checkbox covering
   publication with name/role/company and editing/translation. Public rows store
   `consent = true`; admin-created rows default `false`.
4. **Spam protection.** Hidden `website` honeypot plus a salted IP throttle of three
   submissions per 15 minutes (`feedback_throttle`, `FEEDBACK_IP_SALT`). Raw IPs are
   never stored or logged. No CAPTCHA in this phase.
5. **No email notification.** The admin dashboard shows the pending count and the
   Testimonials page defaults to the Pending tab. EmailJS feedback notifications are
   a possible later phase.
6. **The form lives in a modal.** A **centered Give us feedback button** renders
   immediately after the testimonial cards — or the empty-state panel, which no longer
   carries its own Start a project action — and before the journey. There is no
   heading or description block above it. The form mounts in a public `Lightbox`
   after the click and is absent from the DOM while closed.

## Steps

- [x] **1. Schema.** Add `rejected` to the testimonial status check, `consent boolean
  not null default false`, and `feedback_throttle` to `supabase/schema.sql`. Add the
  idempotent live migration `supabase/testimonial-feedback.sql`.
- [x] **2. Types and maps.** Extend `TestimonialStatus`, add `consent` to
  `TestimonialRecord`, `TESTIMONIAL_COLUMNS`, and `mapTestimonial`.
- [x] **3. Public rules.** `api/_lib/feedback.mjs`: trim/length checks for name, role,
  company, quote; optional 1–5 rating; required consent; Unicode-safe initials; build
  the pending/unpublished record.
- [x] **4. Public endpoint.** `POST /api/testimonials` with honeypot, validation,
  throttle, server-owned order, and service-role insert. `400` field errors, `429`,
  `503` missing config, `500` failure; `201 { ok: true }`.
- [x] **5. Public form.** `feedback.ts` client service and a centered **Give us
  feedback** button (no section heading) that opens a `Lightbox` modal with name,
  role, company, feedback, optional rating, consent, and privacy link. The form is
  not in the page DOM until the button is clicked. Success copy states that feedback
  may be edited/translated before publishing.
- [x] **6. Admin review.** Rejected status, All/Pending/Approved/Rejected tabs with
  counts (default Pending when present), pending Review/Reject/Delete actions, consent
  badge, English-cleanup quote hint, and a pending note on the dashboard.
- [x] **7. Tests and docs.** `tests/feedback.test.mjs`; rules/map coverage for
  rejected/consent; `AGENTS.md`, `CLAUDE.md`, `README.md`, `.env.example`, this index,
  and the privacy policy.

## Verification

- [x] `npm test`, `npm run lint`, `npm run typecheck`, `npm run check:grid`, and
  `npm run build` pass.
- [x] Pure tests cover validation, consent, rating, initials (including non-Latin),
  and the server-owned record shape.
- [x] `supabase/testimonial-feedback.sql` run once in Supabase; `FEEDBACK_IP_SALT` in
  `.env.local` and Vercel (Production, Preview, Development).
- [x] Live: the production modal submitted → Pending in the admin; the quote was
  edited; Approve + Publish → appeared publicly; Reject → hidden; Delete → gone.
- [x] Honeypot returned success without a row; the fourth submission from one IP in
  the window returned `429` (local API; test rows removed).
- [x] Both themes and the empty page: the empty panel has no Start a project action;
  the centered **Give us feedback** button shows until clicked; the modal opens with
  the form, Escape closes, focus returns, and no console errors appeared. A dedicated
  375px pass was not separately re-run.

## Checkpoint

Verified on 2026-12-02 with test rows that were deleted afterwards: the production
modal submitted a pending, unpublished record; the owner edited it, approved and
published it, saw it on the public page after the content-cache window, then deleted
it. Reject was verified separately, and the final database/public counts are zero.

## Non-goals

No email notifications, no CAPTCHA, no auto-translation, no auto-publish, no
testimonial photos, no public editing, and no reviewer assignment.

## Commit

`feat: add public testimonial submissions and admin review` (`5d10741`)
