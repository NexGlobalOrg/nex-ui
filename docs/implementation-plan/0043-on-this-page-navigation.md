---
id: IMP-0043
title: "Contextual On this page documentation navigation"
repository: nex-ui
area: "docs"
type: "feature"
status: COMPLETED
created: 2026-12-26
updated: 2026-12-26
completed: 2026-12-26
related_implementations: ["IMP-0038", "IMP-0039", "IMP-0040", "IMP-0042"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0043 — Contextual On this page documentation navigation

## 1. Executive Summary

Add a contextual "On this page" navigation panel to the routed Nex UI
documentation. The panel derives its entries automatically from the rendered
documentation article's h2/h3 headings (component docs, guides, and composition
guide), assigns deterministic unique heading IDs for direct section links/URL
fragments, highlights the currently visible section while scrolling, stays
sticky on desktop, hides at smaller viewports, and respects reduced-motion
preferences through token-based transitions. No manual navigation configuration
or duplicated section names are added. Add pure outline/active-heading helpers,
integration tests, source-level layout/reduced-motion checks, run quality gates,
and update the implementation record and changelog. Use shadcn/ui and Material
UI documentation table-of-contents patterns as references.

## 2. Background and Context

- The routed showcase (`src/showcase/showcase.tsx`) renders a persistent left
  sidebar and a `.showcaseMainColumn` containing the sticky topbar and a
  centered main element (className `showcaseMain`, id `showcase-main`). There is no
  right-side contextual navigation.
- Component documentation (`component-doc-view.tsx`) renders a three-section
  `article.showcaseDoc` (Overview, Playground, API) with h2 primary sections and
  h3 subsections. Guide pages (`guide-pages.tsx`) render an
  `article.showcaseDoc` with h2 sections. The composition guide
  (`composition-guide.tsx`) renders an `article.showcaseDoc` with h2/h3
  sections. Overview/category/not-found pages use `.showcasePage` and do not
  render an article documentation outline.
- Heading elements currently do not have stable IDs (only the component h1 has
  `titleId`), so direct section links/URL fragments cannot target sections.
- `showcase.css` owns shell/sidebar/topbar/responsive styles; `showcase.css`
  currently sets `.showcaseMain` width/min/margin/padding directly. Responsive
  breakpoints hide the sidebar at 64rem and below and narrow the main column at
  48rem and below.
- Existing showcase tests cover routes, sidebar/drawer, component template
  structure, and interactions. They assume one accessible link named
  "Overview" (the sidebar home link); adding an outline link also named
  "Overview" requires scoping that existing query to the sidebar navigation.
- shadcn/ui and Material UI documentation use a sticky right-hand table of
  contents derived from page headings, highlight the active heading on scroll,
  support fragment anchors, and collapse/hide the table of contents on smaller
  screens.

## 3. Problem Statement

Long component documentation and guide pages have no in-page navigation. Readers
must scroll or rely on the global sidebar to find sections such as API,
Properties, Technical contracts, or guide sections. Headings lack stable IDs, so
direct section links and URL fragments do not work. A manually maintained
outline would duplicate section names and drift whenever the template changes.

## 4. Motivation

An automatically derived contextual outline mirrors shadcn/ui and Material UI
documentation, improves orientation on long pages, supports shareable section
links and deep links via URL fragments, and remains accurate with zero
navigation configuration by deriving headings directly from the current article.
A sticky desktop panel keeps the outline visible while reading; hiding it on
smaller screens preserves content width. Scroll-based active highlighting and
deterministic heading IDs improve keyboard/screen-reader and deep-link access.

## 5. Objectives

- Add a pure outline utility module that derives `{ id, level, text }` entries
  from rendered `.showcaseDoc` h2/h3 headings, assigns deterministic unique IDs
  while preserving existing IDs, skips empty headings, and computes the active
  heading from heading measurements.
- Add a reusable `OnThisPage` navigation component rendering a semantic
  semantic navigation landmark labelled "On this page" with a title, list of anchor links using
  `#heading-id`, level-based indentation, active highlighting
  (`aria-current="location"`), focus-visible styles, and reduced-motion-safe
  transitions.
- Integrate outline derivation and active-section tracking into
  `ShowcaseContents`: derive after route/content render, support initial URL
  fragments, `hashchange`, and scroll updates, and scroll matching headings into
  view for direct fragment links.
