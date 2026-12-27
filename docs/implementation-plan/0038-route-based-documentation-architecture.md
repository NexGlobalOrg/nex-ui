---
id: IMP-0038
title: "Route-based component documentation architecture"
repository: nex-ui
area: "docs"
type: "refactor"
status: COMPLETED
created: 2026-12-26
updated: 2026-12-26
completed: 2026-12-26
related_implementations: ["IMP-0023", "IMP-0035", "IMP-0037"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0038 — Route-based component documentation architecture

## 1. Executive Summary

Replace the single long Nex UI showcase page with route-based documentation:
a categorized navigation shell, an overview route, category index routes and an
independent directly accessible documentation page for every public component.
Only the selected route's documentation and live examples render. Preserve all
existing documentation entries, interactive playgrounds, stories/examples and
copyable source. Use a lightweight History API router inside the existing Vite

- React showcase without adding a routing dependency; take shadcn/ui and
  Material UI documentation architecture as structural references (persistent
  category navigation, breadcrumbs, per-component pages, deep-linkable URLs).
  Update unit tests, Storybook/README guidance where needed, the implementation
  record and CHANGELOG.

## 2. Background and Context

`src/showcase/showcase.tsx` currently renders `showcaseCategories` as one long
page containing every `ComponentDocView` (all 48 public components' docs,
playgrounds and examples) plus the composition guide. `storybook/main.tsx`
mounts `Showcase` into the existing Vite gallery (`pnpm storybook`,
`vite.storybook.config.ts`). The project intentionally uses a custom Vite
showcase rather than Storybook runtime; no React Router dependency exists.
Each component has a `ComponentDocumentation` entry and slug in the registry,
with `ComponentDocView` owning purpose, usage, playground, examples, generated
TypeScript properties and guidance. Existing tests render the single page and
query all entries simultaneously.

## 3. Problem Statement

Rendering all component documentation, interactive examples and playgrounds on
one page makes the gallery slow, noisy and unshareable: users cannot open a
component directly, browser history/refresh/deep links do not select a
component, and every route mounts all examples. The showcase lacks structural
category navigation and a dedicated page hierarchy.

## 4. Motivation

Route-based documentation mirrors shadcn/ui and Material UI documentation:
components are discovered through grouped navigation, each component has a
stable URL and page, and only the active component's examples run. This keeps
the existing docs and examples while improving navigation, deep linking,
performance and page semantics.

## 5. Objectives

- Add pure showcase routing helpers and a History API hook inside the existing
  Vite/React showcase without a new dependency.
- Provide routes for the overview, each category, each component page, the
  composition guide category page, and a not-found state.
- Render a persistent categorized navigation shell and breadcrumbs; only the
  selected component's `ComponentDocView` (with playground/examples) renders on
  a component route; category/home routes render links/summary cards only.
- Support direct URLs, browser back/forward (`popstate`), refresh/deep links,
  link interception preserving modifier clicks, and document title updates.
- Preserve all existing component documentation entries, interactive examples,
  playgrounds, copyable source, theme switcher and composition guide.
- Add unit tests for route parsing/resolution, home/category/component/not-found
  rendering, navigation, deep links/refresh, title updates and selected-only
  example rendering; update existing interaction tests to route per component.
- Keep the existing Vite showcase stack; no router library or framework swap.

## 6. Non-Objectives

- Adding React Router or another routing dependency.
- Removing or rewriting component documentation content or stories.
- Changing public component APIs, styles, tokens or NexSignVault.
- Building a static production docs site/hosting configuration.
- Adding E2E/browser automation.

## 7. Requirements

- Showcase routes: `/` overview; `/components` alias overview;
  `/components/:category` category page; `/components/:category/:slug`
  component page; `/components/composition-patterns` shows composition guide;
  unknown paths render not-found with a home link.
- Route parser tolerates trailing slashes/query/hash and supports
  `/components/:slug` alias resolving a unique component slug to its canonical
  category/slug route.
- Links use real anchor elements with href URLs; plain clicks use
  `history.pushState` without full reload, modifier/middle clicks keep browser
  defaults; popstate updates the selected route; document.title updates per
  route.
- Navigation sidebar groups components under the existing `showcaseCategories`,
  marks current route with `aria-current="page"`, includes overview and
  composition guide links, and works at narrow widths (stacked layout).
- Component route renders exactly one `ComponentDocView` for the resolved doc;
  home/category routes do not render `ComponentDocView` articles or their
  examples/playgrounds. Composition guide renders only on its category route.
- Preserve `ComponentDocView` content/playground/examples/code copy behavior;
  heading semantics use a page-level title while keeping section headings.
- Component documentation coverage (`pnpm docs:components`) and governance
  checks remain valid; existing theme switcher remains available on all routes.
- Accessibility: semantic navigation and main landmarks, heading hierarchy,
  breadcrumbs, `aria-current`, keyboard-reachable links and focus-visible styles.
- Tests cover pure routing and route rendering/navigation behavior with jsdom
  history reset.

## 8. Acceptance Criteria

- Visiting or refreshing any component route renders only that component's
  documentation and examples; no full-gallery render occurs.
- Category routes list only category members and guide; home lists category
  overview links; unknown route shows recoverable not-found page.
- Sidebar/navigation links, breadcrumbs, back/forward and titles behave
  correctly; existing documentation content/examples remain accessible at
  stable URLs.
- Existing showcase interaction tests pass against component routes; new
  routing tests pass; typecheck/lint/styles/theme/docs/format/quality gates
  pass (or blockers reported honestly).
- No new dependencies; existing Vite showcase configuration remains the
  documentation stack.

## 9. Existing Implementation Analysis

- `src/showcase/showcase.tsx` renders `ShowcaseContents` with header, theme
  switcher and `showcaseCategories.map` containing every `ComponentDocView` and
  `CompositionGuide` on one page.
- `src/showcase/documentation/registry.ts` provides ordered
  `componentDocumentations` filtered by `showcaseCategories`.
- `src/showcase/documentation/component-doc-view.tsx` renders one doc entry with
  `article id={doc.slug}` and h3 title, playground, examples, code blocks and
  generated property tables.
- `src/showcase/showcase.css` styles the single centered page, header, docs,
  code blocks, playgrounds and props tables.
- `storybook/main.tsx` mounts `Showcase` in the Vite root `storybook/`;
  `vite.storybook.config.ts` configures Vite root/alias with no router.
- `src/showcase/showcase.test.tsx` assumes all docs render at once and queries
  multiple component sections in a single render; no routing tests exist.
- `scripts/documentation/validate-component-documentation.mjs` validates docs registry entries
  and generated component reference; it does not require single-page rendering.
- `showcaseCategories` includes a `composition-patterns` category with guide
  content and no component docs.

## 10. Impact Analysis

Affected: new `src/showcase/routing.ts`, `src/showcase/routing.test.ts`, updated
`src/showcase/showcase.tsx`, `src/showcase/showcase.css`, updated
`src/showcase/showcase.test.tsx`, possibly `storybook/index.html`/README
documentation wording, record/changelog. No component source, package exports,
tokens, or documentation content modules change.

## 11. Architecture and Design

- Pure routing module owns `ShowcaseRoute` union, `parseShowcasePath`,
  `getShowcaseCategoryPath`, `getShowcaseComponentPath`, and route resolution
  against docs/categories; independent from React/window for unit tests.
- `Showcase` uses `useState` + `useEffect` to listen for `popstate`, a `navigate`
  helper using `history.pushState`, click interception for internal anchors,
  and an effect updating `document.title`.
- Shell layout: sidebar grouped category/component links + top header with logo
  and theme switcher; the main landmark renders route content: overview/category/guide/
  component/not-found. Component route renders one `ComponentDocView`; category
  routes render link cards/list only; overview renders category cards only.
- Breadcrumbs derived from route/category/doc; `aria-current="page"` marks
  active nav links; responsive CSS stacks sidebar above main at narrow widths.
- Existing `ComponentDocView` is kept intact except page title semantics/CSS if
  needed; all docs/examples/playgrounds remain unchanged.

## 12. Alternatives Considered

- Adding React Router was rejected: no existing router dependency, the showcase
  needs three simple route types, and the task says not to replace the current
  framework unnecessarily.
- Hash-only navigation (`#/components/...`) was rejected as canonical paths
  because direct path URLs are expected by shadcn/MUI references; Vite SPA
  fallback serves refreshes for path routes. Route parser can ignore hash/query.
- Keeping one page with anchor scrolling was rejected: it cannot satisfy
  selected-only rendering/direct component pages.
- Splitting into many HTML files was rejected: requires build/routing changes
  and duplicates shell/theme state.

## 13. Technical Decisions

- No new dependencies; native History API + popstate in existing Vite app.
- Canonical component path `/components/{category}/{slug}` with
  `/components/{slug}` alias resolved from unique docs; category path
  `/components/{category}`; home `/` (alias `/components`).
- Title format: `"Component name — Nex UI"`, `"Category — Nex UI"`,
  `"Nex UI — Component system"`, `"Not found — Nex UI"`.
- Sidebar shows every component link (no component docs/examples mounted) so
  direct discovery/navigation works; category/overview pages show summaries and
  links only.
- `ComponentDocView` heading becomes the page title level (h1) or page wrapper
  provides page title; avoid duplicate h1.

## 14. Implementation Strategy

1. Create/validate this record and planned changelog entry.
2. Add pure routing module + unit tests for parse/path/resolution/alias/not-found.
3. Refactor `Showcase` into routed shell (sidebar, breadcrumbs, theme switcher,
   route content) and update CSS for responsive layout.
4. Update existing showcase tests to render per route and add route/navigation/
   deep-link/selected-only tests; test titles and popstate/links.
5. Run focused tests, `pnpm lint`, `pnpm typecheck`, `pnpm lint:styles`,
   `pnpm check:theme`, `pnpm docs:check`, `pnpm format:check` and `pnpm quality`;
   verify Vite showcase build/config unchanged and docs component coverage.
6. Update record sections and changelog with actual results/limitations.

## 15. Atomic Commit Plan

One Nex UI refactor commit covering routing module, routed showcase UI/CSS,
tests, docs wording if needed, record and changelog. Runtime Git mutation is
prohibited; leave changes unstaged and report the boundary.

## 16. Detailed Implementation

Added `src/showcase/routing.ts` with pure route parsing and resolution for the
overview (`/`, `/components`), category pages
(`/components/:category`), component pages (`/components/:category/:slug`),
unique component-slug aliases (`/components/:slug`), the composition-patterns
guide category and not-found routes; query/hash/trailing-slash variants resolve
consistently and malformed encodings fail safely. Refactored
`src/showcase/showcase.tsx` into a route-aware shell with a persistent grouped
sidebar navigation (all categories and component links without mounting docs),
breadcrumbs, theme switcher, History API `pushState` link navigation with
modified-click/browser-default preservation, `popstate` back/forward handling,
document title updates and selected-route rendering. Overview and category
routes render category/component link summaries only; component routes render
exactly one `ComponentDocView` (playgrounds/examples/code blocks/properties)
and the composition-patterns category renders `CompositionGuide`. Updated
`ComponentDocView` title semantics to a page-level `h1`. Extended
`src/showcase/showcase.css` with token-based shell/sidebar/topbar/category-card/
component-list styles and responsive stacked layout while preserving existing
documentation/example styling. Added routing tests and refactored showcase
interaction tests per component route; added an all-component-route render test
to preserve documentation/example coverage. Updated README with route usage and
kept the existing custom Vite showcase without adding a router dependency.

## 17. Affected Files and Modules

- `src/showcase/routing.ts`, `src/showcase/routing.test.ts`
- `src/showcase/showcase.tsx`, `src/showcase/showcase.css`
- `src/showcase/showcase.test.tsx`
- `storybook/index.html`/README only if wording references single-page anchors
- record and `CHANGELOG.md`

## 18. Public API and Contract Changes

None to the published package. Showcase internal routes are documentation URLs.

## 19. Dependencies

None; existing Vite + React showcase is retained.

## 20. Data and State Changes

Showcase local route state mirrors `window.location.pathname`; no persistence
or backend state changes.

## 21. Security Considerations

Internal navigation only; path parsing is pure and rejects unknown routes with a
not-found page; no new HTML injection or external navigation.

## 22. Performance Considerations

Only one component's documentation/examples mount per route instead of all 48,
reducing initial render/interaction cost; sidebar renders lightweight links.

## 23. Accessibility Considerations

Semantic navigation landmark, main landmark, page-level heading hierarchy,
breadcrumbs with aria-current, focus-visible link styles, keyboard-reachable
sidebar and content; links remain real anchors supporting open-in-new-tab.

## 24. Internationalization Considerations

Showcase documentation remains English; no package user-facing copy or locale
resources change.

## 25. Theme and UI/UX Considerations

Retains ThemeProvider/ThemeSwitcher and semantic tokens; new shell CSS uses
existing spacing/typography/radius/color tokens, restrained borders, no
decorative effects; responsive sidebar stacks at narrow widths. Existing
component examples/playgrounds render unchanged on their component routes.

## 26. Error Handling

Unknown/malformed paths render an accessible not-found page with a home link;
popstate/history changes always re-resolve route; malformed URI segments are
safely rejected.

## 27. Edge Cases

- Trailing slash, query string, and hash fragments resolve the same route.
- `/components/:slug` alias resolves when slug is unique; unknown category or
  mismatched category/slug shows not-found.
- Composition-patterns category has no component docs; its route renders the
  composition guide.
- Browser back/forward updates content and active navigation.
- Modifier/right-click/middle-click anchor clicks retain browser navigation.
- Direct refresh/deep link at any route renders that route in Vite SPA mode.
- Unknown route preserves sidebar navigation and offers home recovery.

## 28. Unit Testing Strategy

Add `routing.test.ts` covering home/category/component/alias/composition/not
found/trailing slash/query/hash/malformed paths and canonical URL helpers. Update
`showcase.test.tsx` to render at concrete routes, verify only selected doc
renders, home/category/guide content, sidebar links/aria-current, browser
navigation/popstate, deep-link refresh, titles, not-found recovery, and retain
all existing playground/example interaction tests per component route.

## 29. Actual Unit Test Results

Focused tests passed:
`pnpm exec vitest run src/showcase/routing.test.ts src/showcase/showcase.test.tsx`
→ 2 files, 26 tests passed (including every component route rendering
independently, sidebar/route resolution, alias/not-found handling, navigation,
popstate, titles, overview/category selected-only behavior and all existing
playground/example interactions adapted per component route).

## 30. Quality Gate Results

`pnpm quality` passed end to end: source-comment policy, implementation
governance, docs/design/component-documentation checks, ESLint, TypeScript,
Stylelint, theme tokens, dependency architecture, coverage thresholds
(92.77% statements, 92.89% lines, 91.62% functions, 86.01% branches), Prettier,
build, package verification (57 files, 100,753 compressed bytes) and isolated
consumer verification.

Visual gate: NOT VERIFIED — browser inspection unavailable. The routed shell,
sidebar responsiveness, focus behavior, Vite direct-URL refresh/deep links and
light/dark layout were not inspected in a browser; no screenshot/browser
tooling was added.

## 31. Migration and Compatibility

Documentation content/examples remain at new stable routes; old single-page URL
no longer shows all docs. No package API changes. Vite dev server SPA fallback
supports direct route refresh. No new dependency/framework replacement.

## 32. Rollback Strategy

Revert showcase routing/shell/CSS/tests/docs/record/changelog to restore the
single-page showcase; no package/data migration.

## 33. Risks and Mitigations

- Risk of losing example/test coverage: update interaction tests to render each
  component route and keep all existing assertions.
- Risk of sidebar/route mismatch or slug alias ambiguity: pure route resolver
  plus tests for all docs/categories.
- Risk of accessibility regressions: semantic landmarks/headings/aria-current
  and keyboard/focus checks.
- Risk of CSS/theme violations: token-only CSS and Stylelint/theme checks.
- Risk of browser-only routing behavior not covered by jsdom: test pushState/
  popstate/link clicks directly and record manual browser verification limit.

## 34. Known Limitations

No browser visual inspection in this headless session; rendered sidebar/layout
responsiveness, focus behavior and actual Vite refresh/deep-link serving require
manual browser verification. Vite dev SPA fallback is assumed for direct path
refresh; static hosting configuration is out of scope. No E2E/browser tests are
added.

## 35. Implementation Deviations

No new routing dependency or framework replacement was introduced; the
existing Vite + React showcase is retained and uses native History API routing.
`ComponentDocView` now renders a level-one page title instead of a level-three
entry title to support one component per page. The single-page all-components
rendering was replaced intentionally; every component has a canonical route and
unique-slug alias. Manual browser verification remains outstanding.

## 36. Implementation Progress

- 2026-12-26: Audit completed; record created.
- 2026-12-26: Added pure routing module, routed showcase shell/navigation/
  breadcrumbs/CSS, updated ComponentDocView heading and README guidance.
- 2026-12-26: Added routing tests and refactored showcase tests per route;
  focused tests and `pnpm quality` passed; record and changelog finalized.

## 37. Related Resources

- [Showcase component documentation registry](../../showcase/src/documentation/registry.ts)
- [Component documentation coverage script](../../scripts/documentation/validate-component-documentation.mjs)
- [Component development skill](../../.github/skills/component-development/SKILL.md)
- [Visual quality skill](../../.github/skills/accessibility-visual-quality/SKILL.md)

## 38. Final Outcome

Completed. The Nex UI showcase is route-based: an overview, categorized
navigation, category index pages, independently addressable component pages,
composition guide route and recoverable not-found page. Only the selected
component's documentation, playground and examples mount per route; browser
navigation/popstate, direct deep links, titles and active navigation state are
supported without adding dependencies. All existing documentation and
interactive examples remain available on canonical routes, all Nex UI quality
gates passed, and browser visual verification remains explicitly unverified in
this headless session.

## 39. Validation Plan

Run focused tests:
`pnpm exec vitest run src/showcase/routing.test.ts src/showcase/showcase.test.tsx`.
Run `pnpm lint:styles`, `pnpm check:theme`, `pnpm typecheck`, `pnpm lint`,
`pnpm docs:check`, `pnpm format:check`, and `pnpm quality`. Confirm routing
covers every public component slug and category, only the selected component
doc renders per route, and no new dependency was added. Manually verify the
showcase in a browser (sidebar/navigation, direct URL refresh/deep links,
responsive stacking, theme switch) if available; otherwise record
`Visual gate: NOT VERIFIED — browser inspection unavailable` and list
uninspected states. Update sections 29/30 and changelog with actual results.
