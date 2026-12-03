# Session Context

## Last Updated
2026-12-03T20:46:30.9761779+08:00

## Project Overview
Ordacy is Orlando Dela Cruz’s personal portfolio and freelance brand. React, Vite, TypeScript, Vercel APIs and a Supabase-backed CMS. Production is https://ordacy.vercel.app.

## Current Objective
Reposition Ordacy as a personal portfolio, distinguish freelance work from employment work, and publish the changes to the existing Vercel project. The core update was deployed. Copy and metadata follow-up remains.

## Requirements and Constraints
- Keep freelance services, prices, packages, payment terms, inquiries and commitments. Flag changes to legal obligations for separate review.
- Keep Darcy’s public profile and describe her as Orlando’s outreach collaborator. Tell the origin of the name (Orlando and Darcy) on About.
- AFHomes Group is Orlando’s employer. The owner confirmed permission to freelance and to show company projects he built. Attribute those projects as employment work.
- Preserve existing routes, the Vercel canonical domain, Search Console verification and admin authentication. Keep the custom-domain switch off until the owner connects and verifies a new domain.
- Keep Git integration disconnected. Manual deploy command: `npx vercel --prod --yes --scope orlando-workspace`. The owner authorized the repositioning, live CMS updates and deployment in this chat. Saving itself authorizes no further work.

## Decisions Made
- Use Orlando’s voice and describe Ordacy as a portfolio and freelance brand. Distinguish outreach collaboration from employment.
- Use WebSite with Orlando as Person publisher in server-generated public-page structured data. Preserve Person data for profile pages.
- Apply live copy changes through individual CMS saves. The JSON in `data/database/` is seed/static content and does not replace live Supabase records.

## Completed Work
- Vercel CLI initially used the wrong workspace. Browser verification established that Orlando Workspace owns the existing project. The owner completed device authorization and CLI verified access to `orlando-workspace`. Deployment `dpl_B7YGc2pZnM9U2LR341sz4jgqP2aR` returned READY in production and was aliased to https://ordacy.vercel.app. Dashboard: https://vercel.com/orlando-workspace/ordacy/B7YGc2pZnM9U2LR341sz4jgqP2aR.
- Confirmed live homepage SEO in admin and public content API. Confirmed the Orlando and Darcy profiles and AFHomes attribution in the public content API.
- Confirmed About purpose and footer copy in admin, plus successful saves for site description, tagline and homepage call to action. Submitted Projects intro and About header and call to action updates. Their final persistence was not independently verified.
- Updated the repo’s README, static metadata, server and client structured data, and selected seed records.

## Current Implementation State
- Prior live checks returned 200 for Home, About, Projects and sitemap. Homepage first HTML had the new developer title and correct canonical. The CMS homepage title was “Orlando Dela Cruz | Portfolio & Freelance Work.”
- Chrome initially loaded older CMS text, including the prior title and Darcy’s old role, after rendering. Some late CMS updates had not yet been verified in a fresh browser. A cache-busted API request returned the updated site description, but a normal request shortly after the save still returned old text.
- The live AFHomes summary is shorter than the local seed edit so it fits the editor limit. Live role, SEO title and copy differ in places from the local seed values. Reconcile only selected fields after comparing both sources, without replacing live records.
- Custom-domain settings and Search Console setup came from the earlier session. The domain switch was observed off during this rollout. Search Console ownership and sitemap submission were recorded previously, with indexing still unverified.

## Git Changes
- Verified at save on `develop`, HEAD `1a93f19`. No staged or untracked files, deletions or renames reported.
- Unstaged edits from the repositioning: `README.md`, `api/site.mjs`, `data/database/pages.json`, `data/database/projects.json`, `data/database/seo.json`, `data/database/site.json`, `data/database/team.json`, `index.html`, `src/features/team/personJsonLd.ts`, and `src/hooks/usePageMeta.ts`.
- `workflow/SESSION.md` was already modified before this update. Keep it uncommitted. No Git write command was used.

## Important Files
- Metadata and structured data: `index.html`, `api/site.mjs`, `src/hooks/usePageMeta.ts`, `src/features/team/personJsonLd.ts`.
- Editable public copy: `data/database/`, live Admin → Website Content, Settings, SEO Settings, Team and Projects.
- Crawl rules and routing: `api/robots.mjs`, `api/sitemap.mjs`, `vercel.json`.

## Issues and Blockers
- Older company framing and first-person plural wording remain in FAQs and other sections. The full wording review, glossary and decision record are outstanding.
- The initial homepage response did not contain the expected Person publisher markup in the live check. Server code now defines WebSite with a Person publisher, while the browser helper returns a Person and still uses its old organization-oriented function name. Verify and align homepage and interior metadata.
- Git edits are still local. Production deployment via CLI does not commit the source.

## Testing and Verification
- During implementation, `npm run lint`, `npm run typecheck`, `npm test` (65 passed) and `npm run build` passed. Vercel's production build also passed. `git diff --check` reported only Windows line-ending warnings during the rollout.
- Chrome desktop homepage inspection was performed, but a fresh browser check after the final CMS saves, mobile acceptance, and end-to-end inquiry submission were not performed. This save checked local Git state only. No tests or live rechecks were run during the save.

## Pending Tasks
- Verify the last CMS saves using fresh public data and browser checks. Align local seed copy and homepage/interior metadata with the intended live copy.
- Finish the route-by-route wording review, including the “Freelance Pricing” label. Preserve actual prices and obligations. Add the glossary and decision record agreed in the plan.
- When requested, check Search Console indexing. Test custom-domain redirects, canonicals, robots and sitemap after a domain is connected and enabled.

## Next Recommended Steps
1. Compare fresh `/api/content` data with the rendered Home, About, Projects, Pricing and profiles before making further changes. Check the site at desktop and mobile widths.
2. Check the homepage metadata before and after JavaScript renders, then align any differences and verify the search verification tag and preferred URLs.
3. Continue on the existing Vercel project after checks. Recommended mode is targeted implementation and verification with GPT-6.2 Sol and medium effort.

## Important Warnings
- Keep server secrets off the client and retain owner, pinned TOTP and AAL2 checks. Never run the destructive seed or full schema scripts against production.
- Do not deploy to Orlando Solutions. Keep the existing Orlando Workspace project and production alias.
