# Implementation review

## Executive summary

All four Low findings are resolved and verified: Save is locked during uploads, required state reaches assistive technology, shared media is guarded before deletion, and file dialog controls are 40px. 48/48 tests, lint, typecheck, grid, and build pass, plus a local admin browser check. The Medium deployment-automation finding and four Informational findings remain open.

## Latest review

- Timestamp — 2026-12-02T07:28:19+00:00
- Id — b805d707-98c7-4d58-888d-c2437ab760e9
- Mode — verify
- Scope — Resolution check for IR-194940C608FF4EA4, IR-EB469AEE0EF0D4C5, IR-EB2905DCB6A022B8, and IR-99B1C1DC370B88C6 after commit 22741e4; committed changes b202467..22741e4, working tree excluded except this report.
- Branch — develop
- Commit — 22741e4
- Worktree — ordacy-portfolio
- Outcome — complete

## Counts

- Critical — 0
- High — 0
- Medium — 1
- Low — 4
- Informational — 4
- Open — 5
- In Progress — 0
- Needs Verification — 0
- Resolved — 4
- Reopened — 0
- Accepted Risk — 0

## Skills

- verification-before-completion - guidance - every check and the browser verification were run fresh for this resolution pass.
- vercel-react-best-practices - guidance - the upload activity context and field state changes were checked for effect and derived-state regressions.
- agent-browser - skipped - browser verification used the host Chrome connector rather than the CLI skill.

## Validation results

- npm test - pass - 48 tests, 0 failures.
- npm run lint - pass - no errors.
- npm run typecheck - pass - tsc -b exit 0.
- npm run check:grid - pass - all spacing, radii, and icon sizes on-grid.
- npm run build - pass - 6889 modules transformed, built in 3.91s.
- Local admin browser check - pass - delayed upload kept Save disabled and labelled Uploading, then restored it; Remove Photo measured 40x40; Title/Name exposed aria-required; Type label read Type required; file action names included field and required/optional state.

## Coverage

- IR-194940C608FF4EA4: upload activity context, FormDialog submit lock, and FileField/ShotsField begin/end accounting.
- IR-EB469AEE0EF0D4C5: TextField aria-required, FileField and ShotsField accessible names/descriptions, and screen-reader required text on custom Dropdown/IconSelect labels.
- IR-EB2905DCB6A022B8: cleanupMedia current-row read and unreferencedMediaKeys filtering, with a shared-reference unit test.
- IR-99B1C1DC370B88C6: IconButton 40px variant applied to FileField Remove and ShotsField controls; measured in the browser.

## Limitations

- Accessibility was verified through DOM attributes and accessible names in Chromium; no screen-reader software was run.
- Deployment automation remains disconnected by owner decision, and production was not part of this check.
- Orphaned uploads from abandoned dialogs remain a documented phase 06 non-goal.
- The local dev server required a restart before shared API module changes took effect; operational note only.

## Remediation priorities

- Fix the Medium deployment-automation gap if the owner changes their decision.
- Work through the remaining Informational findings: optional media host guard, duplicated upload flow, backup missing-object semantics, and admin banner placement.
- Commit this report and keep workflow/SESSION.md current.

## Active findings

### IR-E2A5CEB4CFC0E788 — Pushes to develop do not reach production

- Category — Deployment
- Severity — Medium
- Status — Open
- Description — The Vercel project is not connected to the GitHub repository, so pushing develop leaves production on the previous build. Production was updated only by running vercel --prod manually after 23270bf and 7ce3ff7.
- Evidence — After pushing 23270bf and 7ce3ff7, vercel ls ordacy still listed the 41-minute-old deployment as latest; the deploy output recommended vercel git connect; a manual npx vercel --prod --yes then produced deployment 4r4n4tpau and aliased ordacy.vercel.app.
- Cause — No Git integration or production-branch mapping is configured on the Vercel project.
- Impact — A future merge to develop can appear complete while production runs stale code; releases depend on a manual CLI step being remembered.
- Recommendation — Run vercel git connect, set the production branch to develop (or change the release workflow), and prove it with a no-op commit that produces a Ready production deployment.
- First detected — 2026-12-02T07:12:45+00:00
- Last verified — 2026-12-02T07:12:45+00:00
- Location — vercel.json:1-7

### IR-29191FDFB3068545 — Media URL host guard can be bypassed by omission

