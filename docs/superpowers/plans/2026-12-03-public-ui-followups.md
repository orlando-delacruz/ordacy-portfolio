# Public UI Follow-ups Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Apply six owner review comments from the live site: move the team contact card below the skills band, remove skill counts, mirror the rail's social links in the footer, rename the public Testimonials nav label to Reviews, keep the Projects category filters in one horizontally scrollable row, and preselect the contact budget range when a pricing card is clicked.

**Architecture:** UI-only changes. Reuse the existing social-link resolver and `SocialIcon`, the shared `PricingPlans` card renderer, the native `SelectField`, and the existing `/contact` route. Add a `plan` query parameter for the budget hand-off. No API, schema, CMS, dependency, or data changes.

**Tech Stack:** React 19, TypeScript 6, React Router 7, styled-components 6, lucide-react, Vite 8.

**Spec:** No separate spec. The approved interpretations are in Global Constraints and Assumptions.

**Status:** completed (`4becab0`, deployed `dpl_GwD75FtfghXARFuSW2f6kMUua9jv`) — all six changes verified on https://ordacy.vercel.app at desktop and mobile widths, in both themes, with 0 axe violations and a clean production console.

## Review comments mapped to work

| # | Page | Comment | Task |
|---|---|---|---|
| 1 | `/team/orlando-dela-cruz` | The "Work with us." card must be under the skills. | Task 1 |
| 2 | `/team/orlando-dela-cruz` | Remove the numbers in the skills list. | Task 2 |
| 3 | Site-wide | Put the rail's social links in the footer too, especially on mobile. | Task 3 |
| 4 | Site-wide nav | Change the "Testimonials" nav label to "Reviews". | Task 4 |
| 5 | `/projects` | Keep the category filters in one row; scroll horizontally when they overflow. | Task 5 |
| 6 | `/pricing` | Clicking a pricing card must preselect that plan's budget range in the contact form. | Task 6 |

## Global Constraints

- **Team card order:** the contact card moves below the full-width skills band. It must not remain inside the right resume column. The right column keeps the optional legacy skill list and the credentials block.
- **Skills counts:** remove only the per-group count badges. Keep the group labels, pills, overflow measurement, and `Show All` / `Hide` toggle.
- **Footer socials:** the selected element is the rail's social list (`aside > nav > ul`), not the primary navigation. The primary and secondary links already exist in the footer's Explore and Pages groups. Add the same five owner-managed social links, hide blank platforms, and keep them visible on mobile.
- **Nav label scope:** change the public navigation label only. The route stays `/testimonials`, the page heading, SEO copy, and admin section names stay "Testimonials" unless the owner asks for a separate content rename. The Top Bar title and footer link derive from `navigation.ts`, so they will read "Reviews".
- **Projects filter scope:** the one-row behavior applies to the desktop chip row. The mobile All + Categories segmented control already fits in one row and is unchanged. Chips keep their 44px height, counts, active state, and focus ring; the row scrolls instead of wrapping.
- **Pricing behavior:** the whole card is the single interactive target. No nested link or button may remain inside it. Clicking anywhere on the card navigates to the contact form with the matching budget option selected.
- **Budget mapping:** use the plan id in the URL, not the display string. The form maps it back to the existing budget option values, so the stored `budgetRange` values do not change.
- **Styling:** styled-components and existing theme tokens only. No new dependencies, inline styles, or hardcoded colors. Check light and dark themes.
- **Accessibility:** retain 44px public controls, visible focus rings, accessible names, `aria-expanded`, and reduced-motion behavior. The whole-card pricing link needs one concise accessible name.
- **No content changes:** do not edit `data/database/*.json`, Supabase records, seed data, or admin forms. Social URLs continue to come from `site.socials`.
- **No new scroll effects:** route and hash scrolling stay owned by `usePageScrollRestoration`.

## Assumptions