- Render the panel in a desktop content row beside the main content (sticky, bounded
  height/scrolling) only when headings exist; keep overview/category pages
  single-column without an empty panel column.
- Hide the panel and collapse the content row to one column at smaller
  breakpoints (64rem and below), preserving existing sidebar/drawer behavior and
  narrow main widths.
- Keep panel/heading styles token-only in shared showcase CSS; add scroll
  margin for sticky topbar offset; disable panel link transitions under
  reduced motion.
- Add unit tests for outline derivation, ID uniqueness, active-heading
  measurement, panel rendering/links/levels, scroll highlighting, direct URL
  fragments (initial load and hashchange), guide/composition outline, absence on
  overview pages, responsive CSS hiding, sticky desktop layout, and reduced
  motion; update existing heading/test assumptions where queries collide.
- Run focused tests and quality gates; record visual limitation when browser
  inspection is unavailable.

## 6. Non-Objectives

- Redesigning component documentation content, API template, code blocks, or
  sidebar/drawer.
- Adding manual outline configuration to documentation entries.
- Adding a new dependency or public package component.
- Adding smooth-scroll animation or JS-driven animated scrolling.
- Adding browser/E2E tests or visual screenshots.
- Adding an outline to overview/category index pages (their card headings are
  index content, not article sections).

## 7. Requirements

- Outline entries derive automatically from `.showcaseDoc h2` and
  `.showcaseDoc h3` headings in the current main content; no duplicated section
  labels in configuration.
- Every derived heading gets a stable, URL-safe, unique `id`; existing heading
  IDs are preserved when unique; duplicate texts get numeric suffixes.
- Panel links are real anchors whose `href` is a hash plus the heading ID; clicking updates the URL
  fragment natively and the heading has `scroll-margin-top` so it is not hidden
  under the sticky topbar.
- Direct URLs with fragments (e.g. `/components/actions/button#api`,
  `/docs/getting-started#adopt-the-package`) activate the matching link and
  scroll the heading into view after route render.
- Active section highlighting updates on window scroll and `hashchange`, marks
  exactly one link with `aria-current="location"`, and starts at the matching
  fragment or first heading.
- Desktop panel is sticky/visible beside main content, constrained to viewport
  height with independent overflow; pages without `.showcaseDoc` headings render
  no panel and use the previous single-column width.
- Panel is hidden at 64rem and below; content row collapses to one column; 48rem and below
  keeps the existing narrow width/padding behavior.
- Panel/heading styles use semantic tokens only, follow restrained visual
  identity (no cards/shadows/gradients/uppercase), support light/dark themes,
  and include focus-visible styles.
- Reduced-motion preferences disable link transitions and no JS smooth scrolling
  is introduced.
- Existing tests pass after scoping any duplicate accessible-name queries; new
  tests cover outline utilities, component/panel behavior, fragment handling,
  scroll highlighting, responsive CSS, and reduced motion.

## 8. Acceptance Criteria

- Component, guide, and composition documentation pages display an "On this
  page" navigation panel populated from the rendered h2/h3 headings without any
  manual outline configuration.
- Panel entries link to stable heading IDs; direct URL fragments activate and
  scroll to the target heading; headings are not obscured by the sticky topbar.
- Scrolling updates the highlighted section (`aria-current="location"`) based
  on heading visibility.
- Panel is sticky on desktop, hidden at 64rem and below, and the content layout
  remains valid on overview/category pages and narrow widths.
- Reduced-motion CSS disables panel link transitions; token/theme/style checks
  pass.
- Outline/panel tests pass; existing showcase/template tests pass; `pnpm
quality` passes (or remaining blockers reported exactly).
- Visual review is recorded honestly with the browser-inspection limitation and
  uninspected states.

## 9. Existing Implementation Analysis

- `ShowcaseContents` owns `pathname`, popstate, title, mobile drawer state, and
  navigation callbacks; it renders the main element with `showcaseMain` directly
  inside `.showcaseMainColumn`.
- `.showcaseMain` CSS owns width/margin/padding; `.showcaseShell` is a 2-column
  grid (sidebar + main column). Responsive blocks handle `64rem`, `48rem`, and
  `32rem`.
- Documentation articles use `.showcaseDoc`; component docs have h2 Overview/
  Playground/API and h3 subheadings; guides have h2 section headings; composition
  guide has h2/h3 headings. Example titles and disclosures use h4/h5 and should
  not appear in the primary outline.