- Category — Security
- Severity — Informational
- Status — Open
- Description — parseMediaUrl accepts a URL key whenever the Supabase URL argument is omitted, and removedMediaKeys forwards an optional base. The current admin path passes the environment URL, but a future caller or refactor could silently regain the cross-host cleanup risk the recent fix closed.
- Evidence — The host comparison is inside the if (supabaseUrl) branch (api/\_lib/upload.mjs:110-118); removedMediaKeys passes it through optionally (api/\_lib/upload.mjs:150-155); tests still assert the no-base lenient behavior (tests/upload.test.mjs:105-125).
- Cause — The fix is opt-in rather than enforced by the function signature.
- Impact — A regression could delete a same-key object in the app's bucket when a record holds a foreign-host URL.
- Recommendation — Make the Supabase origin a required argument, or bind it in a small factory, and update tests so the lenient call cannot return a key; keep the foreign-host test.
- First detected — 2026-12-02T07:12:45+00:00
- Last verified — 2026-12-02T07:12:45+00:00
- Location — api/\_lib/upload.mjs:102-120
- Location — api/\_lib/upload.mjs:150-158

### IR-47D184863732A4F3 — Admin banner styling lives in the public Lightbox component

- Category — Architecture
- Severity — Informational
- Status — Open
- Description — The admin-only feature header, wave art, and banner close-button styles were added to the shared public Lightbox rather than an admin wrapper, so admin-only UI ships in the public bundle and the public component grows for one consumer.
- Evidence — Lightbox gains a feature prop and the FeatureHeader/FeatureWave branch (Lightbox.tsx:14-21, 157-193); about 130 lines of banner styles live in lightbox.styled.ts:249-390, used only by AdminDialog.tsx.
- Cause — AdminDialog composes the public Lightbox directly and no admin dialog primitive existed.
- Impact — The public bundle carries admin-only styling and the shared component has two visual modes to maintain.
- Recommendation — Extract the branded header, or a thin AdminDialog shell, into the admin feature folder, leaving Lightbox with the neutral header; revisit when the admin bundle is next split.
- First detected — 2026-12-02T07:12:45+00:00
- Last verified — 2026-12-02T07:12:45+00:00
- Location — src/components/ui/Lightbox.tsx:14-21
- Location — src/components/ui/Lightbox.tsx:157-193
- Location — src/components/ui/styles/lightbox.styled.ts:249-390

### IR-AFC2D170FC3BEB45 — Backup retention changed missing-object behavior

- Category — Data integrity
- Severity — Informational
- Status — Open
- Description — The shared deleteObject treats a missing object as success, so retention now reports every requested key as removed even when the object was already absent; the previous backup code failed on any non-OK response. The phase 06 spec asked for unchanged backup behavior.
- Evidence — deleteBackups calls deleteObject and returns the input keys (api/backup.mjs:103-108); deleteObject returns on 404 or not found (api/\_lib/storage.mjs:133-146); spec step 1 says behavior unchanged (docs/implementation/06-file-uploads.md:37-40).
- Cause — The shared helper's idempotent delete semantics replaced the backup-specific strict delete.
- Impact — The API can report a key as removed when it was already gone; no data is lost, but observability is less precise.
- Recommendation — Accept and document the idempotent behavior, or have deleteObject return whether an object existed and report only actual deletions.
- First detected — 2026-12-02T07:12:45+00:00
- Last verified — 2026-12-02T07:12:45+00:00
- Location — api/backup.mjs:103-108
- Location — api/\_lib/storage.mjs:133-146

### IR-CF2FC552438A53B3 — Upload validation and busy flow is duplicated across fields

- Category — Maintainability
- Severity — Informational
- Status — Open
- Description — FileField and ShotsField repeat the accept check, 4 MB check, error text, busy state, and catch path; the folder/MIME truth lives in server rules, the client accept map, and the media-key regex.
- Evidence — FileField.tsx:71-100 and ShotsField.tsx:40-66 contain the same branches and messages; allowed folders/types are declared in upload.mjs:11-33, mirrored in uploads.ts:6-18, and constrained again by MEDIA\_KEY\_PATTERN (upload.mjs:92-96).
- Cause — Two independent field components were written for one upload protocol.
- Impact — A new folder, MIME type, or limit needs several synchronized edits, and behavior can drift between thumbnail and screenshot uploads.
- Recommendation — Extract a useUpload(folder) hook plus shared accept/size constants derived from one source, and keep the pure server rules as the only allowlist authority.
- First detected — 2026-12-02T07:12:45+00:00
- Last verified — 2026-12-02T07:12:45+00:00
- Location — src/features/admin/components/FileField.tsx:71-100
- Location — src/features/admin/components/ShotsField.tsx:40-66
- Location — src/services/uploads.ts:6-18
- Location — api/\_lib/upload.mjs:11-33