- **"Review" is pluralized as "Reviews."** This matches the existing mobile-bottom-nav label and reads naturally for a list of client feedback. If the owner wants the singular "Review", it is a one-word change in `navigation.ts`.
- **Social links in the footer are the five platform profiles.** They appear as a compact icon row under the footer tagline. If the owner meant the primary nav links instead, those already exist in the footer's Explore group; this plan would not change them.
- **Pricing card clicks apply on Home too.** `PricingPlans` is shared by `/pricing` and the Home pricing section. Making the card a link in the shared component keeps both surfaces consistent.
- **The pricing query param is `plan` with a plan id:** `/contact?plan=starter#inquiry-form`. An unknown or missing id leaves the budget range at "Not sure yet".
- **The contact form is the destination anchor.** `#inquiry-form` is already on the contact form column, so the existing hash-scroll contract should land the visitor at the form after navigation.

---

### Task 1: Move the team contact card below the skills band

**Files:**
- Modify: `src/features/team/sections/TeamResume.tsx`
- Modify: `src/features/team/styles/team-resume.styled.ts`
- Modify: `src/components/skeletons/SkeletonSections.tsx`

**Interfaces:** no prop or data change. `TeamResume` keeps the same `member` input and contact copy.

- [ ] **Step 1: Remove the contact card from the side column**

In `TeamResume.tsx`, cut the entire `<S.ContactCard>…</S.ContactCard>` block out of `<S.Side>`. Keep the credentials block in the side column. Keep the `contact` data lookup, `MessagesSquare`, and `ArrowLeft` imports because the card still renders below.

- [ ] **Step 2: Render the card after the skills band**

After the conditional `<S.StackBand>` block, render the same contact card in a new full-width wrapper:

```tsx
<S.ContactBand>
  <S.ContactCard
    aria-labelledby={sectionId('contact')}
    data-reveal="1"
  >
    {/* existing BlockHead, ContactText, ContactActions */}
  </S.ContactCard>
</S.ContactBand>
```

The resulting visual order is: resume columns (profile, experience, education, side credentials), full-width skills band, contact card. If `skillGroups` is empty, the contact card still follows the resume content, so it remains after the legacy skills block.

- [ ] **Step 3: Style the full-width card**

In `team-resume.styled.ts`, add a `ContactBand` wrapper that uses the shared `contentColumn` mixin and the same top margin rhythm as `StackBand`. Keep the existing card shell and teal treatment. Because the card is no longer in a narrow column:

- Cap the body copy at a readable measure, or use a two-column layout at `md` and up with the heading and text on the left and actions on the right.
- Keep the action row stacked on phones and side by side at `sm` and up.
- Remove any sticky-column assumptions that only applied while the card lived in `S.Side`.

- [ ] **Step 4: Update the loading skeleton**

In `SkeletonSections.tsx`, move `<S.ProfileContactCard>` out of `<S.ResumeSide>` and place it after `<S.SkillsBand>`. Update the `SkeletonProfile` comment to describe the new order: resume columns, credentials, skills band, contact card. If `ProfileContactCard` is sized for the narrow side column, adjust its skeleton width to the full band. Keep the skills skeleton and the contact actions skeleton.

- [ ] **Step 5: Check the order and responsive behavior**

On `/team/orlando-dela-cruz` at 1440, 1024, 768, 390, and 320 widths:

- The contact card is below the complete skills band.
- The side column no longer contains the contact card.
- The skills `Show All` toggle still expands and collapses its own group.
- The contact card's two actions still fit without overflow.
- The profile skeleton (`?state=loading` in dev) shows the same order.
- Check both themes.

### Task 2: Remove the skill-count numbers

**Files:**
- Modify: `src/features/team/sections/TeamResume.tsx`
- Modify: `src/features/team/styles/team-resume.styled.ts`
- Modify: `src/components/skeletons/SkeletonSections.tsx`

**Interfaces:** no data change. `SkillGroupData.items.length` is still used to determine whether the group overflows, but it is no longer displayed.