- `tests/documentation-typography.test.ts` asserts documentation CSS tokens;
  `src/showcase/showcase.test.tsx` has a link query for `Overview` that will
  collide with the new panel and must be scoped to the sidebar navigation.
- `tests/component-documentation-template.test.tsx` queries headings within the
  article and remains valid; panel links are outside the article.
- jsdom lacks layout geometry and `scrollIntoView` by default; unit tests must
  model `getBoundingClientRect` and guard browser-only APIs in source.

## 10. Impact Analysis

Affected:

- `src/showcase/documentation/outline.ts` (new): pure heading outline,
  slugging/unique IDs, active heading selection helpers.
- `src/showcase/documentation/on-this-page.tsx` (new): reusable panel component.
- `src/showcase/showcase.tsx`: render content row with main + panel; derive
  outline on route change, track scroll/hash active heading, handle fragments.
- `src/showcase/showcase.css`: content row/grid widths, sticky panel styles,
  link/active/focus/level styles, responsive hiding/collapse, reduced-motion
  transition overrides, scroll margin handling if placed here.
- `src/showcase/documentation/documentation.css`: add `scroll-margin-top` for
  `.showcaseDoc h2/h3` if preferred in shared docs CSS.
- `tests/documentation-outline.test.ts` (new): pure helper/unit tests and CSS
  source checks.
- `tests/on-this-page.test.tsx` (new): integration behavior tests.
- `src/showcase/showcase.test.tsx`: scope existing `Overview` link query to
  sidebar; optionally assert panel presence on component routes if not covered
  separately.
- Record/changelog.

No package public API/runtime changes; no new dependencies; no guide/template
content changes except heading IDs assigned at runtime.

## 11. Architecture and Design

- Pure `outline.ts`:
  - `DocumentationHeading { id, level: 2 | 3, text }`.
  - `slugifyDocumentationHeading(text)` lowercases, strips diacritics, replaces
    non-alphanumeric runs with `-`, trims hyphens, falls back to `section`.
  - `collectDocumentationOutline(root)` queries `.showcaseDoc h2, .showcaseDoc
h3`, trims/collapses text, skips empty, preserves unique existing IDs,
    generates deterministic unique IDs with `-2`, `-3` suffix collision handling,
    writes IDs onto heading elements, returns ordered entries with level/text.
  - `findActiveDocumentationHeading(measurements, offset)` returns the last
    heading whose top at or above the offset, otherwise the first; no React/DOM coupling.
- `OnThisPage` component:
  - Returns null for zero headings.
  - Semantic navigation landmark labelled "On this page" (`showcaseOnThisPage`) with title
    paragraph and an unordered list of anchor links using hash hrefs; `data-level` attribute
    for indentation; active link gets `aria-current="location"` and active
    class; real anchors support browser fragment navigation/open-in-new-tab.
- Integration in `ShowcaseContents`:
  - `mainRef` attached to the main content element.
  - Effect keyed on `pathname` collects outline from `mainRef` (or document)
    and sets outline state; clears active id.
  - Effect keyed on outline/pathname builds a heading map; sets active from
    `window.location.hash` when matching a heading (decodeURIComponent; trim
    leading `#`) and calls guarded `scrollIntoView({ block: "start" })`; else
    sets first heading (or measures when `window.scrollY > 0`); attaches
    passive `scroll` and `resize` listeners that measure
    `getBoundingClientRect().top` into `findActiveDocumentationHeading` with a
    topbar-safe offset; attaches `hashchange` to activate/scroll the target;
    cleans listeners on route change/unmount.
  - Content row wrapper with class `showcaseContentRow` plus `showcaseContentRowWithOutline` when headings exist, containing the main element and
    "showcaseContentRow showcaseContentRowWithOutline" :
    the `OnThisPage` panel with `activeHeadingId` and `outline` props.