## Resolved findings

### IR-194940C608FF4EA4 — Save can run while a file upload is still in flight

- Category — Correctness
- Severity — Low
- Status — Resolved
- Description — FileField tracks its own busy state, but FormDialog only knows its save busy state. Once another field makes the form dirty, Save stays enabled during an upload; submitting then saves the old or empty URL, and the finished upload is orphaned.
- Evidence — FileField sets the hidden input only after await uploadFile (FileField.tsx:90-98); FormDialog disables Save with busy or not dirty, where busy is only the save request (FormDialog.tsx:96).
- Cause — Upload progress is not lifted to the dialog that owns the submit action.
- Impact — Silent loss of a chosen image or resume on a save during a slow upload, plus an extra object left in the media bucket.
- Recommendation — Expose an onUploadingChange callback or shared context from FileField and ShotsField, include it in FormDialog's disabled state, and cover the timing with a component test when a UI test harness exists.
- First detected — 2026-12-02T07:12:45+00:00
- Last verified — 2026-12-02T07:28:19+00:00
- Location — src/features/admin/components/FileField.tsx:59-99
- Location — src/features/admin/components/FormDialog.tsx:93-97
- Prior evidence (resolution) — FormDialog now counts active uploads through UploadActivityContext, disables Save and blocks submit while any field uploads, and labels the button Uploading. In Chromium with /api/upload delayed by four seconds, Save was disabled and read Uploading during the upload and re-enabled with the normal label after completion; the hidden input then held the new URL. 48/48 tests, lint, typecheck, and build pass.

### IR-99B1C1DC370B88C6 — File Remove controls are 36px against a 40px admin spec

- Category — UI
- Severity — Low
- Status — Resolved
- Description — Phase 06 specifies 40px controls for the upload fields. Upload/Replace uses the 40px SecondaryAction, but Remove and the screenshot row controls use the shared 36px IconButton (2.25rem).
- Evidence — IconButton is width and height 2.25rem (admin-ui.styled.ts:140-146); FileField's Remove and ShotsField's move/remove controls use it (FileField.tsx:154-162, ShotsField.tsx:111-135).
- Cause — The upload UI reuses the table row icon button instead of a control-height variant.
- Impact — Touch targets are below the documented admin control height and inconsistent within the same card.
- Recommendation — Add a 40px icon-button variant for dialog controls, or adjust the shared control/spec together, and use it for file and screenshot actions.
- First detected — 2026-12-02T07:12:45+00:00
- Last verified — 2026-12-02T07:28:19+00:00
- Location — src/features/admin/components/FileField.tsx:154-162
- Location — src/features/admin/components/ShotsField.tsx:111-135
- Location — src/features/admin/components/styles/admin-ui.styled.ts:140-146
- Prior evidence (resolution) — IconButton gained a 40px $lg variant, used by FileField Remove and the ShotsField move/remove controls; table row buttons keep 36px. In Chromium the Remove Photo control measured 40x40. check:grid and the production build pass.

### IR-EB2905DCB6A022B8 — Cleanup can delete media still referenced by another record

- Category — Data integrity
- Severity — Low
- Status — Resolved
- Description — Cleanup compares only the record being saved. If two records reference the same media URL, possible through import/PUT or a copied URL, removing it from one deletes the object while the other still links to it.
- Evidence — cleanupMedia computes keys with removedMediaKeys(resource, before, after, url) for one record and calls deleteObject (api/admin.mjs:69-84); removedMediaKeys compares the two record snapshots only (api/\_lib/upload.mjs:150-158).
- Cause — Media ownership is assumed to be single-record; the delete path does not check other rows for the same URL.
- Impact — A still-published project, team photo, gallery item, or OG image can break after an unrelated record is edited or deleted.
- Recommendation — Before deleting a key, query the resource table for other rows containing the URL, and skip the delete while a reference remains; alternatively reject duplicate media URLs on write.
- First detected — 2026-12-02T07:12:45+00:00
- Last verified — 2026-12-02T07:28:19+00:00
- Location — api/admin.mjs:69-84
- Location — api/\_lib/upload.mjs:150-158
- Prior evidence (resolution) — cleanupMedia now reads the resource's current rows and filters deletions through unreferencedMediaKeys, skipping any key another row still references; if the reference read fails it logs and deletes nothing. A new unit test keeps a shared object while a row references it and deletes it once no row does; all 48 tests pass.