- [ ] **Step 1: Remove the count from the group heading**

In `SkillGroup`, delete `<S.StackCount aria-hidden="true">{group.items.length}</S.StackCount>`. Keep the label and the `StackHead` wrapper.

- [ ] **Step 2: Remove the unused style**

Delete the `StackCount` export from `team-resume.styled.ts` after confirming it has no other consumer. Search for `StackCount` before deleting.

- [ ] **Step 3: Remove the count from the skeleton**

In `SkeletonSections.tsx`, delete the `skillCounts` constant and the second `<SkeletonLine>` inside `S.SkillGroupHead`. Keep the group label line and the pill skeleton row. Confirm `S.SkillGroupHead` still lays out cleanly with one child; simplify its justify-content if needed.

- [ ] **Step 4: Verify the skills band**

On the team profile at desktop and mobile widths:

- No group shows a count beside its label.
- A group that overflows still shows `Show All`; expanding and collapsing still works.
- A short group still shows no toggle.
- The skills skeleton has no count placeholder.
- Check light and dark themes.

### Task 3: Put the social links in the footer

**Files:**
- Modify: `src/data/socials.ts`
- Modify: `src/components/navigation/DesktopSidebar.tsx`
- Modify: `src/components/layout/SiteFooter.tsx`
- Modify: `src/components/layout/styles/site-footer.styled.ts`

**Interfaces:** add one small pure helper so the rail and footer share the same blank-filtering rule:

```ts
export type ActiveSocialLink = SocialPlatformConfig & { href: string }

export function activeSocialLinks(
  socials?: Partial<SocialLinks> | null,
): ActiveSocialLink[] {
  const resolved = resolveSocialLinks(socials)
  return socialPlatforms.flatMap(({ id, label }) => {
    const href = resolved[id].trim()
    return href ? [{ id, label, href }] : []
  })
}
```

This keeps `resolveSocialLinks` behavior unchanged and avoids duplicating the five-platform filter.

- [ ] **Step 1: Add the shared active-link helper**

Add `activeSocialLinks` to `src/data/socials.ts` and use it in `DesktopSidebar.tsx` in place of the inline `socialPlatforms.flatMap(...)` block. The rail's collapsed behavior, labels, `target="_blank"`, and `rel="noopener noreferrer"` stay unchanged.

- [ ] **Step 2: Render the footer social row**

In `SiteFooter.tsx`:

- Import `activeSocialLinks` from `@/data` and `SocialIcon` from `@/components/navigation/SocialIcon`.
- Compute `const socialLinks = activeSocialLinks(site.socials)`.
- Inside `S.Brand`, after `S.Tagline`, render a social navigation block only when `socialLinks.length > 0`:

```tsx
<S.SocialNav aria-label="Ordacy social profiles">
  <S.SocialList>
    {socialLinks.map(({ id, label, href }) => (
      <li key={id}>
        <S.SocialLink
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Ordacy on ${label}`}
          title={`Ordacy on ${label}`}
        >
          <SocialIcon platform={id} />
        </S.SocialLink>
      </li>
    ))}
  </S.SocialList>