- CSS:
  - `.showcaseContentRow` single-column centered width `min(100% - 3rem,
76rem)`, padding-block `space-6`; `.showcaseContentRowWithOutline` two
    columns `minmax(0, 1fr) 13rem`, gap `space-8`, width `min(100% - 3rem,
88rem)`, align-items start. `.showcaseMain` becomes full-width block with no
    own margin/padding.
  - `.showcaseOnThisPage` sticky below topbar (`top` using spacing tokens),
    max-height viewport-relative, overflow-y auto, token padding/gap, title
    metadata typography, link list styles, h3 indentation, hover/focus/active
    tokens, no borders/cards/shadows.
  - 64rem responsive media query: outline variant collapses to single column at
    76rem width; `.showcaseOnThisPage { display: none; }`.
  - 48rem responsive media query: row widths/padding use existing narrow sizes.
  - `@media (prefers-reduced-motion: reduce)`: panel link transitions instant.
  - `.showcaseDoc h2, .showcaseDoc h3 { scroll-margin-top: ... }` in
    documentation.css for sticky topbar offset.
- Reference patterns: shadcn/ui's right-hand sticky table of contents with
  active heading state and fragment links; Material UI's nested heading outline
  and scroll-aware highlighting; both hide/collapse on small screens.

## 12. Alternatives Considered

- **Manual outline configuration per documentation entry**: rejected because it
  duplicates section names and drifts when the template changes; DOM-derived
  outline guarantees automatic entries.
- **IntersectionObserver-only tracking**: opted for scroll/rect measurement
  with hashchange because it is deterministic in jsdom tests and handles direct
  fragment/hash navigation; IntersectionObserver would require mocking and can
  miss headings above the viewport. (An observer could be added later as an
  optimization.)
- **Smooth scrolling via JS/CSS `scroll-behavior: smooth`**: rejected to respect
  reduced motion and avoid extra motion; native anchor jumps are immediate and
  accessible.
- **Putting outline links inside the global sidebar**: rejected; sidebar is
  global navigation; requirement asks for contextual page panel visible on
  desktop beside reading content.
- **Rendering the panel on overview/category pages**: rejected because card
  headings are index content; article-only `.showcaseDoc` scope yields useful
  outline only on documentation articles.
- **Adding a disclosure/compact outline on mobile**: hiding at 64rem and below is
  explicitly allowed and keeps narrow layouts clean; no new public component or
  native details control needed.

## 13. Technical Decisions

- Derive outline from `.showcaseDoc h2, .showcaseDoc h3` in the rendered main
  content; exclude h4/h5 (example titles, disclosure headings).
- Deterministic slug IDs from heading text with collision suffixing; preserve
  existing unique IDs.
- Active heading tracking with scroll/resize rect measurement plus hashchange
  and initial fragment handling; initial active is matching hash or first
  heading (or measured if already scrolled).
- Panel markup uses semantic `nav`, `ul`, and real anchors; active state uses
  `aria-current="location"` and token-based active styling.
- Desktop two-column content row with sticky bounded panel; hide at 64rem and below;
  collapse row width at 48rem and below.
- No new dependencies; pure helper module + one showcase component.
- Existing tests for `Overview` link scoped to sidebar navigation.

## 14. Implementation Strategy

1. Create and validate this record and linked changelog entry.
2. Add `outline.ts` pure helpers and unit tests (slug/ID/outline/active).
3. Add `OnThisPage` component and integrate outline derivation, scroll/hash
   fragment tracking into `ShowcaseContents` with content row markup.
4. Update `showcase.css` and `documentation.css` for layout, sticky panel,
   responsive hiding/collapse, scroll margin, focus/active tokens, reduced
   motion.
5. Add integration tests for panel rendering, scroll highlighting, direct
   fragments/hashchange, guide/composition pages, overview absence, and source
   CSS checks; update existing heading/link test assumptions.
6. Run focused tests, `pnpm lint`, `pnpm typecheck`, `pnpm lint:styles`,
   `pnpm check:theme`, `pnpm format:check`, `pnpm test`, and `pnpm quality`.
7. Attempt browser review of desktop sticky panel, active highlighting,
   fragment links, mobile hiding, reduced motion, and light/dark themes;
   otherwise record `Visual gate: NOT VERIFIED — browser inspection unavailable`
   and list uninspected states.
8. Update record results/status and changelog; rerun
   `pnpm implementation:validate`.

## 15. Atomic Commit Plan

One Nex UI documentation-outline commit covering outline helpers, panel
component, showcase integration, CSS, tests, record, and changelog. Runtime Git
mutation is prohibited; leave changes unstaged and report the boundary (the
workspace also contains prior uncommitted IMP-0038–0042 work).

