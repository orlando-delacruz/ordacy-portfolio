# Public UI Review Fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply four owner review comments from the live site: remove the trailing arrow from Projects `Visit` links, compact Projects pagination to at most three page numbers, make Testimonials grid cards open the same full reader used by the Home marquee, and remove the About page "Our process" section.

**Architecture:** UI-only changes. Reuse `TestimonialLightbox` and the existing `TestimonialCard` `onOpen` mode. Add a small pagination-token helper to `ProjectsPage`, and remove the now-unused About process renderer, styles, and skeleton. No API, schema, or dependency changes. Removing the orphaned About CMS record is a separate content step.

**Tech Stack:** React 19, TypeScript 6, styled-components 6, lucide-react, Vite 8.

**Spec:** No separate spec. The approved interpretations are in Global Constraints and Assumptions.

## Review comments mapped to work

| # | Page | Comment | Task |
|---|---|---|---|
| 1 | `/projects` | Remove the arrow-up icon in the `Visit` link. | Task 1 |
| 2 | `/projects` | Show at most three page numbers; condense with ellipses. | Task 2 |
| 3 | `/testimonials` | Clicking a testimonial card must work like the Home marquee cards. | Task 3 |
| 4 | `/about-us` | Remove the "Our process" section. | Task 4 |

## Global Constraints

- **Projects pagination scope:** the pagination control exists only in the mobile expanded row list (`isMobile && expanded`). Keep that behavior; the desktop grid still shows every project. A desktop pager is a separate layout decision.
- **Pagination cap:** at most three numeric page buttons. Ellipses are non-interactive and do not receive focus. Previous and Next remain 44px icon buttons with disabled end states.
- **Pagination shape:** always show the first and last page; include the current page when it is not already one of those. Example for 8 pages:
  - page 1: `Prev 1 … 8 Next`
  - page 2: `Prev 1 2 … 8 Next`
  - page 5: `Prev 1 … 5 … 8 Next`
  - page 8: `Prev 1 … 8 Next`
- **Visit arrow scope:** remove the trailing `ArrowUpRight` from the Projects grid and row layouts only. Keep the leading globe icon and the `Visit` / `Visit Website` labels. The Home carousel has no trailing arrow and stays unchanged.
- **Testimonials card behavior:** when `onOpen` is supplied, the whole card is the single interactive target. The existing `TestimonialCard` already replaces the inline `Read more` button with a visual hint and adds the full-card button; do not add a second nested control.
- **Testimonials navigation:** the grid reader navigates all published testimonials in display order, wrapping at the ends, matching Home. Changing the grid page while the dialog is open is not required.
- **About process scope:** remove the section from the page composition, the section component, its styles, and the loading skeleton. Do not remove the shared `steps` data: Home's Process section and the Testimonials Journey still use it.
- **About CMS record:** the public section is hidden by code whether or not the Supabase page document still contains `how-we-work`. Full CMS cleanup is a separate, non-destructive content edit described in Task 4.
- **Styling:** styled-components and existing theme tokens only. No new dependencies, inline styles, or hardcoded colors. Check light and dark themes.
- **Accessibility:** retain `aria-label`, `aria-current`, disabled states, 44px public controls, focus-visible rings, and keyboard operation. The lightbox must return focus to the card that opened it.
- **Motion:** no new animation. Existing lightbox and reveal behavior must respect `prefers-reduced-motion`.

## Assumptions

- The `[2]` in the owner's example is treated as the current page, not a fixed second page. The first/current/last algorithm above keeps the control within the three-number limit.
- The Testimonials reader shows `N of total` across all published testimonials, not just the four cards on the current grid page. This matches the Home marquee.
- The About process content may remain in the CMS until a separate content cleanup is approved. The page itself must not render it.

---

### Task 1: Remove the Projects card Visit arrow

**Files:**
- Modify: `src/features/projects/components/ProjectCard.tsx`
- Modify: `src/features/home/sections/styles/projects.styled.ts`

**Interfaces:** no prop or data change.

- [ ] **Step 1: Remove the arrow from the grid and row layouts**

In `ProjectCard.tsx`, remove the `ArrowUpRight` import and delete the two `<S.VisitArrow>` wrappers around the icon inside the `layout === 'grid'` and `layout === 'row'` branches. Keep the `Globe` icon and the `Visit` label.

- [ ] **Step 2: Remove the now-unused style**

Delete the `VisitArrow` export from `src/features/home/sections/styles/projects.styled.ts` after confirming it has no other consumer. Run a search for `VisitArrow` before deleting.

- [ ] **Step 3: Check both Projects layouts**

