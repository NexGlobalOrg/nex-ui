---
id: IMP-0060
title: "Storybook sidebar and header sticky positioning"
repository: nex-ui
area: "documentation-layout"
type: "fix"
status: PLANNED
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations: ["IMP-0043", "IMP-0045"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0060 — Storybook sidebar and header sticky positioning

## 1. Executive Summary

Correct the shared Storybook documentation layout so the right-hand "On this
page" sidebar stays completely below the sticky topbar during scroll, fits the
remaining viewport with independent scrolling, and anchor navigation lands
section headings below the header. Centralize the header height, layout gap,
sticky offset, and available-height calculation in shared layout variables,
measure the rendered header height for responsive accuracy, update design
governance/validation, and add regression tests.

## 2. Background and Context

The Storybook gallery is the route-based Vue-equivalent React documentation
shell under `src/showcase/`. `.showcaseShell` is a two-column grid with a sticky
left navigation sidebar and a main column. The main column renders a sticky
`.showcaseTopbar` and a `.showcaseContentRow` containing the article and the
right `.showcaseOnThisPage` outline.

`src/showcase/showcase.css` currently positions `.showcaseOnThisPage` with
`top: calc(var(--nex-space-10) + var(--nex-space-2))` and a max-height based on
that fixed calculation. `.showcaseTopbar` uses padding `--nex-space-3` and
contains a 44px min-size control (interactive target / default button height)
plus a 1px border, producing an actual rendered height of 69px at desktop. The
right sidebar's 48px top offset therefore sits 21px behind the header while
scrolling. `documentation.css` also uses a separate fixed
`scroll-margin-top: calc(var(--nex-space-10) + var(--nex-space-4))`, so anchor
navigation can place headings under the topbar. `outline.ts` uses a default
120px active-heading offset rather than the shared sticky offset.

## 3. Problem Statement

Sticky offsets and anchor scroll margins are defined as independent hardcoded
token expressions that do not match the actual header height, causing the right
documentation sidebar and section headings to be obscured by the sticky header.
The layout lacks one authoritative header-height/layout-gap definition and does
not measure the real topbar when it wraps at responsive widths.

## 4. Motivation

The right outline must remain usable and legible during long component pages,
section navigation must land predictably below the header, and future layout
changes should inherit one centralized, token-based positioning contract rather
than accumulating page-specific pixel workarounds.

## 5. Objectives

- Centralize topbar height, layout gap, sticky offset, and sidebar available
  height in shared Storybook layout custom properties.
- Compute the sticky offset from the actual rendered topbar height plus the
  chosen design-system spacing token; update it when the header resizes.
- Keep the right sidebar entirely below the topbar at all scroll positions and
  independently scrollable within the remaining viewport.
- Use the same sticky offset for documentation heading `scroll-margin-top` and
  active-heading measurement so anchors remain below the header.
- Preserve existing navigation, active section tracking, reduced-motion, and
  responsive hide/adapt behavior.
- Update design governance, documentation, validation, and regression tests.

## 6. Non-Objectives

- Do not hide the right outline or clip overflowing page content to mask overlap.
- Do not solve the issue only by raising z-index or adding page-specific CSS.
- Do not change public component APIs, package exports, themes, or unrelated
  Storybook navigation behavior.
- Do not change the left sidebar, mobile drawer, route parser, or search.
- Do not add browser automation dependencies or weaken existing checks.

## 7. Requirements

- `.showcaseShell` must define centralized layout variables for topbar height,
  layout spacing, and sticky offset using existing token dimensions.
- Topbar height must reflect the actual rendered `.showcaseTopbar` height across
  responsive widths, with CSS fallback derived from the shared tokens.
- `.showcaseOnThisPage` sticky top must use the shared sticky offset; its
  max-height must account for the viewport minus sticky offset and bottom
  spacing; it must retain `overflow-y: auto` and independent scrolling.
- Documentation heading anchors must use the shared sticky offset in
  `scroll-margin-top`, including disclosure headings.
- Active heading detection must use the computed shared sticky offset when
  available and preserve fallback behavior.
- Design governance and the visual-quality skill must document sticky
  header/sidebar/heading offset rules to prevent recurrence.
- Automated validation and focused unit tests must cover the shared variables,
  no hardcoded offset expressions, responsive height measurement, and anchor/
  active-heading behavior.
- Existing navigation, active-route/section state, responsive hiding, reduced
  motion, and theme behavior must remain intact.

## 8. Acceptance Criteria

1. The right sidebar is positioned at the actual topbar height plus the shared
   layout spacing token, never behind the header during scroll.
2. Sidebar max-height subtracts the shared sticky offset and bottom spacing from
   the viewport and it remains independently scrollable.
3. Heading anchor scroll margin uses the same shared offset; anchor navigation
   leaves section headings visible below the header.
4. Topbar height is dynamically measured on mount/resize (with token-derived CSS
   fallback) and no duplicated hardcoded pixel offsets are introduced.
5. Design governance/validation and visual-quality skill guidance prevent
   similar sticky offset regressions.
6. Focused unit tests and documentation-design checks pass; visual validation
   across pages/viewports/themes is recorded; full `pnpm quality` passes.

## 9. Existing Implementation Analysis

- `src/showcase/showcase.css`: `.showcaseTopbar` is sticky `top: 0` with
  `padding: var(--nex-space-3) var(--nex-space-6)` and border; rendered height
  measured as 69px in the gallery. `.showcaseSidebar` is sticky `top: 0` with
  height `100vh` and independent scroll region. `.showcaseOnThisPage` is sticky
  `top: calc(var(--nex-space-10) + var(--nex-space-2))` (48px) with
  `max-height: calc(100vh - var(--nex-space-10) - var(--nex-space-4))` and
  `overflow-y: auto`.
- `src/showcase/documentation/documentation.css`: heading h2/h3/disclosure uses
  `scroll-margin-top: calc(var(--nex-space-10) + var(--nex-space-4))` (56px).
- `src/showcase/documentation/outline.ts`: `findActiveDocumentationHeading`
  defaults to a 120px offset; `showcase.tsx` calls it without measuring the
  shared sticky offset.
- `src/showcase/showcase.tsx`: renders `.showcaseShell`, `.showcaseTopbar`,
  `.showcaseContentRow`, `.showcaseMain`, and `<OnThisPage>`.
- `scripts/documentation/validate-documentation-design.mjs` enforces sticky declarations and
  generic `scroll-margin-top: calc(`; tests assert source constraints.
- `tests/documentation-outline.test.ts` and `tests/on-this-page.test.tsx` cover
  outline derivation, active heading selection, direct hash scrolling, and
  source CSS/motion constraints.
- Relevant governance docs: `docs/design/DOCUMENTATION_DESIGN.md` and
  `.github/skills/accessibility-visual-quality/SKILL.md`.

## 10. Impact Analysis

Changes affect shared showcase CSS (layout variables, topbar min-height,
right outline positioning/height, heading scroll margin), showcase component
measurement refs/effects, outline measurement helper/active offset, design
governance validation/tests, documentation design docs, and visual-quality
skill guidance. No package runtime APIs, component styles, or public tokens
change.

## 11. Architecture and Design

Define centralized layout custom properties on `.showcaseShell`:

- `--showcase-topbar-height`: token-derived CSS fallback for the desktop topbar
  height (`interactive target min size + 2 * space-3 + border width`).
- `--showcase-layout-gap`: the chosen spacing token (`--nex-space-4`) used
  consistently between header, sidebar, and anchor landing position.
- `--showcase-sticky-offset`: `calc(var(--showcase-topbar-height) + var(--showcase-layout-gap))`.

`showcase.tsx` measures the rendered topbar with `getBoundingClientRect().height`
and updates `--showcase-topbar-height` on `.showcaseShell` via `ResizeObserver`
with a resize-event fallback. `.showcaseTopbar` uses `min-height:
var(--showcase-topbar-height)` so the CSS fallback and rendered base match.
`.showcaseOnThisPage` uses `top: var(--showcase-sticky-offset)` and
`max-height: calc(100dvh - var(--showcase-sticky-offset) - var(--showcase-layout-gap))`,
retaining `overflow-y: auto` and `overscroll-behavior` as appropriate.
`documentation.css` applies `scroll-margin-top: var(--showcase-sticky-offset)`
to h2/h3/disclosure headings. A small outline helper reads the first heading's
computed `scroll-margin-top` and the component passes that offset to
`findActiveDocumentationHeading`, preserving the existing fallback helper
behavior in non-layout environments such as jsdom.

## 12. Alternatives Considered

- Only increase the sidebar's z-index: rejected; it does not prevent the
  header/sidebar overlap and violates the requirement.
- Hardcode a new 69px/85px offset: rejected; duplicated pixel values would drift
  with header content/responsive wrapping and tokens.
- Per-page CSS overrides: rejected; the bug is in the shared documentation shell
  and every page must inherit the correction.
- Hide sidebar overflow or reduce content: rejected; sidebar must remain
  independently scrollable and content cannot be hidden.
- Fixed-only CSS offset without JS measurement: viable at desktop but inaccurate
  when the topbar wraps on narrow viewports or content changes; measurement is
  necessary for actual header height.

## 13. Technical Decisions

- Use CSS custom properties on `.showcaseShell` as the single source of layout
  offsets and spacing.
- Use `ResizeObserver` (with window resize fallback) to set actual topbar height
  as a CSS custom property; no hardcoded measurement constant in JS.
- Use `--nex-space-4` as the shared vertical gap, and `100dvh` for available
  viewport height with the shared offset and gap subtracted.
- Keep the existing `findActiveDocumentationHeading` fallback default for
  non-layout test environments; pass the computed heading scroll offset in the
  browser path.
- Update design governance validator to enforce centralized sticky offset
  declarations and heading scroll-margin variables.

## 14. Implementation Strategy

1. Create and validate this implementation record and linked changelog entry.
2. Add centralized layout variables and update topbar/outline/heading CSS.
3. Add topbar height measurement and computed sticky offset to showcase/outline
   runtime with refs/effects.
4. Update design governance docs, visual-quality skill, and
   documentation-design validator/tests.
5. Add/update regression tests, run focused tests and full `pnpm quality`, and
   perform visual validation across documentation pages, viewports, and themes.

## 15. Atomic Commit Plan

Runtime prohibits Git staging/commits; changes remain unstaged. Coherent review
boundaries: layout CSS/component measurement, design governance validator/docs/
tests, and implementation record/changelog completion.

## 16. Detailed Implementation

Implementation has not started. Actual CSS values, measurement behavior,
visual inspection evidence, and test results will be recorded after execution.

## 17. Affected Files and Modules

- `src/showcase/showcase.css` - centralized topbar/sticky layout variables,
  topbar min-height, right outline offset/max-height.
- `src/showcase/showcase.tsx` - shell/topbar refs and measured height effect.
- `src/showcase/documentation/outline.ts` - computed sticky offset helper.
- `src/showcase/documentation/documentation.css` - shared heading scroll margin.
- `tests/documentation-outline.test.ts`, `tests/on-this-page.test.tsx` -
  regression coverage.
- `scripts/documentation/validate-documentation-design.mjs` and
  `scripts/check-documentation-design.test.mjs` - enforced sticky-offset
  contract.
- `docs/design/DOCUMENTATION_DESIGN.md` and
  `.github/skills/accessibility-visual-quality/SKILL.md` - governance guidance.
- this implementation record and `CHANGELOG.md`.

## 18. Public API and Contract Changes

No public package API or component contract change. The internal showcase
layout contract adds centralized custom properties and geometry behavior.

## 19. Dependencies

No dependencies added or changed. Existing React, DOM `ResizeObserver`, CSS
custom properties, and Vitest testing infrastructure are used.

## 20. Data and State Changes

No persistence or application data changes. Only showcase DOM measurement state
and CSS custom properties change.

## 21. Security Considerations

Not applicable; no credentials, network, or privileged APIs touched.

## 22. Performance Considerations

One ResizeObserver on the topbar updates a single CSS custom property on resize;
no per-scroll layout writes. Scroll handling continues to measure heading
positions only for active section tracking.

## 23. Accessibility Considerations

Right outline remains visible, scrollable, keyboard-focusable, and not covered
by the header. Anchor navigation must leave headings visible below the sticky
header, preserving orientation for keyboard/screen-reader users. Focus outlines
and reduced motion are unchanged.

## 24. Internationalization Considerations

No UI strings change. Existing localized-independent documentation labels remain
unchanged.

## 25. Theme and UI/UX Considerations

The sticky offset uses layout tokens independent of theme, so light, dark, and
system themes share identical geometry. Visual verification will inspect all
supported themes and responsive breakpoints.

## 26. Error Handling

When measurement or `ResizeObserver` is unavailable, the token-derived CSS
fallback remains in effect; window resize fallback still updates height. Zero or
invalid measurements do not overwrite the fallback; missing computed scroll
margin falls back to the existing outline behavior.

## 27. Edge Cases

- Topbar wrapping below `48rem` produces a taller actual height; dynamic
  measurement updates heading scroll margin and available sidebar height while
  the outline remains hidden below `64rem` by responsive policy.
- ResizeObserver absence (e.g., jsdom/older environments) uses window resize.
- Direct URL fragment links and in-page outline clicks both rely on
  `scroll-margin-top`; heading focus/active states remain intact.
- Sidebar content shorter than available height stays top-aligned via
  `align-content: start`; longer content scrolls within the max-height.
- No z-index escalation or overflow hiding is used to mask geometry.

## 28. Unit Testing Strategy

Add/update focused unit tests for:

- central CSS variables and right outline `top`/`max-height` formula using shared
  offsets and `overflow-y: auto`;
- heading `scroll-margin-top` using the shared sticky offset and absence of old
  hardcoded expressions;
- topbar height measurement setting `--showcase-topbar-height` (with mocked
  `ResizeObserver`/rect) and preserving fallback;
- active outline offset reading computed scroll margin and direct hash anchor
  invocation;
- documentation-design validator rejecting missing centralized sticky offset and
  generic/hardcoded anchor offsets.
  Preserve existing navigation/active/responsive reducers tests; no browser test
  framework added.

## 29. Actual Unit Test Results

To be recorded after execution.

## 30. Quality Gate Results

To be recorded after execution, including `pnpm quality` and visual validation
evidence for light, dark, and system themes across component/guide pages and
viewport sizes.

## 31. Migration and Compatibility

No public API migration. Existing gallery routes, navigation state, active
tracking, responsive hiding, and themes remain compatible; layout geometry
improves automatically for every documentation page.

## 32. Rollback Strategy

Restore prior showcase CSS/component/outline implementation, design validation,
docs/skill guidance, and tests; revert record/changelog entries. No data or
package release rollback needed.

## 33. Risks and Mitigations

- Risk of stale measured height: observe topbar with ResizeObserver and window
  resize fallback; CSS token fallback exists before measurement.
- Risk of anchor still hidden by header: use the same shared sticky offset for
  heading scroll-margin and active measurement; verify with direct fragments and
  outline clicks.
- Risk of jsdom/SSR regression: guard browser APIs and retain CSS fallback and
  existing outline fallback behavior.
- Risk of validator/test brittleness: update source-constraint tests and
  documentation-design validator to enforce the new centralized contract.
- Risk of changing unrelated navigation: limit changes to showcase layout
  variables, topbar measurement, outline offset, and heading scroll margin.

## 34. Known Limitations

Automated jsdom tests cannot prove actual rendered geometry; browser visual
inspection at desktop/tablet/mobile widths and supported themes is required and
will be recorded. No separate mobile right sidebar exists by design.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-26: Inspected showcase CSS/component/outline code, documentation
  design standards, visual-quality skill, design validation/tests, and measured
  rendered topbar/sidebar geometry (69px topbar; 48px sidebar offset); created
  this record and planned changelog entry. Implementation has not started.

## 37. Related Resources

- [Documentation design standards](../design/DOCUMENTATION_DESIGN.md)
- [Visual identity](../design/VISUAL_IDENTITY.md)
- [Composition patterns](../design/COMPOSITION_PATTERNS.md)
- [Accessibility visual quality skill](../../.github/skills/accessibility-visual-quality/SKILL.md)
- [IMP-0043 on-this-page navigation](./0043-on-this-page-navigation.md)
- [IMP-0045 global documentation search](./0045-global-documentation-search.md)
- [CHANGELOG](../../CHANGELOG.md)

## 38. Final Outcome

Pending implementation and validation.

## 39. Validation Plan

Before implementation validate this record and changelog with
`pnpm implementation:validate` and targeted Prettier checks.

During implementation verify:

- CSS defines centralized topbar height/layout gap/sticky offset variables and
  right outline uses shared sticky top and viewport-derived max-height with
  independent overflow scrolling.
- Heading anchor scroll margins use the same sticky offset; direct fragment
  navigation and outline clicks leave headings below the topbar.
- Topbar measured height updates CSS custom property on mount/resize and CSS
  fallback works without JS measurement.
- Design governance validation and tests enforce the centralized offset contract
  and reject duplicated/hardcoded sticky/scroll-margin offsets.
- Visual inspection across component/guide/composition pages, desktop/tablet/
  mobile viewport sizes, and light/dark/system themes confirms the sidebar and
  headings remain clear of the header and scroll independently.
- Run focused tests (`pnpm exec vitest run tests/documentation-outline.test.ts tests/on-this-page.test.tsx scripts/check-documentation-design.test.mjs`), `pnpm docs:check`, `pnpm format:check`, and full `pnpm quality`; record actual results.