</S.SocialNav>
```

The brand column spans both footer columns on mobile, so this row appears above Explore and Pages on phones. Use a distinct landmark label from the rail's "Social profiles" to avoid two identically named navigation landmarks on desktop.

- [ ] **Step 3: Style the footer row**

In `site-footer.styled.ts`, add `SocialNav`, `SocialList`, and `SocialLink` styles using the existing theme tokens:

- Left-aligned flex row with an 8px gap and wrap enabled.
- 44×44px round icon buttons with a visible border and focus ring.
- Same hover treatment as the rail: accent border, accent icon, and a 2px lift.
- Respect `prefers-reduced-motion` by removing the lift.
- Keep the row visually secondary to the footer nav columns.

- [ ] **Step 4: Verify footer and rail parity**

At 1440 and 390 widths:

- The footer shows the same five icons, in the same order, as the rail.
- Each link opens the correct `site.socials` URL in a new tab with `rel="noopener noreferrer"`.
- A blank social URL hides that icon in both places.
- The footer row is visible on mobile and does not collide with the floating bottom nav.
- The rail still hides socials when collapsed.
- Keyboard focus reaches each footer icon with a visible ring.
- Check light and dark themes.

### Task 4: Rename the public Testimonials nav label

**Files:**
- Modify: `src/components/navigation/navigation.ts`

**Interfaces:** no route or data change. The label is rendered by the rail, Top Bar page title, footer Explore list, and mobile bottom nav.

- [ ] **Step 1: Change the label**

Set the `testimonials` navigation item's `label` to `'Reviews'`. Remove the now-redundant `mobileLabel: 'Reviews'` from `mobileNavItems` so there is one label source.

- [ ] **Step 2: Confirm everything derives from navigation**

Check that the following all read "Reviews" without further edits:

- Desktop rail primary navigation.
- Footer Explore list.
- Top Bar page title on `/testimonials`.
- Mobile bottom navigation (already "Reviews").
- `getPageTitle('/testimonials')`.

Do not rename the route, page heading, SEO metadata, admin navigation, or the Testimonials admin page.

- [ ] **Step 3: Check the page and admin boundaries**

On `/testimonials`, confirm the nav says "Reviews" while the page content still presents testimonials. In `/admin`, confirm the admin navigation still says "Testimonials". This is intentional: the public label changed, the CMS section did not.

### Task 5: Keep the Projects category filters in one row

**Files:**
- Modify: `src/features/projects/styles/projects-page.styled.ts`
- Modify only if keyboard testing requires it: `src/features/projects/ProjectsPage.tsx`

**Interfaces:** no data or filter behavior change. The same `filters` array and `selectCategory` handler are used.

- [ ] **Step 1: Stop the chip row from wrapping**

Change `FilterChips` from a wrapping flex row to a single scrollable row:

```ts
export const FilterChips = styled.div`
  display: flex;
  flex-wrap: nowrap;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: 4px;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: thin;
  scrollbar-color: ${({ theme }) => theme.colors.border.default} transparent;
  -webkit-overflow-scrolling: touch;

  & > * {
    flex: 0 0 auto;
  }

  &::-webkit-scrollbar {
    height: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    border-radius: ${({ theme }) => theme.radii.pill};
    background: ${({ theme }) => theme.colors.border.default};
  }

  &::-webkit-scrollbar-thumb:hover {
    background: ${({ theme }) => theme.colors.text.accent};
  }
`
```

The 4px padding keeps the chips' 2px focus outlines from being clipped by the scroll container. Adjust the panel gap if the extra padding makes the row look unbalanced.

- [ ] **Step 2: Preserve chip sizing and behavior**

Confirm `Chip` keeps `white-space: nowrap`, its 44px height, active styling, and count badge. Do not reduce chip padding or hide the count to make the row fit. The row scrolls instead.

- [ ] **Step 3: Verify overflow without changing content**

At 1440, 1280, 1024, and 768 widths:

- All current category chips sit on one row with no wrapping.
- If the row is wider than the panel, it scrolls horizontally and the scrollbar is visibly usable.
- Temporarily constrain the filter row in browser devtools (for example, set its width to 20rem) and confirm the chips do not wrap; remove the devtools override afterward.
- Clicking each chip still filters the projects and resets pagination to page 1.
- The active chip remains visible while scrolling.
- Tab through the chips; the browser scrolls the focused chip into view and the focus ring is not clipped.
- The mobile All + Categories bar is unchanged.
- The Projects carousel and expanded grid still render correctly.

### Task 6: Preselect the contact budget from a pricing card

**Files:**
- Modify: `src/features/home/sections/Pricing.tsx`
- Modify: `src/features/home/sections/styles/pricing.styled.ts`
- Modify: `src/components/ui/styles/buttons.styled.ts`
- Modify: `src/components/ui/SelectField.tsx`
- Modify: `src/features/contact/ContactForm.tsx`
- Modify only if the hash does not land correctly: `src/features/contact/ContactPage.tsx`

**Interfaces:** `PricingPlans` keeps its current props. `SelectField` gains optional controlled props:

```ts
type SelectFieldProps = {
  // existing props
  value?: string
  onChange?: ChangeEventHandler<HTMLSelectElement>
}
```

When `value` is provided, the select is controlled; otherwise it uses `defaultValue` exactly as it does today. The feedback form continues to use the uncontrolled path.

- [ ] **Step 1: Make each pricing card a single link**

In `pricing.styled.ts`, change `Card` from `styled.article` to `styled(Link)` and add `color: inherit` and `text-decoration: none`. Keep the existing card shell, hover elevation, featured border, and reveal animation. Add a `focus-visible` outline so the whole-card link is keyboard-visible.

In `Pricing.tsx`, give each card a destination:

```tsx
<S.Card
  to={`/contact?plan=${encodeURIComponent(plan.id)}#inquiry-form`}
  aria-label={`${plan.name} plan — ${plan.cta}`}
  $featured={featured}
  $index={planIndex}