## 16. Detailed Implementation

Added `src/showcase/documentation/outline.ts` with pure
`slugifyDocumentationHeading`, `collectDocumentationOutline`, and
`findActiveDocumentationHeading` helpers. The collector queries
`.showcaseDoc h2, .showcaseDoc h3`, preserves unique existing IDs, assigns
deterministic unique URL-safe IDs with collision suffixes, writes IDs back to
headings, skips empty headings, and returns ordered h2/h3 entries. Added
`src/showcase/documentation/on-this-page.tsx` rendering a semantic
a semantic navigation landmark labelled "On this page" with a metadata title, level-indented anchor
links, `aria-current="location"` active highlighting, and token-based focus/
active styles.

Integrated outline state in `ShowcaseContents`: a route-keyed effect derives
the outline from the current main content after render; a second effect
tracks active headings using `getBoundingClientRect` measurements on passive
scroll/resize listeners, handles initial URL fragments and `hashchange`, calls
guarded `scrollIntoView({ block: "start" })` for matching fragments, defaults
to the first heading when no fragment/scroll is active, and cleans listeners on
route changes/unmount. Wrapped the main content and `OnThisPage` panel in
`.showcaseContentRow` (single column) / `.showcaseContentRowWithOutline` (two
columns at desktop widths) only when headings exist.

Updated `showcase.css` with sticky desktop panel positioning below the topbar,
bounded viewport height and independent scrolling, token-based title/list/link
styles, level-3 indentation, active/hover/focus states, 64rem and below panel hiding
and one-column collapse, 48rem and below narrow row widths, and reduced-motion
transition override. Added topbar-safe `scroll-margin-top` for
`.showcaseDoc h2/h3` in `documentation.css`. Updated the existing showcase
`Overview` link assertion to scope to the documentation sidebar navigation.

Added `tests/documentation-outline.test.ts` (slug/ID/outline/active helper
tests plus source CSS/selector constraints) and `tests/on-this-page.test.tsx`
(component/guide/composition outline entries, overview absence, direct
fragment activation/scroll, hashchange and scroll active highlighting).

## 17. Affected Files and Modules

- `src/showcase/documentation/outline.ts` (new)
- `src/showcase/documentation/on-this-page.tsx` (new)
- `src/showcase/showcase.tsx`
- `src/showcase/showcase.css`
- `src/showcase/documentation/documentation.css`
- `tests/documentation-outline.test.ts` (new)
- `tests/on-this-page.test.tsx` (new)
- `src/showcase/showcase.test.tsx` (scope existing link query if needed)
- `docs/implementation-plan/0043-on-this-page-navigation.md`, `CHANGELOG.md`

## 18. Public API and Contract Changes

None to the published package; outline and panel are showcase-only internal
modules. Runtime heading IDs/URL fragments are documentation navigation
enhancements.

## 19. Dependencies

None added or removed.

## 20. Data and State Changes

Local showcase state: derived outline entries, active heading id, scroll/hash
listeners with cleanup. Headings receive DOM `id` attributes derived from text
at runtime; no persistence.

## 21. Security Considerations

Only internal same-origin fragment links and text-derived heading IDs. Hash
parsing uses `decodeURIComponent` guarded by try/catch or safe helper to avoid
malformed percent-encoding errors. No HTML injection, network, or storage.

## 22. Performance Considerations

Outline collection runs once per route change over at most a few dozen headings;
scroll handler measures a small heading list and updates state only when active
id changes. Passive scroll listener; no rAF loop or observers. Panel sticky/
overflow CSS only.

## 23. Accessibility Considerations

- Panel is a labelled navigation landmark; links are real anchors with visible
  focus ring and `aria-current="location"` for the current section.
- Heading hierarchy remains unchanged; runtime IDs improve fragment navigation
  and screen-reader landings.
- Panel hidden on small screens; no keyboard trap; tab order follows content →
  outline; scroll margin avoids sticky topbar covering targets.
- Reduced-motion CSS removes link transition duration; no animated scrolling.

## 24. Internationalization Considerations

Documentation heading text and panel title remain English showcase content; no
package locale resources change. Slug generation handles Unicode by stripping
diacritics and falling back to `section` without breaking links.

## 25. Theme and UI/UX Considerations

