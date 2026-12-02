# Phase 06 — File uploads through Supabase Storage

**Goal:** every file in the CMS is uploaded through the app — no image or file URL
inputs remain. Images and the resume PDF go to a public Supabase Storage bucket
`media`; records keep storing the full public URL, so the public site renders
unchanged. The API deletes files that are replaced or removed.

**Status:** completed (`6640409`) — rules, endpoint, cleanup, UI, and docs are in
place. The owner checkpoint was verified on 2026-12-02: team photo/dark photo/resume,
gallery, project thumbnail + screenshot, and OG image uploads render publicly;
Settings shows `Connected (Supabase Storage)`; replaced test objects were deleted.

**Prerequisites:** Phases 00–05 committed, including the admin redesign (`b202467`)
and the admin API auth gate.

## Locked decisions

1. **Route:** files go through `POST /api/upload`, never straight from the browser to
   Storage. The endpoint runs `requireAdmin` first (owner allowlist + pinned verified
   TOTP factor + AAL2), then writes with the service role. The API stays the single
   security boundary; Storage keeps no RLS policy surface.
2. **Stored value:** records keep storing the full public URL
   (`<SUPABASE_URL>/storage/v1/object/public/media/<key>`). Public renderers and data
   types do not change; existing external URLs keep rendering.
3. **Scope:** all file fields get the uploader — gallery image, project thumbnail,
   project screenshots, team photo and dark-mode photo, team resume PDF, SEO Open
   Graph image. Link fields stay URL inputs: `Live project URL`, `Site URL`, and the
   SEO canonical.
4. **Cleanup:** the API deletes media files that a save replaces or a delete removes.
   Cleanup is best-effort and never fails the save.
5. **No new environment variables.** The bucket is created idempotently on first
   upload with the existing `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.

## Steps

- [x] **1. Shared Storage helpers.** Extract the Storage REST calls from
  `api/backup.mjs` into `api/_lib/storage.mjs`: `storageFetch`, `encodeKey`,
  `ensureBucket(bucket, { public })` (same missing-bucket handling as the backup
  endpoint: the `NoSuchBucket` body decides, not the status), `uploadObject`,
  `deleteObject`. Refactor `api/backup.mjs` to import them with behavior unchanged:
  the `backups` bucket is still forced private and retention still keeps the newest
  8 dated files.
- [x] **2. Pure upload rules.** Add `api/_lib/upload.mjs`, dependency-free so
  `node --test` can run without a network:
  - `MEDIA_BUCKET = 'media'`; `MAX_FILE_BYTES = 4 * 1024 * 1024`. Vercel rejects
    function request bodies over 4.5 MB, so 4 MB is the hard cap; the client checks
    the same number before uploading.
  - Folder allowlist: `gallery`, `projects`, `team`, `seo`, `resumes`.
  - Per-folder MIME allowlist: JPEG, PNG, WebP, GIF, AVIF for the four image
    folders; `application/pdf` only for `resumes`.
  - Magic-byte sniffing (`sniffFileType(buffer)`) must agree with the declared
    `Content-Type`; a spoofed header is rejected with `415`.
  - `buildObjectKey(folder, extension)` → `<folder>/<uuid>.<ext>` inside the
    `media` bucket (the public URL is
    `<SUPABASE_URL>/storage/v1/object/public/media/<folder>/<uuid>.<ext>`) with
    `crypto.randomUUID()`. No user-controlled path segments.
  - `parseMediaUrl(url)` → the object key when the URL points at this project's
    public media endpoint, else `null`. Only recognized keys are ever deleted.
  - `fileUrls(resource, record)` → every media-bearing field in a row, keeping the
    cleanup field list in one place: projects (`image.src`, `screenshots[].src`),
    team (`avatar.src`, `avatar.darkSrc`, `resumeUrl`), gallery (`src`), seo
    (`ogImage`).
  - Tests in `tests/upload.test.mjs`: folder/MIME/size validation, spoofed header
    rejection, key shape, URL round-trip, traversal rejection, `fileUrls` coverage.
- [x] **3. Endpoint `api/upload.mjs`.**
  - `POST /api/upload?folder=<name>` — `requireAdmin` first; read the raw binary
    body (`application/octet-stream`; the file MIME in `Content-Type`); enforce
    `MAX_FILE_BYTES` while reading; validate + sniff; `ensureBucket('media', {
    public: true })`; `uploadObject`; respond `{ url, key }`. Errors: `400` bad
    folder/MIME, `413` too large, `415` sniff mismatch, `500` storage failure with
    no internals. Other methods return `405`.
  - `GET /api/upload` — after `requireAdmin`, confirm the bucket is readable and
    return `{ ok: true }`. This is the only proof Settings may show as connected.
  - `DELETE /api/upload?key=<folder>/…` — after `requireAdmin`, delete only keys
    that pass the media-key pattern; a missing object still counts as success.
  - Add `readBinaryBody(req, limit)` to `api/_lib/http.mjs` handling both Vercel's
    parsed `Buffer` body and the raw Node stream used by `scripts/api-dev.mjs`,
    which needs no change (it hands the real `req`/`res` to the handler).
  - No multipart parser and no new dependency.
- [x] **4. Orphan cleanup in `api/admin.mjs`.**
  - `PATCH ?id` — read the current row before updating, diff old vs new
    `fileUrls`, and delete media URLs that disappeared (best-effort; log failures,
    never fail the save).
  - `DELETE ?id` — select `*` before deleting and remove that record's media.
  - `PUT` (import-only) — when the replace removes ids, read their rows and delete
    their media too.
  - External or local URLs (`/projects/…`, `https://elsewhere/…`) are never deleted
    because `parseMediaUrl` returns `null` for them.