### IR-EB469AEE0EF0D4C5 — Required markers and file-field labels are not exposed to assistive technology

- Category — Accessibility
- Severity — Low
- Status — Resolved
- Description — The red required asterisk is aria-hidden and TextField never sets required or aria-required on the control. FileField's visible label is a plain span, and its hidden file input is not associated with the Upload/Replace button, so a screen reader announces only Upload without the field name.
- Evidence — TextField renders an aria-hidden asterisk and its shared input props contain no required or aria-required (TextField.tsx:57-87). FileField renders a span label with no htmlFor plus a hidden input and a button labelled only Upload or Replace (FileField.tsx:106-175).
- Cause — The marker system was implemented as visual styling only; the FileField picker button was not wired to its label.
- Impact — Screen-reader and voice-control users cannot tell which fields are required or which file field an Upload button belongs to.
- Recommendation — Pass native required (forms use noValidate, so submit logic is unchanged) or aria-required on text controls; give the FileField picker button an aria-label or aria-labelledby that includes the field label and required/optional state.
- First detected — 2026-12-02T07:12:45+00:00
- Last verified — 2026-12-02T07:28:19+00:00
- Location — src/features/admin/components/TextField.tsx:57-87
- Location — src/features/admin/components/FileField.tsx:104-175
- Prior evidence (resolution) — Text inputs now expose aria-required. FileField and Add-screenshot buttons carry the field name plus required/optional state and reference their hint/error text, while custom Dropdown and IconSelect labels gain screen-reader-only required text. In Chromium, Title and Name reported aria-required true, the thumbnail action read Upload Thumbnail, required, the screenshot action read Add screenshot to Gallery screenshots, and the Type label read Type required.

## Review history

- 2026-12-02T07:28:19+00:00 · b805d707-98c7-4d58-888d-c2437ab760e9 · verify · complete · All four Low findings are resolved and verified: Save is locked during uploads, required state reaches assistive technology, shared media is guarded before deletion, and file dialog controls are 40px. 48/48 tests, lint, typecheck, grid, and build pass, plus a local admin browser check. The Medium deployment-automation finding and four Informational findings remain open.
- 2026-12-02T07:12:45+00:00 · f24d4e39-fef2-4c7b-b598-5e48eee63e15 · implementation · complete · Six commits add authenticated media uploads, a shared admin dialog, required/optional labels, the login reveal toggle, and follow-up fixes. The change set is coherent and locally green: 47/47 tests, lint, typecheck, grid, and build pass. No Critical or High findings. The main priority is that production is not Git-connected, so pushes do not deploy; next are the upload/save race, required-field accessibility, and shared-media cleanup safety.