- Panel uses semantic surface/text/accent/focus tokens, compact metadata title
  (`xs` medium muted), `xs` links with normal line-height, h3 indentation,
  accent active state, hover surface-muted; no cards/borders/shadows/gradients.
- Sticky desktop placement keeps outline visible while reading; bounded height
  scrolls independently if long; content row aligns start.
- Light/dark/system themes inherit tokens; responsive collapse at 64rem and below and
  narrow widths preserve readability.
- Reference style: shadcn/ui and Material UI sticky table of contents.

## 26. Error Handling

- Empty/no article headings → no outline rendered and single-column layout.
- Duplicate heading text → unique suffixed IDs.
- Malformed/unknown URL hash → no crash; active falls back to first heading.
- Missing browser layout APIs (jsdom/SSR) → guarded `scrollIntoView`, rect
  measurements default safely; listeners cleaned up on route change/unmount.

## 27. Edge Cases

- Route changes from an outlined page to overview/no-outline page: outline
  clears, content row collapses, listeners cleaned.
- Duplicate heading names across/within pages: IDs unique per page.
- Initial hash matches heading → active link set and heading scrolled into view;
  hash not matching heading → first heading active.
- `hashchange` from panel link or manual URL edit updates active and scrolls.
- Scroll position near top: first heading; scrolled past headings: last heading
  above offset; resize recalculates.
- Guide pages with h2 headings and composition guide with h2/h3 headings derive
  correct entries; component docs exclude h4 example/disclosure headings.
- Sticky topbar offset uses `scroll-margin-top` so fragment targets are visible.
- Mobile hides panel and collapses grid; no blank right column.

## 28. Unit Testing Strategy

- `tests/documentation-outline.test.ts`: slugify normalization/fallback;
  collect from `.showcaseDoc` h2/h3 assigns unique IDs (duplicates, preserved
  existing IDs, skips empty, ignores non-article headings); active selection
  measurements; source CSS checks for sticky desktop, hidden at 64rem and below,
  scroll-margin, and reduced-motion transition overrides; no manual outline
  config references.
- `tests/on-this-page.test.tsx`: render component route, await panel, assert
  nav landmark/title/links/hrefs/levels/heading IDs; assert no panel on
  overview; guide/composition panels; initial fragment active + scrollIntoView;
  hashchange active; scroll event updates active based on mocked heading rects;
  existing template interactions unaffected.
- Update `src/showcase/showcase.test.tsx` `Overview` link query to scope to the
  desktop documentation navigation and ensure all route tests still pass.

## 29. Actual Unit Test Results

Focused tests passed:

- `pnpm exec vitest run tests/documentation-outline.test.ts tests/on-this-page.test.tsx`
  → 2 files, 11 tests passed.
- Full `pnpm test` → 61 files, 321 tests passed, including existing
  showcase/routing/sidebar/template/code-block/example interaction tests.

## 30. Quality Gate Results

`pnpm quality` passed end to end: source-comment policy, implementation
governance, docs/design/component-documentation checks, ESLint, TypeScript,
Stylelint, theme token validation, dependency architecture, all unit tests with
coverage, Prettier, build, package verification (57 files, 101003 compressed
bytes), and isolated consumer verification. Coverage summary: 93.33%
statements, 86.34% branches, 92.02% functions, 93.41% lines.

Visual gate: NOT VERIFIED — browser inspection unavailable. The sticky desktop
panel geometry, real scroll-spy offsets, fragment landing offsets under the
sticky topbar, active highlighting during browser scrolling, mobile hidden
layout, focus/hover appearances, and light/dark/system rendering were not
inspected in a browser. No browser automation or screenshot tests were added.

## 31. Migration and Compatibility

Existing routes, sidebar, drawer, component template, guides, code blocks, and
content remain compatible. Headings gain runtime IDs; URL fragments become
meaningful deep links. No package or data migration.

## 32. Rollback Strategy

Revert outline helpers, panel component, showcase integration, CSS, tests,
record, and changelog; heading IDs stop being assigned; layout returns to
single-column `.showcaseMain`. No data migration.

## 33. Risks and Mitigations

- Risk of accessible-name collisions with existing sidebar links (`Overview`):
  scope affected tests to navigation; panel landmark has unique label.
- Risk of jsdom layout absence causing flaky active state: initialize active to
  hash or first heading, mock rects in tests, pure active helper tests.