>
```

Remove the nested CTA link. Render the CTA as a non-interactive visual element instead. Export the existing `primaryStyles` from `buttons.styled.ts` (or add a small `PrimaryVisual` span there) so the visual keeps the exact primary-button treatment; add a `FeaturedCta` variant for Growth's existing glow. Keep the CTA's icon and label. Update `CardAction`'s child selector from `& > a` to the visual element. Remove or rename the now-unused `FeaturedButton` and `PrimaryButton` references in `Pricing.tsx` so no nested link remains.

- [ ] **Step 2: Confirm the pricing page still has one interactive target per card**

There must be no `<a>` or `<button>` inside the card link. The card's heading, price, fit list, and CTA are all inside the single link. The accessible name comes from `aria-label`, not from the concatenated card text.

- [ ] **Step 3: Add the budget mapping helper**

In `ContactForm.tsx`, keep the existing display strings for the API payload and add a helper that maps a plan id to the matching option value:

```ts
function budgetValue(plan: (typeof plans)[number]) {
  return plan.prices.PHP
    ? `${plan.name}: ${plan.prices.PHP}`
    : `${plan.name}: quote`
}

const budgetOptions = plans.map(budgetValue)

function initialBudget(planId: string | null) {
  const plan = plans.find((item) => item.id === planId)
  return plan ? budgetValue(plan) : ''
}
```

Use `budgetValue` for the `budgetOptions` array too, so the CTA link's plan id and the option value cannot drift.

- [ ] **Step 4: Read the query parameter and control the select**

In `ContactForm.tsx`, import `useSearchParams` from `react-router-dom`. Initialize the form's budget state from `initialBudget(searchParams.get('plan'))`. Pass `value` and `onChange` to `SelectField` so the selection is visible immediately and still participates in the native `FormData` submission.

Keep the existing behavior when there is no query parameter or an unknown id: the first option remains "Not sure yet". Do not change `planOptions` values or the `InquiryInput.plan` payload shape.

- [ ] **Step 5: Verify the hand-off**

From `/pricing`:

- Click any part of Starter: navigate to `/contact?plan=starter#inquiry-form`; the Budget range shows `Starter: ₱10,000`.
- Click any part of Growth: the budget shows `Growth: ₱40,000`.
- Click any part of Custom: the budget shows `Custom: quote`.
- Click the visible CTA itself: same result, with no double navigation.
- The form lands at the inquiry form, not the top of the contact page.
- Submit the form and confirm the selected budget reaches the API payload.
- Visit `/contact` directly: the budget stays "Not sure yet".
- Visit `/contact?plan=unknown`: the budget stays "Not sure yet".
- Repeat from the Home pricing section; the same behavior is expected.
- Use keyboard Tab + Enter on a card; the card has one focus stop and a visible focus ring.
- Confirm the currency toggle, compare table, and help CTA are unchanged.