<!-- implementation-review:v1
{"findings":[{"category":"Deployment","cause":"No Git integration or production-branch mapping is configured on the Vercel project.","description":"The Vercel project is not connected to the GitHub repository, so pushing develop leaves production on the previous build. Production was updated only by running vercel --prod manually after 23270bf and 7ce3ff7.","evidence":"After pushing 23270bf and 7ce3ff7, vercel ls ordacy still listed the 41-minute-old deployment as latest; the deploy output recommended vercel git connect; a manual npx vercel --prod --yes then produced deployment 4r4n4tpau and aliased ordacy.vercel.app.","first_detected":"2026-12-02T07:12:45+00:00","history":[],"id":"IR-E2A5CEB4CFC0E788","impact":"A future merge to develop can appear complete while production runs stale code; releases depend on a manual CLI step being remembered.","key":"deployment-develop-pushes-do-not-deploy","last_verified":"2026-12-02T07:12:45+00:00","locations":["vercel.json:1-7"],"recommendation":"Run vercel git connect, set the production branch to develop (or change the release workflow), and prove it with a no-op commit that produces a Ready production deployment.","severity":"Medium","status":"Open","title":"Pushes to develop do not reach production"},{"category":"Correctness","cause":"Upload progress is not lifted to the dialog that owns the submit action.","description":"FileField tracks its own busy state, but FormDialog only knows its save busy state. Once another field makes the form dirty, Save stays enabled during an upload; submitting then saves the old or empty URL, and the finished upload is orphaned.","evidence":"FileField sets the hidden input only after await uploadFile (FileField.tsx:90-98); FormDialog disables Save with busy or not dirty, where busy is only the save request (FormDialog.tsx:96).","first_detected":"2026-12-02T07:12:45+00:00","history":[{"text":"FormDialog now counts active uploads through UploadActivityContext, disables Save and blocks submit while any field uploads, and labels the button Uploading. In Chromium with /api/upload delayed by four seconds, Save was disabled and read Uploading during the upload and re-enabled with the normal label after completion; the hidden input then held the new URL. 48/48 tests, lint, typecheck, and build pass.","type":"resolution"}],"id":"IR-194940C608FF4EA4","impact":"Silent loss of a chosen image or resume on a save during a slow upload, plus an extra object left in the media bucket.","key":"upload-save-race","last_verified":"2026-12-02T07:28:19+00:00","locations":["src/features/admin/components/FileField.tsx:59-99","src/features/admin/components/FormDialog.tsx:93-97"],"recommendation":"Expose an onUploadingChange callback or shared context from FileField and ShotsField, include it in FormDialog's disabled state, and cover the timing with a component test when a UI test harness exists.","severity":"Low","status":"Resolved","title":"Save can run while a file upload is still in flight"},{"category":"Accessibility","cause":"The marker system was implemented as visual styling only; the FileField picker button was not wired to its label.","description":"The red required asterisk is aria-hidden and TextField never sets required or aria-required on the control. FileField's visible label is a plain span, and its hidden file input is not associated with the Upload/Replace button, so a screen reader announces only Upload without the field name.","evidence":"TextField renders an aria-hidden asterisk and its shared input props contain no required or aria-required (TextField.tsx:57-87). FileField renders a span label with no htmlFor plus a hidden input and a button labelled only Upload or Replace (FileField.tsx:106-175).","first_detected":"2026-12-02T07:12:45+00:00","history":[{"text":"Text inputs now expose aria-required. FileField and Add-screenshot buttons carry the field name plus required/optional state and reference their hint/error text, while custom Dropdown and IconSelect labels gain screen-reader-only required text. In Chromium, Title and Name reported aria-required true, the thumbnail action read Upload Thumbnail, required, the screenshot action read Add screenshot to Gallery screenshots, and the Type label read Type required.","type":"resolution"}],"id":"IR-EB469AEE0EF0D4C5","impact":"Screen-reader and voice-control users cannot tell which fields are required or which file field an Upload button belongs to.","key":"required-markers-visual-only","last_verified":"2026-12-02T07:28:19+00:00","locations":["src/features/admin/components/TextField.tsx:57-87","src/features/admin/components/FileField.tsx:104-175"],"recommendation":"Pass native required (forms use noValidate, so submit logic is unchanged) or aria-required on text controls; give the FileField picker button an aria-label or aria-labelledby that includes the field label and required/optional state.","severity":"Low","status":"Resolved","title":"Required markers and file-field labels are not exposed to assistive technology"},{"category":"Data integrity","cause":"Media ownership is assumed to be single-record; the delete path does not check other rows for the same URL.","description":"Cleanup compares only the record being saved. If two records reference the same media URL, possible through import/PUT or a copied URL, removing it from one deletes the object while the other still links to it.","evidence":"cleanupMedia computes keys with removedMediaKeys(resource, before, after, url) for one record and calls deleteObject (api/admin.mjs:69-84); removedMediaKeys compares the two record snapshots only (api/_lib/upload.mjs:150-158).","first_detected":"2026-12-02T07:12:45+00:00","history":[{"text":"cleanupMedia now reads the resource's current rows and filters deletions through unreferencedMediaKeys, skipping any key another row still references; if the reference read fails it logs and deletes nothing. A new unit test keeps a shared object while a row references it and deletes it once no row does; all 48 tests pass.","type":"resolution"}],"id":"IR-EB2905DCB6A022B8","impact":"A still-published project, team photo, gallery item, or OG image can break after an unrelated record is edited or deleted.","key":"shared-media-deleted-per-record","last_verified":"2026-12-02T07:28:19+00:00","locations":["api/admin.mjs:69-84","api/_lib/upload.mjs:150-158"],"recommendation":"Before deleting a key, query the resource table for other rows containing the URL, and skip the delete while a reference remains; alternatively reject duplicate media URLs on write.","severity":"Low","status":"Resolved","title":"Cleanup can delete media still referenced by another record"},{"category":"UI","cause":"The upload UI reuses the table row icon button instead of a control-height variant.","description":"Phase 06 specifies 40px controls for the upload fields. Upload/Replace uses the 40px SecondaryAction, but Remove and the screenshot row controls use the shared 36px IconButton (2.25rem).","evidence":"IconButton is width and height 2.25rem (admin-ui.styled.ts:140-146); FileField's Remove and ShotsField's move/remove controls use it (FileField.tsx:154-162, ShotsField.tsx:111-135).","first_detected":"2026-12-02T07:12:45+00:00","history":[{"text":"IconButton gained a 40px $lg variant, used by FileField Remove and the ShotsField move/remove controls; table row buttons keep 36px. In Chromium the Remove Photo control measured 40x40. check:grid and the production build pass.","type":"resolution"}],"id":"IR-99B1C1DC370B88C6","impact":"Touch targets are below the documented admin control height and inconsistent within the same card.","key":"file-remove-control-36px","last_verified":"2026-12-02T07:28:19+00:00","locations":["src/features/admin/components/FileField.tsx:154-162","src/features/admin/components/ShotsField.tsx:111-135","src/features/admin/components/styles/admin-ui.styled.ts:140-146"],"recommendation":"Add a 40px icon-button variant for dialog controls, or adjust the shared control/spec together, and use it for file and screenshot actions.","severity":"Low","status":"Resolved","title":"File Remove controls are 36px against a 40px admin spec"},{"category":"Security","cause":"The fix is opt-in rather than enforced by the function signature.","description":"parseMediaUrl accepts a URL key whenever the Supabase URL argument is omitted, and removedMediaKeys forwards an optional base. The current admin path passes the environment URL, but a future caller or refactor could silently regain the cross-host cleanup risk the recent fix closed.","evidence":"The host comparison is inside the if (supabaseUrl) branch (api/_lib/upload.mjs:110-118); removedMediaKeys passes it through optionally (api/_lib/upload.mjs:150-155); tests still assert the no-base lenient behavior (tests/upload.test.mjs:105-125).","first_detected":"2026-12-02T07:12:45+00:00","history":[],"id":"IR-29191FDFB3068545","impact":"A regression could delete a same-key object in the app's bucket when a record holds a foreign-host URL.","key":"media-host-guard-optional","last_verified":"2026-12-02T07:12:45+00:00","locations":["api/_lib/upload.mjs:102-120","api/_lib/upload.mjs:150-158"],"recommendation":"Make the Supabase origin a required argument, or bind it in a small factory, and update tests so the lenient call cannot return a key; keep the foreign-host test.","severity":"Informational","status":"Open","title":"Media URL host guard can be bypassed by omission"},{"category":"Maintainability","cause":"Two independent field components were written for one upload protocol.","description":"FileField and ShotsField repeat the accept check, 4 MB check, error text, busy state, and catch path; the folder/MIME truth lives in server rules, the client accept map, and the media-key regex.","evidence":"FileField.tsx:71-100 and ShotsField.tsx:40-66 contain the same branches and messages; allowed folders/types are declared in upload.mjs:11-33, mirrored in uploads.ts:6-18, and constrained again by MEDIA_KEY_PATTERN (upload.mjs:92-96).","first_detected":"2026-12-02T07:12:45+00:00","history":[],"id":"IR-CF2FC552438A53B3","impact":"A new folder, MIME type, or limit needs several synchronized edits, and behavior can drift between thumbnail and screenshot uploads.","key":"upload-flow-duplication","last_verified":"2026-12-02T07:12:45+00:00","locations":["src/features/admin/components/FileField.tsx:71-100","src/features/admin/components/ShotsField.tsx:40-66","src/services/uploads.ts:6-18","api/_lib/upload.mjs:11-33"],"recommendation":"Extract a useUpload(folder) hook plus shared accept/size constants derived from one source, and keep the pure server rules as the only allowlist authority.","severity":"Informational","status":"Open","title":"Upload validation and busy flow is duplicated across fields"},{"category":"Data integrity","cause":"The shared helper's idempotent delete semantics replaced the backup-specific strict delete.","description":"The shared deleteObject treats a missing object as success, so retention now reports every requested key as removed even when the object was already absent; the previous backup code failed on any non-OK response. The phase 06 spec asked for unchanged backup behavior.","evidence":"deleteBackups calls deleteObject and returns the input keys (api/backup.mjs:103-108); deleteObject returns on 404 or not found (api/_lib/storage.mjs:133-146); spec step 1 says behavior unchanged (docs/implementation/06-file-uploads.md:37-40).","first_detected":"2026-12-02T07:12:45+00:00","history":[],"id":"IR-AFC2D170FC3BEB45","impact":"The API can report a key as removed when it was already gone; no data is lost, but observability is less precise.","key":"backup-missing-object-semantics","last_verified":"2026-12-02T07:12:45+00:00","locations":["api/backup.mjs:103-108","api/_lib/storage.mjs:133-146"],"recommendation":"Accept and document the idempotent behavior, or have deleteObject return whether an object existed and report only actual deletions.","severity":"Informational","status":"Open","title":"Backup retention changed missing-object behavior"},{"category":"Architecture","cause":"AdminDialog composes the public Lightbox directly and no admin dialog primitive existed.","description":"The admin-only feature header, wave art, and banner close-button styles were added to the shared public Lightbox rather than an admin wrapper, so admin-only UI ships in the public bundle and the public component grows for one consumer.","evidence":"Lightbox gains a feature prop and the FeatureHeader/FeatureWave branch (Lightbox.tsx:14-21, 157-193); about 130 lines of banner styles live in lightbox.styled.ts:249-390, used only by AdminDialog.tsx.","first_detected":"2026-12-02T07:12:45+00:00","history":[],"id":"IR-47D184863732A4F3","impact":"The public bundle carries admin-only styling and the shared component has two visual modes to maintain.","key":"admin-banner-in-public-lightbox","last_verified":"2026-12-02T07:12:45+00:00","locations":["src/components/ui/Lightbox.tsx:14-21","src/components/ui/Lightbox.tsx:157-193","src/components/ui/styles/lightbox.styled.ts:249-390"],"recommendation":"Extract the branded header, or a thin AdminDialog shell, into the admin feature folder, leaving Lightbox with the neutral header; revisit when the admin bundle is next split.","severity":"Informational","status":"Open","title":"Admin banner styling lives in the public Lightbox component"}],"history":[{"branch":"develop","commit":"22741e4","coverage":["IR-194940C608FF4EA4: upload activity context, FormDialog submit lock, and FileField/ShotsField begin/end accounting.","IR-EB469AEE0EF0D4C5: TextField aria-required, FileField and ShotsField accessible names/descriptions, and screen-reader required text on custom Dropdown/IconSelect labels.","IR-EB2905DCB6A022B8: cleanupMedia current-row read and unreferencedMediaKeys filtering, with a shared-reference unit test.","IR-99B1C1DC370B88C6: IconButton 40px variant applied to FileField Remove and ShotsField controls; measured in the browser."],"id":"b805d707-98c7-4d58-888d-c2437ab760e9","limitations":["Accessibility was verified through DOM attributes and accessible names in Chromium; no screen-reader software was run.","Deployment automation remains disconnected by owner decision, and production was not part of this check.","Orphaned uploads from abandoned dialogs remain a documented phase 06 non-goal.","The local dev server required a restart before shared API module changes took effect; operational note only."],"mode":"verify","outcome":"complete","priorities":["Fix the Medium deployment-automation gap if the owner changes their decision.","Work through the remaining Informational findings: optional media host guard, duplicated upload flow, backup missing-object semantics, and admin banner placement.","Commit this report and keep workflow/SESSION.md current."],"scope":"Resolution check for IR-194940C608FF4EA4, IR-EB469AEE0EF0D4C5, IR-EB2905DCB6A022B8, and IR-99B1C1DC370B88C6 after commit 22741e4; committed changes b202467..22741e4, working tree excluded except this report.","skills":["verification-before-completion - guidance - every check and the browser verification were run fresh for this resolution pass.","vercel-react-best-practices - guidance - the upload activity context and field state changes were checked for effect and derived-state regressions.","agent-browser - skipped - browser verification used the host Chrome connector rather than the CLI skill."],"summary":"All four Low findings are resolved and verified: Save is locked during uploads, required state reaches assistive technology, shared media is guarded before deletion, and file dialog controls are 40px. 48/48 tests, lint, typecheck, grid, and build pass, plus a local admin browser check. The Medium deployment-automation finding and four Informational findings remain open.","timestamp":"2026-12-02T07:28:19+00:00","validation":["npm test - pass - 48 tests, 0 failures.","npm run lint - pass - no errors.","npm run typecheck - pass - tsc -b exit 0.","npm run check:grid - pass - all spacing, radii, and icon sizes on-grid.","npm run build - pass - 6889 modules transformed, built in 3.91s.","Local admin browser check - pass - delayed upload kept Save disabled and labelled Uploading, then restored it; Remove Photo measured 40x40; Title/Name exposed aria-required; Type label read Type required; file action names included field and required/optional state."],"worktree":"ordacy-portfolio"},{"branch":"develop","commit":"7ce3ff7","coverage":["All 43 changed files inspected at diff level; upload/storage/cleanup backend, record rules, shared dialog kit, file fields, login toggle, and eight admin page rewrites traced into callers and tests.","Working tree: only workflow/SESSION.md modified, excluded as an operational file.","Tests: folder/MIME/size rules, magic bytes and spoofed types, media-key and URL shape, host-checked cleanup, record validation, backup retention.","Requirements traced: docs/implementation/06-file-uploads.md, AGENTS.md, CLAUDE.md, and the saved session snapshot."],"id":"f24d4e39-fef2-4c7b-b598-5e48eee63e15","limitations":["No prior report existed; this is the first run (revision missing).","No live browser or screen-reader run in this review; UI and accessibility findings are source-verified only.","Production smoke tests and the manual upload checkpoint were performed before this review and were not re-executed, to avoid mutating production.","Orphaned media from abandoned dialogs is a documented phase 06 non-goal (docs/implementation/06-file-uploads.md:131) and is not raised as a finding.","No load/performance measurement or dependency audit was performed; pre-existing npm audit advisories are out of scope.","The Vercel Git integration setting is external to the repository; that finding relies on CLI-observed deployment history."],"mode":"implementation","outcome":"complete","priorities":["Connect Vercel Git integration to the production branch and prove a push deploys; until then every release needs a manual vercel --prod.","Disable Save while any file upload is in flight.","Expose required state and FileField labels to assistive technology.","Guard media cleanup against media shared by more than one record before deleting objects.","Unify upload-field validation/busy logic and align control sizing with the 40px admin spec."],"scope":"Committed b202467..7ce3ff7 (6 commits, 43 files) plus the working tree; comparison base b202467, the last commit before this change set. No staged or untracked changes; workflow/SESSION.md is the only working-tree edit and is excluded as an operational file.","skills":["code-review - guidance - Standards and Spec findings from the preceding two-axis review used as prior evidence; fixed point b202467; working tree and untracked state inspected separately.","verification-before-completion - guidance - every reported check was re-run in this review.","vercel-react-best-practices - guidance - React changes checked for derived state, effect use, and re-render costs; no new findings.","supabase-postgres-best-practices - skipped - no schema, query, RLS, or migration changes in this diff.","security-best-practices - skipped - no explicit security focus requested; source-level auth and upload checks reviewed under the default lens.","frontend-design - skipped - visual critique is outside implementation-review scope.","agent-browser - skipped - no authorized local browser session was needed; the prior manual browser checkpoint was not re-run.","find-skills - skipped - no missing capability."],"summary":"Six commits add authenticated media uploads, a shared admin dialog, required/optional labels, the login reveal toggle, and follow-up fixes. The change set is coherent and locally green: 47/47 tests, lint, typecheck, grid, and build pass. No Critical or High findings. The main priority is that production is not Git-connected, so pushes do not deploy; next are the upload/save race, required-field accessibility, and shared-media cleanup safety.","timestamp":"2026-12-02T07:12:45+00:00","validation":["npm test - pass - 47 tests, 0 failures.","npm run lint - pass - no errors.","npm run typecheck - pass - tsc -b exit 0.","npm run check:grid - pass - all spacing, radii, and icon sizes on-grid.","npm run build - pass - 6888 modules transformed, built in 5.42s.","git diff b202467..HEAD - inspected - 43 files, 3180 insertions, 894 deletions; no staged or untracked source changes."],"worktree":"ordacy-portfolio"}]}
-->