At `/projects` with the mobile viewport expanded, confirm the row card `Visit` link shows only the globe and label. At desktop width, confirm the grid card does the same. Open a project detail dialog to confirm the Details action still works. Check the Home carousel card separately; it must remain unchanged.

### Task 2: Compact the Projects pagination

**Files:**
- Modify: `src/features/projects/ProjectsPage.tsx`
- Modify: `src/features/projects/styles/projects-page.styled.ts`

**Interfaces:** no external API. Add a local pure helper and an ellipsis style.

- [ ] **Step 1: Add a compact page-token helper**

Add a small helper above `ProjectsPage`:

```ts
type PageToken = number | 'ellipsis-start' | 'ellipsis-end'

function getPageItems(current: number, total: number): PageToken[] {
  if (total <= 3) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  const items: PageToken[] = [1]
  if (current > 2) items.push('ellipsis-start')
  if (current !== 1 && current !== total) items.push(current)
  if (current < total - 1) items.push('ellipsis-end')
  items.push(total)

  return items
}
```

This returns at most three numeric pages. Keep the helper pure so the edge cases below are easy to reason about.

- [ ] **Step 2: Render tokens instead of every page number**

Replace `pageNumbers` with `getPageItems(currentPage, totalPages)`. In the pagination map:

- Render the existing `S.PageButton` for numeric tokens.
- Render a non-interactive `S.PaginationEllipsis` with `aria-hidden="true"` for string tokens.
- Keep the existing Previous and Next buttons, disabled states, `aria-label`, and `aria-current`.
- Use stable keys such as `ellipsis-start` and `ellipsis-end`.

- [ ] **Step 3: Style the ellipsis for narrow screens**

Add `PaginationEllipsis` to `projects-page.styled.ts` as a compact, non-button span with centered text, no border/background, and a small min-width. Tighten the pagination gap below the `sm` breakpoint if needed so the full control fits at 320px without wrapping. Keep the existing 44px page buttons and focus styles.

- [ ] **Step 4: Verify the pagination matrix**

With all 23 projects (8 pages), check:

- Page 1: `1 … 8`
- Page 2: `1 2 … 8`
- Page 5: `1 … 5 … 8`
- Page 8: `1 … 8`

Also check a category with 1–3 pages (all numbers, no ellipsis) and a category with 4 pages. Confirm `currentPage` clamps after a category change, and Previous/Next disable correctly at the ends.

- [ ] **Step 5: Check width and keyboard behavior**

At 320px and 390px wide, confirm the pager does not overflow or wrap into an awkward second row. Tab through Previous, each numeric page, and Next; ellipses must not receive focus. Confirm the active page remains obvious in both themes.

### Task 3: Open the full testimonial reader from the grid

**Files:**
- Modify: `src/features/testimonials/TestimonialsPage.tsx`
- Reuse: `src/features/testimonials/components/TestimonialLightbox.tsx`
- Reuse: `src/features/testimonials/components/TestimonialCard.tsx` (`onOpen` mode already exists)

**Interfaces:** `TestimonialCard` already accepts `onOpen?: (testimonial, trigger) => void`; no new component API is required.

- [ ] **Step 1: Add reader state to the page**

Add a local state:

```ts
type ReaderState = {
  index: number
  trigger: HTMLButtonElement
} | null
```

Add `openTestimonial(testimonial, trigger)` that finds the testimonial in the full `items` array by id, sets the index and trigger, and ignores an unknown id. Add `close`, `previous`, and `next` handlers using wrap-around modulo arithmetic, matching the Home marquee.

- [ ] **Step 2: Pass `onOpen` to every grid card**

Pass `onOpen={openTestimonial}` to the `TestimonialCard` in `TestimonialsPage`. Confirm the existing card behavior:

- The quote shows the `Read more` visual hint when it overflows.
- The old inline `Read more` button is not rendered.
- The full-card button has the accessible name `Read full testimonial from <name>`.
- No nested button remains inside the card.

- [ ] **Step 3: Render the lightbox**

Render `TestimonialLightbox` when the reader state is set, using the current testimonial, its index, `items.length`, the previous/next handlers, the close handler, and the originating button as `returnFocusTo`. Place it alongside the existing feedback dialog so the native dialog portal is outside the grid flow.

- [ ] **Step 4: Verify the reader**

On `/testimonials` page 1 and page 2:

- Click anywhere on a card: the dialog opens with the full quote, rating, author, role, and company.
- The `N of 6` counter is correct.
- Previous/Next wrap through all published testimonials.
- Left/Right arrow keys navigate; Escape and the backdrop close.
- Focus returns to the card that opened the dialog.
- The grid does not change page while the dialog is open.
- The Home marquee still opens the same reader and still pauses while open.