### Task 7: Verify and release

**Commands:**

- [ ] `npm run typecheck`
- [ ] `npm run lint`
- [ ] `npm run check:grid`
- [ ] `npm run build`
- [ ] `npm test`

**Browser matrix:**

- [ ] Team profile at 1440, 1024, 768, 390, and 320: contact card below skills; no skill counts; toggles and actions work.
- [ ] Team skeleton (`?state=loading` in dev): same order, no count placeholders.
- [ ] Footer at 1440 and 390: five social links, correct hrefs, blank hiding, focus rings, no bottom-nav collision.
- [ ] Nav: "Reviews" in the rail, footer, Top Bar, and mobile bottom nav; route and page content unchanged.
- [ ] Projects at 1440, 1280, 1024, and 768: one non-wrapping chip row; horizontal overflow works; active state and filtering work; mobile segmented bar unchanged.
- [ ] Pricing at 1440 and 390: whole-card click and keyboard activation navigate correctly; budget preselection works for all three plans; invalid/missing query falls back; form submission carries the budget.
- [ ] Light and dark themes on every changed surface.
- [ ] `prefers-reduced-motion: reduce`: no social-icon lift, no new motion; existing card reveals still respect reduced motion.

**Release:**

- [ ] Commit the batch with a message such as `feat: refine team, footer, projects, and pricing hand-off`.
- [ ] Deploy production with `vercel --prod --yes`.
- [ ] Verify the six changes on `https://ordacy.vercel.app` and confirm the deployed commit.
- [ ] Confirm the live `/api/content` social URLs are the owner's saved profiles; the footer reads the same `site.socials` payload as the rail.

## Review Focus

- The contact card must be **after** the full-width skills band, not in the right resume column.
- Skill counts must disappear from both the real page and the loading skeleton.
- The footer social row must use the same five owner-managed links as the rail and must be usable at 320px.
- The public nav label must read "Reviews" everywhere it is derived from `navigation.ts`; the `/testimonials` route and content stay intact.
- The Projects chip row must never wrap; overflow is horizontal scroll, not a second row.
- Each pricing card must have **one** interactive target and one accessible name.
- The pricing URL must carry a plan id, and the contact form must map it to the existing budget option string without changing stored values.

## Out of Scope

- Renaming the `/testimonials` route, page heading, SEO copy, or admin section.
- Adding social links to the mobile More sheet; the footer is the requested mobile surface.
- Changing the mobile Projects segmented filter.
- A desktop pagination control for the full Projects grid.
- Database, Supabase, API, seed-data, or admin-form changes.
- Changing the actual social profile URLs; those remain owner-managed in Settings.

## Execution record

- **Commit:** `4becab0` (`feat: refine team, footer, projects, and pricing hand-off`).
- **Deployment:** `dpl_GwD75FtfghXARFuSW2f6kMUua9jv`, aliased to https://ordacy.vercel.app.
- **Checks:** typecheck, lint, `check:grid`, 65/65 tests, and production build passed.
- **Browser:** team order and count removal at 1440/390/320; five footer social links with real `site.socials` URLs; "Reviews" in the rail, footer, Top Bar, and mobile nav; Projects filter one-line overflow at 1440/1024/768 with no page overflow; pricing hand-off for Starter, Growth, and Custom on desktop and mobile; direct and invalid contact URLs fall back to "Not sure yet".
- **Accessibility:** axe WCAG 2A/2AA reported 0 violations on the team, Projects, Pricing, and Contact pages.
- **Notes:** `ContactPage.tsx` and `ProjectsPage.tsx` needed no changes; the existing hash-scroll and filter handlers worked as planned.
