---
id: IMP-0039
title: "Persistent collapsible documentation sidebar and mobile navigation"
repository: nex-ui
area: "docs"
type: "feature"
status: PLANNED
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations: ["IMP-0038", "IMP-0035"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0039 — Persistent collapsible documentation sidebar and mobile navigation

## 1. Executive Summary

Enhance the route-based Nex UI showcase navigation with a persistent,
shadcn/ui-inspired documentation sidebar: fixed top-level documentation sections
(Getting started, Installation, Foundations, Design tokens, Components,
Accessibility), collapsible component categories with persistent expanded state,
active-route highlighting, independent sidebar scrolling, and a responsive
mobile navigation drawer. Add guide pages for Getting started, Installation,
Design tokens and Accessibility, update routing and tests, and keep the existing
Vite/React showcase, component docs and examples unchanged. Validate light,
dark/system token usage and quality gates; record browser visual limitations.

## 2. Background and Context

- `src/showcase/showcase.tsx` currently renders a persistent `ShowcaseSidebar`
  with Overview and every `showcaseCategories` group flattened as links; it has
  no collapsible groups, no dedicated guide pages, no mobile drawer and sidebar
  scrolls as one block.
- `src/showcase/routing.ts` resolves home, category, component and not-found
  paths; category `getting-started` and `composition-patterns` have no component
  docs (`composition-patterns` renders the composition guide).
- `src/showcase/showcase.css` contains `.showcaseShell` two-column layout,
  `.showcaseSidebar`, navigation links and responsive stacked sidebar at
  `width <= 64rem`; sidebar is not an independent scroll region and there is no
  mobile toggle/drawer.
- Existing docs modules provide 48 component entries; `showcaseCategories`
  defines getting-started, foundations, actions, inputs, data-display, layout,
  feedback, overlays, motion and composition-patterns.
- `ThemeProvider`/`ThemeSwitcher` are already mounted in the showcase shell and
  must continue supporting light/dark/system themes.
- `src/showcase/showcase.test.tsx` covers routed component pages, navigation,
  titles, not-found and all component routes; sidebar tests currently expect
  flat links.

## 3. Problem Statement

The documentation sidebar is a flat list of categories/components with no
clear guide/section hierarchy, cannot collapse large component categories,
cannot preserve category expansion state intentionally, lacks a mobile drawer,
and does not provide direct guide pages for Getting started, Installation,
Design tokens or Accessibility. As the component inventory grows, navigation
becomes long and unusable on narrow screens.

## 4. Motivation

A persistent sidebar modeled on shadcn/ui documentation makes sections easy to
scan, keeps component categories collapsible and stateful, gives mobile users a
drawer, and pairs direct guide pages with component routes. This is a
documentation-navigation improvement with no package API changes.

## 5. Objectives

- Add guide route support and guide pages for Getting started, Installation,
  Design tokens and Accessibility.
- Rework sidebar navigation into named sections: Getting started (Getting
  started, Installation), Foundations (category + collapsible component links),
  Design tokens, Components (collapsible category groups), Accessibility.
- Keep expanded/collapsed category state across route changes; default category
  groups expanded so all component links remain discoverable.
- Highlight active guide/category/component links with `aria-current="page"`.
- Make desktop sidebar brand fixed and navigation independently scrollable.
- Add a responsive mobile menu button + drawer with backdrop, close button,
  focus on open, Escape close, close after navigation and focus styles.
- Maintain consistent token-based padding, spacing, typography, transitions,
  focus states, and restrained surfaces without decorative cards/borders.
- Preserve all existing component routes, docs/examples, themes and tests.
- Add/update unit tests and run quality gates; record visual limitations.

## 6. Non-Objectives

- Changing public component APIs/styles or NexSignVault.
- Adding a sidebar/component library or router dependency.
- Rewriting component documentation entries or interactive examples.
- Building a separate static documentation site or hosting setup.
- Adding E2E/browser automation.

## 7. Requirements

- `routing.ts` adds guide routes `/docs/getting-started`,
  `/docs/installation`, `/docs/design-tokens`, `/docs/accessibility` with pure
  path helpers and titles; existing routes/aliases/not-found remain intact.
- Sidebar sections/links:
  - Getting started section: Getting started, Installation.
  - Foundations section: collapsible Foundations category with its component
    links and category page link.
  - Design tokens section: Design tokens.
  - Components section: collapsible category groups for non-guide/non-foundation
    categories (including composition guide category link if present).
  - Accessibility section: Accessibility.
- Category groups have toggle buttons with `aria-expanded`/`aria-controls`, icon
  rotation, and content rendered only when expanded; expansion state is held in
  `ShowcaseContents` so it persists across route changes.
- Active links use `aria-current="page"` and shared active token styles.
- Desktop shell: sidebar fixed/sticky full viewport height with brand area fixed
  and navigation area `overflow-y: auto; min-height: 0`.
- Mobile (<=64rem): desktop sidebar hidden; topbar shows menu `IconButton`;
  opening shows a fixed drawer over a backdrop with accessible dialog label,
  close button, focus placement, Escape listener, route-navigation close and
  restored trigger focus after explicit close.
- Guide pages render only static documentation content with headings, token
  copy, lists and code snippets; no new package components/dependencies.
- Light/dark/system themes and reduced motion tokens apply; no decorative
  shadows/gradients/cards/borders beyond subtle navigation borders.
- Tests cover new routes/guide pages, collapsible state persistence, active
  highlighting, mobile drawer open/close/navigation/focus, and existing route/
  interaction tests.

## 8. Acceptance Criteria

- Sidebar visibly groups documentation sections and collapsible component
  categories, highlights the current route, and independently scrolls.
- Mobile drawer opens/closes via button, backdrop, Escape and navigation; focus
  is managed and links are accessible.
- Category expansion state persists while switching between docs pages.
- Guide routes render Getting started, Installation, Design tokens and
  Accessibility pages directly; existing component routes still work.
- Existing docs/examples/playgrounds and themes remain intact; all tests and
  quality gates pass (or blockers are recorded honestly).
- No new dependencies; implementation follows existing Vite/React showcase.

## 9. Existing Implementation Analysis

- `ShowcaseContents` maintains `pathname`, popstate listener, title effect and
  `navigate` via `history.pushState`; renders `ShowcaseSidebar`,
  `ShowcaseBreadcrumbs`, `ShowcaseTopbar` and route content.
- `ShowcaseSidebar` renders brand, overview link and `showcaseCategories.map`
  category + component links with flat `ShowcaseNavLink`; no buttons/toggles.
- Routing supports `/`, `/components`, `/components/:category`,
  `/components/:category/:slug`, `/components/:slug`, not-found; no guide kind.
- `showcase.css` sidebar is `position: sticky; height: 100vh; overflow-y: auto`
  with brand/nav inside; mobile media query turns shell into one column and
  leaves sidebar in flow (no drawer).
- `showcaseCategories` has getting-started (no docs), foundations (3 docs),
  actions (3 docs), inputs (13 docs), data-display (6), layout (2), feedback
  (13), overlays (6), motion (2), composition-patterns (guide, no docs).
- Existing route tests use sidebar links by exact component name and expect all
  component links present; mobile drawer duplicates links only when opened.

## 10. Impact Analysis

Affected: `src/showcase/routing.ts`, `src/showcase/routing.test.ts`,
`src/showcase/showcase.tsx`, `src/showcase/showcase.css`,
`src/showcase/showcase.test.tsx`, new
`src/showcase/documentation/guide-pages.tsx`, README wording if needed,
record/changelog. No component source or public package API changes.

## 11. Architecture and Design

- Keep native History routing and existing shell; add guide route variant and
  pure guide id/path definitions.
- Extract/reuse a `ShowcaseNavigation` component for both desktop sidebar and
  mobile drawer, with section groups, collapsible category state passed from
  `ShowcaseContents` (`expandedCategories`, `onToggleCategory`) to preserve
  state across route changes and between desktop/mobile surfaces.
- Add guide content module with static documentation pages using existing page/
  code/list typography classes plus small guide-specific token CSS.
- Mobile drawer state lives in `ShowcaseContents`; button ref/close ref manage
  focus; Escape and backdrop/close/navigate callbacks close it.
- CSS: fixed sidebar brand + scrollable nav, section/category toggle styles,
  focus-visible outlines, responsive drawer/backdrop, reduced-motion transitions.

## 12. Alternatives Considered

- Keeping the flat sidebar and only adding CSS scrolling was rejected; misses
  collapsible categories, guide sections and mobile drawer requirements.
- Adding a sidebar library or another router was rejected; existing Vite/React
  showcase and native History routing are sufficient and dependency-free.
- Creating full separate guide files/routes outside existing showcase shell was
  rejected; guide routes integrate with existing breadcrumbs/sidebar/theme.
- Using `<details>` elements was rejected in favor of controlled toggle buttons
  so expanded state can be shared between desktop sidebar and mobile drawer and
  explicitly preserved across route changes.

## 13. Technical Decisions

- Guide ids/labels: `getting-started`, `installation`, `design-tokens`,
  `accessibility`; paths `/docs/${id}`; sidebar sections order: Getting started,
  Foundations, Design tokens, Components, Accessibility.
- All categories start expanded (`Record<ShowcaseCategoryId, boolean>` all true)
  for discoverability; toggles persist state in `ShowcaseContents`.
- Desktop sidebar is hidden at <=64rem; topbar menu `IconButton` opens a fixed
  `role="dialog" aria-modal="true"` mobile drawer containing a close `IconButton`,
  brand and shared navigation; backdrop is a labelled close button.
- Focus close button on drawer open; Escape closes; explicit close restores focus
  to the menu button; navigation link click closes drawer after navigation.
- Guide page content is static, English, token-styled, dependency-free.

## 14. Implementation Strategy

1. Create/validate this record and planned changelog entry.
2. Add guide route definitions/parser and guide page components.
3. Refactor sidebar into section/collapsible navigation and add mobile drawer
   state/focus/keyboard handling in `ShowcaseContents`.
4. Update showcase CSS for independent scrolling, collapsible toggles, mobile
   drawer, focus states and guide pages.
5. Update/add routing and showcase tests; verify all existing route/examples
   coverage remains.
6. Run focused tests and quality gates; update record/changelog with results and
   visual limitation.

## 15. Atomic Commit Plan

One Nex UI documentation-navigation commit covering routing/guide pages/sidebar/
CSS/tests/README/record/changelog. Runtime Git mutation is prohibited; leave
changes unstaged and report the boundary.

## 16. Detailed Implementation

Planned; record verified outcomes after implementation.

## 17. Affected Files and Modules

- `src/showcase/routing.ts`, `src/showcase/routing.test.ts`
- `src/showcase/documentation/guide-pages.tsx` (new)
- `src/showcase/showcase.tsx`, `src/showcase/showcase.css`
- `src/showcase/showcase.test.tsx`
- `README.md` if navigation wording changes
- record and `CHANGELOG.md`

## 18. Public API and Contract Changes

None to the published package; only internal showcase documentation routes and
navigation.

## 19. Dependencies

None; no new packages.

## 20. Data and State Changes

Adds local showcase state for expanded sidebar categories, mobile drawer
visibility and guide route state; no persistence/backend changes.

## 21. Security Considerations

Only internal root-relative documentation links; pure route validation rejects
unknown paths; no HTML injection/new external dependencies.

## 22. Performance Considerations

Sidebar renders lightweight section/category links; collapsed categories avoid
rendering their component links; route content still renders only the active
page/examples. No package runtime impact.

## 23. Accessibility Considerations

Semantic `nav`/`aside`/`main`, section headings, real anchor links,
`aria-current="page"`, toggle buttons with `aria-expanded`/`aria-controls`,
labelled mobile menu/close/backdrop buttons, focus placement and restoration in
the drawer, Escape close, keyboard-reachable links and visible focus outlines.
Reduced-motion transition rules preserve non-animated behavior.

## 24. Internationalization Considerations

Documentation/sidebar copy remains English showcase content; no package locale
resources or product copy changed.

## 25. Theme and UI/UX Considerations

Uses semantic tokens for surfaces/borders/text/accent/focus; sidebar section
headings use muted xs/medium typography, links sm/normal, active links accent
background/foreground, subtle 1px borders only between shell regions, no cards,
shadows or gradients. Light/dark/system themes inherit via existing
`ThemeProvider`; transitions use fast motion tokens with reduced-motion fallback.

## 26. Error Handling

Unknown routes still render not-found recovery; malformed guide paths resolve
not-found; drawer open/close interactions handle absent refs safely.

## 27. Edge Cases

- Category expansion state remains after navigating between components/categories
  and after opening/closing the mobile drawer.
- Active category/component/guide remains highlighted via `aria-current`.
- Direct deep links to guide and component routes select the matching sidebar
  link on initial render.
- Mobile drawer closes on backdrop, close button, Escape and link navigation;
  focus returns to the menu trigger on explicit close.
- Desktop sidebar remains independently scrollable with brand fixed; narrow
  layouts hide desktop sidebar and show the menu trigger.
- Guide category route `/components/getting-started` also renders Getting
  started content; composition-patterns still renders the composition guide.

## 28. Unit Testing Strategy

Update routing tests for guide routes/helpers/titles/not-found. Update showcase
tests for section headings/links, collapsible category toggle and state
persistence across navigation, active `aria-current`, guide page rendering,
mobile drawer open/close/Escape/backdrop/navigation/focus, title updates, and
retain all existing route/component example interaction tests and all-route
coverage.

## 29. Actual Unit Test Results

To be recorded after execution.

## 30. Quality Gate Results

To be recorded after execution.

## 31. Migration and Compatibility

Existing component/category/alias routes remain compatible; new `/docs/...`
guide routes are additive. Existing docs/examples remain at canonical routes.
No package API or consumer migration.

## 32. Rollback Strategy

Revert showcase sidebar/routing/guide/CSS/tests/record/changelog changes; no
data or package API migration.

## 33. Risks and Mitigations

- Risk of breaking existing sidebar link expectations/tests: keep component links
  in the DOM when categories are expanded (default) and update tests for scoped
  duplicate links in mobile drawer.
- Risk of drawer focus/escaping issues: test button/backdrop/Escape/focus return
  and use semantic dialog labelling.
- Risk of CSS token violations: use only semantic spacing/typography/radius/
  color/motion tokens and run Stylelint/theme checks.
- Risk of guide content duplication: keep concise static pages and reuse
  existing doc typography classes.
- Risk of coverage decline: maintain existing all-component-route test and add
  guide/mobile coverage.

## 34. Known Limitations

No direct browser visual inspection is available in this headless session;
rendered sidebar scrolling, drawer animation/focus, narrow layout and light/dark
system themes require manual verification. No E2E/browser tests added.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-26: Audit completed; record created; implementation not started.

## 37. Related Resources

- [Route-based documentation record](./0038-route-based-documentation-architecture.md)
- [Component development skill](../../.github/skills/component-development/SKILL.md)
- [Visual quality skill](../../.github/skills/accessibility-visual-quality/SKILL.md)
- [Showcase routing](../../showcase/src/routing.ts)

## 38. Final Outcome

Pending implementation.

## 39. Validation Plan

Run focused tests:
`pnpm exec vitest run src/showcase/routing.test.ts src/showcase/showcase.test.tsx`.
Run `pnpm lint:styles`, `pnpm check:theme`, `pnpm typecheck`, `pnpm lint`,
`pnpm docs:check`, `pnpm format:check`, and `pnpm quality`. Confirm guide routes,
collapsible category state persistence, active highlighting, mobile drawer
keyboard/focus navigation and independent sidebar CSS are covered. Manually
inspect the sidebar and drawer in light/dark/system themes, desktop/mobile
widths and keyboard navigation if browser inspection is available; otherwise
record `Visual gate: NOT VERIFIED — browser inspection unavailable` and list
uninspected states. Update sections 29/30 and changelog with actual results.
