---
id: IMP-0022
title: "Documentation showcase layout"
repository: nex-ui
area: "showcase"
type: "refactor"
status: CANCELLED
created: 2026-12-25
updated: 2026-12-25
completed: null
related_implementations: ["IMP-0012"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0022 — Documentation showcase layout

## 1. Executive Summary

Transform the standalone Nex UI showcase from a single long page of generic
preview cards into a structured design-system documentation interface. The new
composition provides persistent categorized navigation, searchable component
discovery, individual documentation views with direct hash links, a persistent
theme switcher, and responsive mobile navigation while keeping every existing
public component demonstration available.

## 2. Background and Context

The standalone gallery is served by the existing Vite storybook configuration
from `storybook/` and `src/showcase/`. It renders `componentStories` as a
two-column grid of bordered cards on one page, with a header and one theme
switcher. Existing records IMP-0012 and earlier component tranches maintained
the demonstration content and local layout wrappers.

The gallery is development documentation only. It is not exported from
`src/index.ts`, the package library build uses only `src/index.ts` and
`src/themes/theme-tokens.ts`, and package `files` publishes only `dist/`.
Existing tooling commands (`pnpm storybook`, tests, quality gates, package
verification) remain authoritative.

## 3. Problem Statement

The current showcase presents every component inside a generic card on one
enormous page. Developers cannot search for a component, scan a clear
information architecture, navigate directly to one component's documentation,
or share a direct link to that component. The page becomes extremely long on
mobile, active context is absent, and the theme switcher is disconnected from
a stable documentation shell.

## 4. Motivation

A design-system documentation experience should make components easy to locate
and inspect: persistent categorized navigation, searchable labels, a focused
content area per component, direct shareable links, and a restrained,
consistent visual identity. Existing public demonstrations must remain
available without changing public component APIs or packaging.

## 5. Objectives

- Provide a persistent desktop navigation sidebar with categorized docs.
- Add searchable component navigation with clear no-results feedback.
- Organize every public demonstration into the required information
  architecture categories.
- Render each component or guide in an individual documentation view.
- Support direct hash links and browser history for individual views.
- Keep a persistent theme switcher available on desktop and mobile.
- Provide accessible responsive navigation for narrow viewports.
- Show clear active navigation states and previous/next doc navigation.
- Reuse Nex UI public components and semantic tokens for showcase chrome.
- Keep showcase-specific code separate from public package exports and dist.

## 6. Non-Objectives

- Changing public component behavior, APIs, tokens, or CSS Modules.
- Modifying the package build, distribution, or consumer verification tooling.
- Replacing Vite storybook with another documentation framework or dependency.
- Adding browser automation, visual regression, or E2E test tooling.
- Adding new public components or changing component inventory statuses.

## 7. Requirements

- Persistent navigation sidebar on desktop and responsive navigation on mobile.
- Searchable component navigation using public input primitives.
- Categories: Getting Started, Foundations, Actions, Inputs, Data Display,
  Layout, Feedback, Overlays, Motion, and Composition Patterns.
- Individual documentation content views with direct links.
- Persistent theme switcher supporting light, dark, and system modes.
- Clear active link state and keyboard-accessible navigation.
- Refined, restrained, developer-oriented presentation using Nex UI tokens.
- Existing component demonstrations continue to render and interact.
- Showcase navigation and documentation code stays outside the public API and
  package distribution.
- Preserve existing storybook scripts and validation commands.

## 8. Acceptance Criteria

- The showcase renders a documentation shell with top bar, sidebar navigation,
  searchable categorized links, and one active documentation view.
- Every existing component demonstration remains reachable from navigation and
  renders its public example with the same behavior.
- Required categories appear in the navigation in the specified order.
- Typing in navigation search filters docs by title and metadata; clearing
  restores all docs; no-results feedback is shown.
- Selecting a navigation link updates the URL hash, active state, and rendered
  documentation view; direct links and hash changes restore the same view.
- The theme switcher remains visible and functional on desktop and mobile.
- Mobile navigation opens from a menu control, traps focus through the public
  dialog surface, closes on selection, and restores focus.
- `pnpm storybook` remains the showcase command and package build/package
  verification show showcase code is absent from distributed files.
- Focused unit tests and applicable quality gates pass; manual desktop/mobile
  light/dark visual verification is recorded.

## 9. Existing Implementation Analysis

- `storybook/index.html` and `storybook/main.tsx` load `Showcase` and the
  showcase stylesheet; `vite.storybook.config.ts` roots Vite at `storybook/`.
- `src/showcase/showcase.tsx` renders `ThemeProvider`, a header with brand and
  `ThemeSwitcher`, and a two-column grid of all `componentStories` in cards.
- `src/showcase/stories.tsx` defines 31 story entries with only `title`,
  optional `wide`, and `render`; several demos combine multiple primitives
  (PageHeader, aligned fields, filter popover and chips, dialog/alert/toast,
  skeleton compositions, custom theme scope).
- `src/showcase/showcase.css` contains card grid styling and shared demo
  layout helper classes such as `.showcaseRow`, `.showcaseColumn`,
  `.showcaseField`, popover stage, pagination demos, and motion controls.
- `src/showcase/showcase.test.tsx` renders the whole showcase and asserts all
  story headings and interactions are simultaneously present.
- `src/index.ts` does not export showcase modules; package build entries and
  package verification exclude showcase source and assets.

## 10. Impact Analysis

Affected files are confined to `src/showcase/`, `storybook/main.tsx` only if
import order changes, showcase documentation in `README.md` and
`docs/architecture/PACKAGE_ARCHITECTURE.md`. No public component source,
exports, CSS Modules, theme tokens, package dependencies, or build scripts
change. Existing component demonstrations are reorganized and some combined
demonstrations are split into individual docs while preserving their controls.

## 11. Architecture and Design

- `src/showcase/showcase-model.ts` owns the category definitions, doc metadata
  contract, hash route helpers, search normalization/filtering, grouped
  navigation derivation, and adjacent-doc lookup as pure functions with tests.
- `src/showcase/showcase-guides.tsx` provides static guide views for Getting
  Started and Foundations (design tokens) using showcase CSS classes and Nex UI
  tokens without adding public components.
- `src/showcase/stories.tsx` continues to own interactive public component
  demonstrations and exports the catalog with category, slug, summary and
  keywords. Combined demonstrations are separated so each component doc is a
  focused view while retaining every existing interactive example.
- `src/showcase/showcase.tsx` composes the documentation shell:
  - sticky top bar with theme-aware logo, mobile navigation trigger, and
    persistent `ThemeSwitcher`;
  - persistent desktop `aside` with `ShowcaseNavigation`;
  - content area rendering the active documentation view via `PageHeader`,
    example canvas or guide content, and previous/next links;
  - mobile navigation in a public `Dialog` with the same navigation content;
  - hash-based routing via `useSyncExternalStore` and `hashchange`, defaulting
    to Getting Started and rendering a not-found view with a return link.
- `src/showcase/showcase.css` is replaced with a restrained docs shell: token
  spacing/typography, subtle borders, active link state, scroll-contained
  sidebar, responsive content width, mobile drawer styling, and example canvas
  without a page-spanning grid of generic cards.

## 12. Alternatives Considered

- Keeping the single-page card grid with jump links was rejected because it
  keeps an enormous page and lacks focused component documentation.
- Using a new documentation framework or Storybook dependency was rejected
  because the task preserves existing Vite showcase tooling and package
  dependencies.
- Moving showcase code out of `src/` was considered, but the existing Vite
  alias, test include pattern, and tooling expect `src/showcase`; keep
  ownership there while keeping it unreachable from public entry points and
  verifying package output excludes it.
- Copying a third-party documentation design was rejected; use Nex UI tokens
  and public primitives for a restrained docs interface.

## 13. Technical Decisions

- Use `#/docs/<slug>` hash routes for static-host-safe direct links and history.
- Drive current doc state from `window.location.hash` via
  `useSyncExternalStore` and `hashchange` events; anchor links perform
  navigation so copy/open-in-new-tab semantics remain native.
- Use public `SearchInput`, `ThemeSwitcher`, `PageHeader`, `Dialog`,
  `IconButton`, `Icon`, and `EmptyState` where applicable; custom markup limited
  to documentation layout and native links.
- Reuse the same `ShowcaseNavigation` composition in desktop sidebar and mobile
  dialog; pass a callback for closing the mobile navigation after selection.
- Search matches title, category label, summary, and keywords; categories with
  no matches are omitted; no results shows a compact localized message.
- Keep static guide docs minimal and use existing CSS tokens/classes for token
  swatches and typography examples.
- Update documentation and tests to reflect the new navigation and view model.

## 14. Implementation Strategy

1. Create this implementation record and planned changelog entry; validate
   governance.
2. Add the pure showcase model and unit tests for categories, routing, search,
   grouping, and adjacent docs.
3. Refactor the story catalog into categorized docs with slugs and summaries;
   split combined demos into focused component docs while preserving controls.
4. Add guide content for Getting Started and Foundations.
5. Rewrite `Showcase` shell, navigation, doc view, mobile dialog navigation,
   and persistent theme switcher.
6. Replace showcase CSS with the documentation shell and demo layout styles.
7. Update showcase tests for navigation, search, direct links, active states,
   theme control, existing demos, and mobile navigation.
8. Run focused tests, full `pnpm quality`, verify package/consumer output and
   showcase size boundaries, perform manual visual verification, update record
   and changelog.

## 15. Atomic Commit Plan

One coherent showcase refactor commit covering model, catalog, shell, styles,
tests, README/architecture notes, evidence, record, and changelog. No public
component or package-tooling files are included.

## 16. Detailed Implementation

Planned; replace with verified implementation outcomes after completion.

## 17. Affected Files and Modules

- `src/showcase/showcase-model.ts` — pure category, routing, search, and
  navigation helpers.
- `src/showcase/showcase-guides.tsx` — Getting Started and Foundations guide
  content.
- `src/showcase/stories.tsx` — categorized documentation catalog and existing
  interactive component demonstrations.
- `src/showcase/showcase.tsx` — documentation shell, sidebar, search, mobile
  dialog navigation, theme switcher, hash routing, active doc view.
- `src/showcase/showcase.css` — documentation layout and retained demo helper
  composition.
- `src/showcase/showcase.test.tsx` — navigation, routing, search, active state,
  persistent theme, mobile nav, and demonstration regression tests.
- `README.md`, `docs/architecture/PACKAGE_ARCHITECTURE.md` — docs interface
  notes and boundary clarification if needed.
- `docs/screenshots/` — updated visual evidence if available.
- `docs/implementation-plan/0022-documentation-showcase-layout.md` and
  `CHANGELOG.md`.

## 18. Public API and Contract Changes

None. `src/index.ts`, public component props, CSS Modules, themes, and package
exports remain unchanged. Showcase exports remain internal to the showcase
tooling and are not part of the package entry point.

## 19. Dependencies

No new dependencies, documentation frameworks, icon packages, or fonts.

## 20. Data and State Changes

No persistence or package data changes. Showcase local React state covers
search query, mobile navigation visibility, and existing demo interaction
state; current doc is derived from the hash URL.

## 21. Security Considerations

No new external content, network access, HTML injection, or credential paths.
Hash route input is matched against a fixed slug pattern and known catalog;
unknown slugs show a local not-found view.

## 22. Performance Considerations

Only the active documentation view renders its demo, reducing simultaneous
demo state and DOM compared with rendering all stories on one page. Model
filtering operates over a small static catalog. Existing showcase code remains
excluded from package build outputs.

## 23. Accessibility Considerations

Navigation uses semantic `nav`, headings, lists, and links with
`aria-current="page"` for the active doc. Search uses public `SearchInput`.
Mobile navigation uses public `Dialog` for focus containment, Escape dismissal,
and focus restoration; the menu trigger exposes expanded state. Theme switcher
keeps its accessible label. Content view preserves a single h1 per view with
descriptions and no placeholder controls.

## 24. Internationalization Considerations

The showcase remains an internal English development interface; all labels are
explicit strings in showcase code as before. Consumer-facing components and
Nex UI package APIs remain locale-neutral and unchanged.

## 25. Theme and UI/UX Considerations

The shell uses semantic tokens for backgrounds, borders, text, active states,
focus, and surfaces in light, dark, and system themes. Typography and spacing
use token scales; cards are reserved where they clarify a demo or canvas rather
than wrapping every component on one page. The layout remains responsive with
a fixed desktop sidebar and a mobile dialog navigation. Reduced motion remains
owned by Nex UI providers and component styles.

## 26. Error Handling

Unknown documentation slugs render an in-shell not-found view with a link to
Getting Started. Search with no matches shows a compact no-results message and
keeps the clear control available. Existing component demos retain their own
interactive states.

## 27. Edge Cases

- Empty hash loads the default Getting Started doc without rewriting history.
- Unknown or malformed hashes show not found rather than failing.
- Hash navigation via link clicks or browser history updates the active view.
- Search query with no matches keeps the shell usable; clearing restores all
  categories.
- Mobile dialog closes on selection; desktop sidebar remains scrollable
  independently while the content scrolls.
- Categories remain in the required order even when search filters entries.
- Guide docs render prose without an unnecessary demo card.

## 28. Unit Testing Strategy

Unit tests cover model helpers (category order, hash parsing/building, search
normalization/filtering/grouping, adjacent docs). Showcase component tests cover
default view, all category headings, direct-link navigation, active state,
search filtering and clear/no-results behavior, theme switcher presence,
mobile navigation dialog open/selection close, not-found state, and a
representative existing component interaction per risk area (dialog, dropdown
menu, pagination, text area, splash, popover/motion).

## 29. Actual Unit Test Results

To be recorded after execution.

## 30. Quality Gate Results

To be recorded after execution.

## 31. Migration and Compatibility

Showcase-only change. Existing `pnpm storybook` command and Vite configuration
remain compatible; component demos remain available in their new categorized
views. No public API, package consumption, or build behavior changes.

## 32. Rollback Strategy

Revert the showcase files, README/architecture note, tests, record, and
changelog entry; no data or package migration is required.

## 33. Risks and Mitigations

- Risk of losing existing demonstration coverage while splitting stories:
  keep every interactive control and verify representative demos in tests and
  manual review.
- Risk of duplicate navigation UI presence in tests/mobile: use one shared
  navigation component and test dialog-scoped queries; ensure dialog unmounts
  or remains hidden when closed.
- Risk of hash routing breaking direct links or tests: centralize parsing and
  grouping in pure helpers with unit tests and test hashchange updates.
- Risk of showcase code entering the package distribution: keep imports
  outside `src/index.ts`, rely on existing build/package verification, and
  verify packed contents after implementation.
- Risk of responsive overflow in sidebar/content: use min-width: 0, contained
  sidebar scrolling, responsive breakpoints, and manual viewport checks.

## 34. Known Limitations

Manual visual inspection covers representative desktop and mobile viewports
and light/dark/system themes rather than every zoom level or assistive
technology. Unit tests in jsdom cannot prove pixel geometry; visual results are
reported separately. The gallery remains a development showcase, not a
published documentation site.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-25: Record created; showcase source, tooling, architecture, and
  existing tests inspected; implementation not started.

## 37. Related Resources

- [Storybook layout and alignment audit](./0012-storybook-layout-and-alignment-audit.md)
- [Package architecture](../architecture/PACKAGE_ARCHITECTURE.md)
- [Design governance](../design/README.md)
- [Responsive components](../design/RESPONSIVE_COMPONENTS.md)
- [Component gallery source](../../showcase/src/showcase.tsx)
- [Showcase styles](../../showcase/src/showcase.css)
- [Story catalog](../../showcase/src/stories.tsx)

## 38. Final Outcome

Cancelled before implementation. A later scope restriction kept showcase
navigation unchanged and limited the follow-up work to component documentation,
interactive examples, and documentation coverage enforcement (IMP-0023). The
category identifiers and catalog metadata direction were carried into the
IMP-0023 documentation model.

## 39. Validation Plan

Validate this change by running the focused tests described in section 28,
recording their observed results in section 29, and then running `pnpm
quality` and recording applicable gate outcomes in section 30. Confirm each
acceptance criterion in section 8 with observed evidence, repeat any manual
visual or behavioral checks named in this record, and follow this plan during
implementation before marking the record complete.