- Risk of fragment scroll hidden under sticky topbar: add `scroll-margin-top`
  token value and verify source; record browser verification limitation.
- Risk of CSS layout regressions for pages without outline: conditional row
  class preserves 76rem single-column width; responsive rules update carefully
  and run all tests/stylelint.
- Risk of reduced-motion violations: no smooth scroll JS; instant transitions
  under `prefers-reduced-motion`.
- Risk of duplicate IDs/slugs: collision suffixing and unit tests.
- Risk of stale heading ids after route changes: outline effect keyed on
  pathname, listener cleanup.

## 34. Known Limitations

No browser visual inspection in this headless session. Actual sticky behavior,
scroll offsets, active highlighting during real scroll, mobile hidden layout,
focus visibility, and light/dark appearance require manual browser verification.
No smooth scrolling animation is implemented. jsdom tests cannot prove layout
geometry. No browser automation/screenshots added.

## 35. Implementation Deviations

Active section tracking uses explicit scroll/resize viewport measurements plus
initial fragment/`hashchange` handling rather than IntersectionObserver, matching
the planned deterministic jsdom-friendly approach. Initial active state defaults
to the first heading unless a matching fragment or nonzero scroll position is
present; overview/category pages render no outline because they do not contain
`.showcaseDoc` article headings. The panel is hidden at 64rem and below rather than
offering a mobile disclosure, which the requirements permit.

## 36. Implementation Progress

- 2026-12-26: Read applicable `AGENTS.md` files/skills, audited layout/headings,
  evaluated outline/active tracking approach, created and validated record.
- 2026-12-26: Added outline helpers, `OnThisPage` panel, showcase route/scroll/
  fragment integration, CSS layout/panel/reduced-motion rules, and tests.
- 2026-12-26: Focused and full unit tests plus `pnpm quality` passed; record and
  changelog finalized.

## 37. Related Resources

- [IMP-0042 standardized component documentation template](./0042-standardized-component-documentation-template.md)
- [IMP-0039 persistent documentation sidebar](./0039-persistent-documentation-sidebar.md)
- [Documentation typography record](./0040-documentation-visual-hierarchy.md)
- [Accessibility and visual quality skill](../../.github/skills/accessibility-visual-quality/SKILL.md)
- [Design tokens](../../docs/design/DESIGN_TOKENS.md)

## 38. Final Outcome

Completed. Documentation articles (component docs, guides, and composition
guide) now derive a contextual sticky "On this page" panel from their rendered
h2/h3 headings with no manual navigation configuration. Headings receive stable
unique IDs, panel links are fragment anchors with level indentation and
`aria-current="location"` highlighting, direct fragments/hashchange activate and
scroll to targets, scroll/resize updates the visible section, pages without
article headings render no panel, the panel hides and the content row collapses
at 64rem and below, and reduced-motion disables link transitions. Focused and full
unit tests and the complete `pnpm quality` sequence passed; browser visual
verification remains explicitly unverified in this headless session.

## 39. Validation Plan

Focused tests during implementation:

- `pnpm exec vitest run tests/documentation-outline.test.ts tests/on-this-page.test.tsx src/showcase/showcase.test.tsx tests/component-documentation-template.test.tsx tests/documentation-typography.test.ts`

Static and quality gates:

- `pnpm lint:styles`
- `pnpm check:theme`
- `pnpm typecheck`
- `pnpm lint`
- `pnpm format:check`
- `pnpm test`
- `pnpm quality`

Acceptance evidence:

- Pure tests prove automatic outline derivation, unique stable IDs, and active
  heading selection.
- Integration tests prove panel links/levels, direct fragment activation/scroll,
  hashchange/scroll active updates, guide/composition outline, and overview
  absence.
- Source CSS tests confirm sticky desktop panel, hidden small-screen behavior,
  token-only styling, scroll margin, and reduced-motion transition override.
- Existing showcase/template tests remain green; `pnpm quality` passes end to
  end (or blockers reported exactly).
- Manual/visual review of desktop sticky panel, active highlight while
  scrolling, fragment landing offsets, narrow-screen hidden layout, focus/hover
  states, and light/dark/system themes; otherwise record
  `Visual gate: NOT VERIFIED — browser inspection unavailable` and list
  uninspected states.
- Update sections 29/30/35/36/38 and the `CHANGELOG.md` entry with actual
  results.