- [x] **5. Services layer.** Add `src/services/uploads.ts`: `uploadFile(file,
  folder)` posting raw bytes with the existing Supabase bearer token and
  `probeStorage()` for Settings. Replaced/removed files are deleted by the admin
  API, so the client never deletes media. Readable error messages match
  `adminRequest`; the UI never touches Storage directly.
- [x] **6. Admin UI.**
  - **`FileField`** in `src/features/admin/components/` (+ `styles/`): current-file
    preview, Upload/Replace and Remove buttons with icons, 40 px controls, bold
    text. Client-side type/size checks with inline error text before the request;
    a busy state while uploading. A hidden input plus a bubbling `change` event
    keeps `FormDialog` and per-card Save/Reset dirty tracking working, exactly like
    `Dropdown`.
  - **`ShotsField`** for project screenshots: repeatable rows of uploaded image +
    alt text with add, remove, and move up/down controls (icons, accessible
    labels). Replaces the `URL | alt` textarea and its `parseShots`/`shotsToText`
    helpers.
  - Wire the fields: Gallery `Image` (`gallery`); Projects `Thumbnail` and
    `Screenshots` (`projects`); Team `Photo`, `Dark-mode photo`, `Resume`
    (`team`, `resumes`); SEO `Open Graph image` (`seo`).
  - Remove the file URL text inputs; keep the link fields. Existing external URLs
    stay visible with a Replace affordance so old records keep rendering while the
    owner re-uploads.
  - Both themes, 375 px, keyboard focus, and reduced motion checked.
- [x] **7. Settings panel.** `File storage` calls `probeStorage()`: show
  `Connected (Supabase Storage)` only after the check passes, with copy naming the
  4 MB limit; otherwise keep `Not configured`. Never claim a connection before a
  real proof.
- [x] **8. Docs and verification.**
  - Update this file's status, the README phase index, and the pending admin docs
    refresh (`AGENTS.md`, `CLAUDE.md`, `README.md`): document the endpoint, the
    `media` bucket, `FileField`, and cleanup. Remove the “images are added by URL”
    limitations and the Gallery no-upload note.
  - `npm test`, `npm run typecheck`, `npm run lint`, `npm run check:grid`,
    `npm run build`.
  - Browser: one real upload per folder in both themes and at 375 px; replace and
    remove flows; dirty-state gating; wrong-type and oversized errors; public pages
    render the uploaded files; console clean; `npm run dev` round-trip.
  - The weekly backup covers records only; media files are not in the JSON dump.
    Storage keeps uploaded files, and the `media` bucket is public by design. The
    `backups` bucket stays private.

## Non-goals

No multipart parsing, no direct browser-to-Storage uploads, no storage-policy
surface, no image resizing or conversion pipeline, no bucket quota or orphan-sweep
UI, no uploads for link fields, and no new environment variables.

## Verification

- [x] Four checks plus `npm test` pass, including the new upload tests.
- [x] `POST /api/upload` rejects anonymous requests (401, verified against the dev
      server); bad folders, oversized files, and spoofed types are covered by the
      pure tests; 403 comes from the shared owner gate.
- [x] One real upload per folder returns a public URL that loads in the browser.
- [x] Replacing a file in a record deletes the old object; deleting the record
      deletes its objects. (Verified with the gallery and project test records.)
- [x] Settings shows `Connected (Supabase Storage)` only after `GET /api/upload`
      succeeds. (Verified in the signed-in admin.)
- [x] `/api/backup` retention still passes its pure test; the backup endpoint was
      refactored onto the shared Storage helpers without behavior changes.
- [x] No file URL text input remains; the admin stays change-aware.

## Owner checklist

- [x] Nothing to configure: the endpoint creates the `media` bucket (public) on
      first upload and reuses the existing Supabase variables. Confirm the bucket
      appears in Supabase → Storage after the first upload.
- [x] Upload one real image per folder, then check the public site shows it.
- [x] Confirm the `backups` bucket is still private.

## Checkpoint (owner)

Verified on 2026-12-02: real uploads replaced the team photo/dark photo/resume and
set the OG image; gallery and project test uploads rendered publicly and were deleted
with their Storage objects; Settings showed the Storage connection.

## Review criteria

Every file field uploads through the authenticated API; no file URL input remains;
records store public URLs; a real upload proves the Settings connection; replaced and
deleted files leave no orphans; backups remain private and unaffected; tests and the
four checks pass.

## Commit

`feat: store admin media in supabase storage` (`6640409`)