### Task 4: Remove the About "Our process" section

**Files:**
- Modify: `src/features/about/AboutUsPage.tsx`
- Modify: `src/features/about/about-sections.tsx`
- Modify: `src/features/about/styles/about-sections.styled.ts`
- Modify: `src/features/about/skeletons/AboutSkeleton.tsx`
- Optional content cleanup: `data/database/pages.json`, `src/features/admin/content/ContentAdminPage.tsx`

**Interfaces:** `ProcessPath` and the `Step` type import are removed from `about-sections.tsx`; the shared `steps` data stays exported for Home and Testimonials.

- [ ] **Step 1: Remove the page block and imports**

In `AboutUsPage.tsx`:

- Remove `steps` from the `@/data` import.
- Remove `ProcessPath` from the `./about-sections` import.
- Remove the `process` constant and `processText` variable.
- Delete the `<S.Block id="how-we-work">…</S.Block>` block.

Keep the other `sectionText` uses (purpose, build, approach, who, expectations).

- [ ] **Step 2: Remove the component and its styles**

In `about-sections.tsx`, delete `ProcessPath` and remove the `Step` type import if it is no longer used. In `about-sections.styled.ts`, delete `ProcessList`, `ProcessStep`, `ProcessIcon`, `ProcessTitle`, and `ProcessText`.

- [ ] **Step 3: Remove the skeleton block**

In `AboutSkeleton.tsx`, delete the `processSteps` constant, the process `About.Block`, and remove "process" from the component comment. Confirm the skeleton still has the purpose, services, principles, audience, expectations, and CTA blocks.

- [ ] **Step 4: Check for orphaned references**

Search the repository for `how-we-work`, `ProcessPath`, `ProcessList`, `ProcessStep`, `ProcessIcon`, `ProcessTitle`, and `ProcessText`. Expected remaining references are only the optional CMS data/admin icon mapping. Confirm no `#how-we-work` link exists in navigation or page content.

- [ ] **Step 5: Optional CMS cleanup after the code is live**

The public page no longer renders the section even if the Supabase About page document still contains `how-we-work`. If the owner wants the record gone from Admin → Website Content as well:

1. Export the current About page document.
2. Delete the `how-we-work` section from the live `pages` document and from `data/database/pages.json`.
3. Remove the `'how-we-work': Workflow` mapping from `ContentAdminPage.tsx` if it is no longer referenced.
4. Do not run `supabase/schema.sql` or the full seed script; either would risk real content.

This content cleanup is destructive to one CMS section and should be approved separately from the code removal.

### Task 5: Verify and release

**Commands:**

- [ ] `npm run typecheck`
- [ ] `npm run lint`
- [ ] `npm run check:grid`
- [ ] `npm run build`
- [ ] `npm test`

**Browser matrix:**

- [ ] Projects desktop grid: no trailing arrow; Visit and Details still work.
- [ ] Projects mobile expanded list: no trailing arrow; 8-page pagination is compact; 320px and 390px widths do not overflow.
- [ ] Projects category filters: page count and current-page clamp remain correct.
- [ ] Testimonials page 1 and 2: card click opens the reader; previous/next, Escape, backdrop, arrow keys, and focus return work.
- [ ] Testimonials Home marquee: unchanged pause and reader behavior.
- [ ] About desktop and mobile: no "Our process" section; no gap or broken anchor; closing CTA remains.
- [ ] About loading state (`?state=loading` in dev): no process skeleton block.
- [ ] Light and dark themes; reduced-motion preference.

**Release:**

- [ ] Commit the batch with a message such as `fix: refine public project, testimonial, and about UI`.
- [ ] Deploy production with `vercel --prod --yes`.
- [ ] Verify the four changes on `https://ordacy.vercel.app` and confirm the deployed commit.

## Review Focus

- The Projects page must show **no more than three numeric page buttons** at any page and width.
- The Visit link must keep its globe icon and label; only the trailing arrow disappears.
- The testimonial grid must have **one** interactive target per card, not a card button plus an inline Read more button.
- The About process removal must remove the section from the page, skeleton, component, and styles without deleting the shared `steps` data.
- The About CMS record must not silently reappear in the public composition; the page composes sections explicitly.

## Out of Scope

- Desktop pagination for the full Projects grid.
- Changes to the Testimonials page pagination (it still shows every page number; a separate consistency pass can reuse the compact helper).
- Changes to the Home projects carousel, project data, galleries, or the Project Details dialog.
- Deleting the shared `process`/`steps` content used by Home and Testimonials.
- Admin redesign or database schema changes.
