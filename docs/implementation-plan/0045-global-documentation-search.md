---
id: IMP-0045
title: "Global documentation search and command palette"
repository: nex-ui
area: "docs"
type: "feature"
status: COMPLETED
created: 2026-12-26
updated: 2026-12-26
completed: 2026-12-26
related_implementations: ["IMP-0038", "IMP-0039", "IMP-0042", "IMP-0043"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0045 — Global documentation search and command palette

## 1. Executive Summary

Add global search to the Nex UI documentation using the existing public
`CommandSearch` component as the accessible command palette. Build a search
index at runtime from the existing documentation data—component documentation
entries, the generated component property reference, canonical categories and
guides, and shared documentation section title constants used by the template
itself—so search metadata is never manually duplicated. The palette opens from
a topbar trigger or with Cmd+K / Ctrl+K, searches component names, descriptions,
categories, documentation sections and public properties, groups results by
documentation category, supports keyboard navigation, and navigates directly to
component pages or section/property anchors through the existing History API
router. Meaningful idle/empty/no-result states are provided, with no external
service or new dependency. Add pure index/search tests, integration tests,
layout/styles checks, run quality gates, and update the implementation record
and changelog. Resend and shadcn/ui documentation search patterns are the
references.

## 2. Background and Context

- The showcase shell (`src/showcase/showcase.tsx`) renders a sticky topbar with
  brand/breadcrumbs and `ThemeSwitcher`. There is no global search trigger,
  command palette, or keyboard shortcut.
- The public `CommandSearch` component
  (`src/components/overlays/command-search.component.tsx`) already provides an
  accessible, controlled/uncontrolled trigger-anchored dialog with a labelled
  search combobox, grouped role=listbox options with headings, grouped options,
  arrow/Home/End/Enter keyboard navigation, explicit selection, clear action,
  loading/error/empty/idle/result status regions, instructions, and optional
  retry. It accepts `groups`, `status`, `statusMessage`, `open`, `onOpenChange`,
  `value`, `onValueChange`, `onSelect`, and a `renderTrigger` callback.
- Component documentation data lives in `componentDocumentations`
  (`src/showcase/documentation/registry.ts`), with fields such as `summary`,
  `purpose`, `usage`, `avoid`, `importExample`, `examples`, `playground`,
  `variants`, `sizes`, `states`, `keyboard`, `accessibility`, `responsive`,
  `theme`, `motion`, `composition`, `mistakes`, `recommended`, `discouraged`,
  `propsTypes`, `slug`, `category`, and `componentName`.
- `componentReference` (`src/showcase/generated/component-reference.ts`) exposes
  public property names, types, optional/readonly/callback/default metadata, and
  descriptions for all 48 public components.
- Component template section titles are currently hardcoded in
  `component-doc-view.tsx` (Overview, Purpose, When to use, When not to use,
  Import, Examples, Variants/sizes/states, Playground, API, Properties,
  Callbacks, Exported types, Technical contracts and disclosure titles). The
  documentation outline (`outline.ts`) derives anchor IDs from rendered heading
  text; guidance disclosures are h4 elements without IDs currently.
- Existing route navigation in `ShowcaseContents` uses History API `pushState`
  and `pathname` state; hash changes on the same page do not cause a rerender or
  outline activation. The outline module handles initial fragments and
  `hashchange` events for field navigation.
- Resend and shadcn/ui documentation search patterns: a compact global trigger
  in the header/sidebar, a command palette dialog with input and grouped results,
  Cmd+K/Ctrl+K shortcut, keyboard navigation, no-result messaging, and direct
  navigation to pages or sections.

## 3. Problem Statement

Documentation readers cannot quickly jump to a component, category, section, or
public property by name or description. They must know the category and browse
the sidebar or scroll long pages. There is no command palette or keyboard
search shortcut, no cross-page documentation section search, and no searchable
property lookup. Maintaining a separate hand-written search manifest would
duplicate component documentation and quickly drift from the source.

## 4. Motivation

Global search improves discoverability of all 48 components and their sections,
supports fast keyboard-driven navigation via Cmd+K/Ctrl+K, leverages the
existing accessible `CommandSearch` primitive, and keeps the index generated
from canonical documentation sources. Grouped results by category match the
existing information architecture; direct section/property navigation uses the
same anchors as the On this page outline. Resend/shadcn-style command palettes
are familiar and efficient without adding an external service or dependency.

## 5. Objectives

- Centralize documentation section titles in one shared source
  (`documentation-sections.ts`) consumed by `ComponentDocView`, disclosures, and
  the search index; give guidance disclosure headings stable anchor IDs.
- Create a pure search index module that builds entries at runtime from
  `componentDocumentations`, `componentReference`, `showcaseCategories`,
  `showcaseGuides`, and the shared section titles:
  - component entries (name, summary, purpose/usage/avoid/category keywords);
  - category entries;
  - guide entries;
  - documentation section entries (all template sections and guidance
    disclosures) with anchors matching rendered heading IDs;
  - public property entries (name, type, description, component/category
    keywords) linking to the component Properties anchor.
- Implement deterministic token matching, scoring/ranking, category grouping,
  stable group order, result counts, and per-group result capping for large
  matches; expose pure search functions and a prebuilt default index.
- Create a `DocumentationSearch` showcase component that wraps the public
  `CommandSearch` primitive:
  - controlled open/query state;
  - global Cmd+K and Ctrl+K keydown listener opening the palette and preventing
    the browser default;
  - topbar trigger with visible label/shortcut hint and accessible
    `aria-keyshortcuts`;
  - grouped result items mapped to `CommandSearchGroup` items with kind icons/
    metadata;
  - idle, empty/no-result, and result status messages with meaningful copy;
  - keyboard navigation/selection via `CommandSearch` (arrows, Home/End, Enter,
    Escape) and clearing query on close;
  - selection calls the showcase navigation callback with the entry href.
- Update `ShowcaseContents` navigation to support same-page fragment selection
  (dispatch/route hash handling) and render `DocumentationSearch` in the topbar
  actions next to `ThemeSwitcher`; ensure direct component and section/property
  anchors work with existing outline scroll/active behavior.
- Add token-only, responsive, accessible topbar search trigger/shortcut styles
  that preserve existing topbar layout/density and light/dark themes.
- Add unit tests for index generation, matching/ranking/grouping/capping,
  shared section title/anchor alignment, and integration tests for shortcut
  opening, grouped results, keyboard navigation/Enter navigation, section/
  property navigation, empty/idle states, and query clearing.
- Run focused tests and quality gates; record visual limitations if browser
  inspection is unavailable.

## 6. Non-Objectives

- Adding a new public search component or changing public package APIs.
- Adding an external search service, search library, or dependency.
- Adding fuzzy typo correction/AI ranking or server-side indexing.
- Adding search over guide page prose beyond guide metadata (guide entries are
  included; component docs sections/properties are primary search scope).
- Redesigning the topbar/sidebar navigation or documentation content.
- Adding browser/E2E/screenshot tests.

## 7. Requirements

- Search index built automatically from existing documentation sources at
  runtime; no manually maintained duplicated component/category/section/
  property metadata.
- Component template headings/disclosure titles come from shared
  `documentationSectionTitles` constants used by the search index; added
  disclosure heading IDs match search anchors.
- Search entries cover component names/descriptions/category, categories,
  documentation sections, and public properties (property names/types/
  descriptions), plus guide entries.
- Results are grouped by documentation category (category entries in Categories
  group, guide entries in Guides group; component/section/property entries in
  their category group).
- Query matching is case/diacritic-insensitive token AND matching across title,
  description, group, and keywords; ranking prioritizes exact/prefix title
  matches and component entries, then guides/categories/sections/properties;
  deterministic tie-breaking by title and id.
- Per-group result cap (default 8) protects rendering for broad queries while
  reporting total matches and showing matched count when capped.
- Empty query returns no groups and an idle status message; non-empty query with
  no matches returns empty status message referencing the query and suggestions;
  result status reports counts/refinement guidance.
- Palette opens from topbar trigger and Cmd+K/Ctrl+K; shortcut listener cleans up
  on unmount; opens even when focus is elsewhere; prevents default browser
  search/bookmark behavior.
- Palette uses existing `CommandSearch` grouping, listbox roles, keyboard
  navigation (ArrowUp/Down, Home/End, Enter), clear action, Escape/outside
  close, and focus handling; trigger is a native Nex UI Button with accessible
  name and `aria-keyshortcuts="Meta+K Control+K"`.
- Selecting a component entry navigates to its canonical component path;
  selecting a section/property entry navigates to the component path with the
  matching anchor (e.g., API, properties, keyboard-interaction); same-page hash
  selection triggers outline reveal/active handling; cross-page selection
  renders and reveals after route change.
- Closing the palette clears the query; reopening starts idle; no stale results
  or listeners.
- Search trigger/actions fit responsive topbar (stack at narrow widths), use
  semantic tokens only, restrained styling, visible focus, and preserve
  ThemeSwitcher/mobile menu/breadcrumbs.
- Tests cover index/source alignment, search behavior, keyboard/shortcut and
  navigation interactions, empty/idle states, and existing showcase tests remain
  green.

## 8. Acceptance Criteria

- A visible topbar search trigger and Cmd+K/Ctrl+K open the searchable command
  palette; closing clears the query; reopening is idle.
- Typing queries finds components, categories, sections, and public properties
  from the runtime-generated index; results are grouped by category and
  keyboard navigable; Enter navigates directly to the chosen component or
  section/property anchor.
- Empty query and no-result queries show meaningful status messages; result
  counts/refinement messaging displays as appropriate.
- Section title constants and heading/disclosure anchors share one source with
  the template; no duplicated search metadata is manually maintained.
- Same-page and cross-page section navigation updates the route/hash and
  reveals/activates the targeted heading via the outline behavior.
- All tests and quality gates pass (or remaining blockers are reported
  exactly); visual review is recorded honestly with the browser-inspection
  limitation.

## 9. Existing Implementation Analysis

- `CommandSearch` public component already implements the command palette
  surface, grouped options, keyboard handling, status/empty/loading/error states,
  controlled open/value, and `renderTrigger`; stories demonstrate controlled
  state and group filtering. Reuse it rather than creating a new public
  primitive.
- `ShowcaseContents` topbar currently has brand/breadcrumbs and ThemeSwitcher;
  navigation `navigate(href)` uses `history.pushState` and sets pathname state.
  `outline.ts` handles initial `location.hash`, scroll/resize active heading, and
  `hashchange` events; same-pathname hash updates from `navigate` need explicit
  hash handling.
- `component-doc-view.tsx` hardcodes section/disclosure titles; `DocDisclosure`
  h4 headings have no IDs; `documentation.css` applies `scroll-margin-top` to
  `.showcaseDoc h2/h3` only (h4 needs same behavior if used as anchors).
- `componentDocumentations` and `componentReference` provide all component,
  section content, and property metadata needed to generate the index;
  `showcaseCategories` and `showcaseGuides` provide category/guide metadata and
  path helpers from `routing.ts` (`getShowcaseCategoryPath`,
  `getShowcaseComponentPath`, `getShowcaseGuidePath`).
- Existing tests cover routing, sidebar, topbar, template sections, code blocks,
  outline panel, and interactions; new search trigger/button/dialog names must
  not collide with existing accessible names.

## 10. Impact Analysis

Affected:

- `src/showcase/documentation/documentation-sections.ts` (new): shared section
  title constants.
- `src/showcase/documentation/component-doc-view.tsx`: use shared titles; add
  disclosure heading IDs.
- `src/showcase/documentation/documentation.css`: scroll-margin for disclosure
  headings if needed.
- `src/showcase/documentation/documentation-search-index.ts` (new): pure index
  builder, search matching/ranking/grouping, default index.
- `src/showcase/documentation/documentation-search.tsx` (new): CommandSearch
  wrapper, global shortcut listener, trigger, status messages, navigation
  callback.
- `src/showcase/showcase.tsx`: render DocumentationSearch in topbar actions;
  update `navigate` to handle same-page hash selection.
- `src/showcase/showcase.css`: topbar actions/search trigger/shortcut styles and
  responsive behavior.
- `tests/documentation-search-index.test.ts` (new)
- `tests/documentation-search.test.tsx` (new)
- Existing showcase/template/outline/typography tests if accessible names or
  section constants require adjustments.
- Record/changelog.

No public package API/runtime/dependency changes; no NexSignVault changes; no
external search service.

## 11. Architecture and Design

- `documentation-sections.ts` exports `documentationSectionTitles` constants for
  all component template headings and disclosure titles plus a union key type;
  `ComponentDocView` uses them for h2/h3/h4 titles; `DocDisclosure` derives a
  stable heading id via `slugifyDocumentationHeading(title)` and sets it on the
  h4; `documentation.css` gives `.showcaseDisclosureHeading` the same
  `scroll-margin-top` as h2/h3.
- Search index (`documentation-search-index.ts`):
  - Types: `DocumentationSearchKind` (`"category" | "component" | "guide" |
"property" | "section"`), `DocumentationSearchEntry` (`id`, `kind`,
    `title`, `description`, `groupLabel`, `href`, `keywords`), grouped search
    result types.
  - `buildDocumentationSearchIndex(documentations, reference, categories, guides)`
    builds entries from exact source data:
    - category entries (`Categories` group, category path);
    - component entries (`componentName`, `summary`, category group, component
      path, keywords from name/slug/category/summary/purpose/usage/avoid/
      variants/sizes/states/types);
    - section entries for every shared section title with content from doc
      fields/reference (Overview, Purpose, When to use, When not to use, Import,
      Examples, Variants sizes states, Playground, API, Properties, Callbacks,
      Exported types, Technical contracts, and guidance disclosures Keyboard
      interaction, Accessibility considerations, Responsive behavior, Theme
      compatibility, Motion behavior, Composition patterns, Implementation
      mistakes); href component path + hash matching heading/disclosure IDs;
      descriptions are content excerpts; keywords include section content;
    - property entries for every `componentReference` property: title
      `Component.property`, description with type and JSDoc description, href
      component path `#properties`, keywords include owner/type/category;
    - guide entries (`Guides` group, guide path).
  - Default `documentationSearchIndex` built from repository data.
  - `searchDocumentationIndex(entries, query, options)` returns groups/total/
    shown/hasQuery: normalize query (NFKD diacritics, lowercase, trim), split
    tokens, require all tokens present in combined title/description/group/
    keywords; score by kind priority + exact/prefix/contains title quality +
    title token hits; sort score then title/id; group preserving canonical group
    order (Categories, category order, Guides); cap items per group (default 8)
    while counting total matches.
- Search UI (`documentation-search.tsx`):
  - `DocumentationSearch` props `{ onNavigate: (href: string) => void; index?:
readonly DocumentationSearchEntry[] }`.
  - State `open`, `query`; Cmd+K/Ctrl+K window keydown listener prevents default
    and opens palette; effect cleans up.
  - Runs `searchDocumentationIndex` on query; maps result groups to
    CommandSearch groups with string href values and item labels/descriptions/metadata/icon by
    kind and value = href; computes `status` (idle/results/empty) and
    statusMessage (idle guidance, no-results message with query, result count/
    refinement message).
  - Renders `CommandSearch` with controlled open/value, clearLabel, labels,
    instructions, onSelect -> onNavigate(href), onOpenChange closes and clears
    query; renderTrigger renders Nex UI `Button` (outline, sm, custom layout)
    with search Icon, visible "Search" label, shortcut hint, accessible name
    "Search documentation", `aria-keyshortcuts="Meta+K Control+K"`.
- Showcase integration:
  - `ShowcaseContents` topbar actions wrapper with `DocumentationSearch
onNavigate={navigate}` and existing ThemeSwitcher.
  - `navigate(href)` records previous pathname, pushes history state, updates
    pathname state, and when navigating to the same pathname with a hash
    dispatches `hashchange` so existing outline code reveals/activates the
    target heading; cross-page hash navigation relies on outline's initial hash
    handling after route render.
- CSS: `.showcaseTopbarActions` flex/align/gap tokens and responsive behavior;
  `.showcaseSearchTrigger` compact layout/muted shortcut hint; existing Button
  tokens handle focus; no hardcoded colors; topbar stack at `48rem` still works.
- References: Resend/shaden command palette search UX patterns.

## 12. Alternatives Considered

- **Building a new custom command palette**: rejected; public `CommandSearch`
  already provides accessible grouped listbox, keyboard navigation, empty/
  loading/error states, and trigger API; reuse avoids duplicate accessibility
  logic and public API changes.
- **Creating a generated static search JSON/TS manifest via script**: rejected;
  runtime index from existing docs/reference avoids extra generated artifacts
  and drift; index is small enough for docs runtime.
- **External search service/library (Algolia, Fuse, Lunr)**: rejected per
  requirement to stay independent of external/paid services and avoid a new
  dependency; deterministic token matching is predictable and sufficient.
- **Global palette implemented as a modal Dialog with custom input/listbox**:
  rejected; CommandSearch is already the owned search surface.
- **Duplicating section titles in search metadata**: rejected; shared section
  title constants used by template and index.
- **Searching only component names**: rejected; index includes descriptions,
  categories, sections, and properties per requirements.

## 13. Technical Decisions

- Reuse public `CommandSearch` with string href values in its generic groups;
  no changes to the public component.
- Search index generated at runtime with pure functions; default exports
  prebuilt index; no generated files/new dependencies.
- Section titles centralized in `documentation-sections.ts`; disclosure headings
  get deterministic IDs; index anchors match template heading IDs.
- Token AND matching with deterministic scoring; per-group cap default 8;
  group order Categories, canonical category order, Guides.
- Palette opens on Cmd+K or Ctrl+K (opens even if already open/focuses input);
  closing clears query; empty query idle message.
- Same-page hash navigation dispatches `hashchange` after `pushState`; outline
  handles reveal/active state.
- Topbar trigger accessible name "Search documentation", visible label "Search"
  and shortcut hint, aria-keyshortcuts for both platforms.

## 14. Implementation Strategy

1. Create and validate this record and linked changelog entry.
2. Add shared section title constants; update ComponentDocView headings and
   disclosure heading IDs; add disclosure scroll-margin CSS.
3. Implement search index builder/search functions and default index with unit
   tests (entries from all sources, grouping, matching/ranking/cap, anchors).
4. Implement `DocumentationSearch` with CommandSearch, global shortcut, trigger,
   status messages, and navigation callback; add topbar integration, hash
   navigation update, and CSS.
5. Add integration tests for shortcut/trigger opening, grouped results,
   keyboard navigation/Enter navigation, section/property navigation, idle/empty
   states, query clearing, and same-page hash behavior; adjust existing tests if
   accessible names collide.
6. Run focused tests, `pnpm lint`, `pnpm typecheck`, `pnpm lint:styles`,
   `pnpm check:theme`, `pnpm format:check`, `pnpm test`, and `pnpm quality`.
7. Attempt browser review of trigger/palette layout, shortcut, grouped results,
   keyboard/empty states, navigation/reveal, responsive topbar, light/dark;
   otherwise record `Visual gate: NOT VERIFIED — browser inspection unavailable`
   and list uninspected states.
8. Update record results/status and changelog; rerun
   `pnpm implementation:validate`.

## 15. Atomic Commit Plan

One Nex UI documentation-search commit covering shared section titles, template
heading ID adjustments, search index/module, DocumentationSearch UI, topbar/
navigation integration, CSS, tests, record, and changelog. Runtime Git mutation
is prohibited; leave changes unstaged and report the boundary (workspace also
contains prior uncommitted IMP-0038–IMP-0044 work).

## 16. Detailed Implementation

Added `src/showcase/documentation/documentation-sections.ts` with shared
`documentationSectionTitles` constants for every component documentation
primary/subsection and guidance disclosure heading, plus a key union type.
Updated `ComponentDocView` to consume those constants for all h2/h3 headings and
`DocDisclosure` titles and to assign deterministic disclosure heading IDs via
`slugifyDocumentationHeading`; added `scroll-margin-top` for
`.showcaseDisclosureHeading` so guidance anchors clear the sticky topbar.

Added `src/showcase/documentation/documentation-search-index.ts` with
`buildDocumentationSearchIndex`, `searchDocumentationIndex`,
`getDocumentationSearchStatus`, and the prebuilt `documentationSearchIndex`.
The builder derives category, component, guide, section, and property entries
from `componentDocumentations`, `componentReference`, `showcaseCategories`,
`showcaseGuides`, and the shared section titles; section anchors match rendered
heading/disclosure IDs; component/section/property entries are grouped by
category, categories under Categories, guides under Guides. Search normalizes
case/diacritics, requires all query tokens, ranks exact/prefix/contains title
matches plus kind priority, sorts groups by best match score then canonical
group order, and caps each group at eight results while reporting total and
shown counts. Status handling provides idle, no-results, capped-result, and
result-count messages.

Added `src/showcase/documentation/documentation-search.tsx` wrapping the
existing public `CommandSearch` primitive with controlled open/query state, a
global Cmd+K/Ctrl+K keydown listener, a topbar Button trigger with search icon,
visible Search label, shortcut hint, accessible name "Search documentation", and
`aria-keyshortcuts="Meta+K Control+K"`. Results map to CommandSearch groups with
kind icons/metadata and href values; selection calls the supplied navigation
callback; closing clears the query. Integrated the trigger into a topbar actions
wrapper beside ThemeSwitcher in `showcase.tsx`, and updated `navigate` to dispatch
`hashchange` for same-pathname hash navigation so the existing outline reveals
and activates section targets. Added token-based topbar-actions/search-trigger/
shortcut styles and narrow-topbar behavior in `showcase.css`.

Added `tests/documentation-search-index.test.ts` and
`tests/documentation-search.test.tsx`; updated the documentation typography test
for shared section constants and the outline test for the disclosure heading
scroll margin.

## 17. Affected Files and Modules

- `src/showcase/documentation/documentation-sections.ts` (new)
- `src/showcase/documentation/component-doc-view.tsx`
- `src/showcase/documentation/documentation.css`
- `src/showcase/documentation/documentation-search-index.ts` (new)
- `src/showcase/documentation/documentation-search.tsx` (new)
- `src/showcase/showcase.tsx`
- `src/showcase/showcase.css`
- `tests/documentation-search-index.test.ts` (new)
- `tests/documentation-search.test.tsx` (new)
- Existing tests only if accessible names or shared title source assumptions
  change.
- `docs/implementation-plan/0045-global-documentation-search.md`,
  `CHANGELOG.md`

## 18. Public API and Contract Changes

None to the published package. Search index/search UI are showcase-only
internal modules; public `CommandSearch` is reused unchanged.

## 19. Dependencies

None added or removed; no external/paid search service or library.

## 20. Data and State Changes

No persistence. Search index computed in memory at module load and optionally
rebuilt in tests; DocumentationSearch holds local open/query state; navigation
reuses History API route state.

## 21. Security Considerations

Search only matches static documentation strings; result labels render through
React text nodes (no HTML injection). Shortcut listener only handles Cmd/Ctrl+K
and prevents default; no network/storage. Navigation hrefs are internal
root-relative documentation paths/fragments generated from docs metadata.

## 22. Performance Considerations

Index build is linear over 48 components, ~20 sections each, and ~properties;
small in-memory data. Search scans ~1k entries per keystroke with token
matching; per-group result cap (8) bounds rendered options. CommandSearch
renders only open palette contents; topbar trigger is tiny. No server requests
or heavy dependency.

## 23. Accessibility Considerations

- Reuses `CommandSearch` combobox/listbox/group/option semantics, keyboard
  navigation (ArrowUp/Down, Home/End, Enter), Escape/outside close, clear action,
  aria-activedescendant, autoFocus input, status announcements.
- Trigger is native Nex UI Button with accessible name, `aria-haspopup`,
  `aria-expanded`, `aria-controls`, `aria-keyshortcuts`; visible shortcut hint
  aria-hidden.
- Groups labelled by category headings; descriptions/metadata readable; focus
  returns/follows CommandSearch behavior.
- Idle/no-result states use polite status role; section headings get IDs for
  direct fragment navigation and outline activation.

## 24. Internationalization Considerations

Showcase search copy/labels remain English documentation content; no package
locale resources changed. Normalization strips diacritics for matching but does
not alter displayed text.

## 25. Theme and UI/UX Considerations

- Trigger uses compact outline Button with search icon, visible "Search" label,
  and muted shortcut hint; topbar actions wrap/stack consistently with existing
  responsive topbar. No hardcoded colors, cards, shadows, or decorative
  backgrounds; semantic tokens only; light/dark/system inherit.
- CommandSearch popover already uses token-based surfaces/borders/radius and
  listbox/group typography; no visual changes to public component.
- Results grouped by category with component/section/property metadata and
  meaningful status/empty text; selection navigates directly to anchors.
- Focus styles provided by public controls and topbar layout.

## 26. Error Handling

- Empty input returns no groups and idle status; no-results returns empty status
  message including query; broad queries show capped count/refinement message.
- Shortcut listener ignores non-key events and cleans up on unmount; missing
  matchMedia/route conditions unaffected.
- CommandSearch handles missing options/active index safely; search selection
  only navigates for entries from the index.
- Malformed/unknown URL anchors not generated by index; outline handles unknown
  hashes gracefully.

## 27. Edge Cases

- Query whitespace/case/diacritics normalize; multi-token AND matching; empty
  query after trimming treated as idle.
- Duplicate property names across components remain distinct via
  `Component.property` titles and unique ids.
- Section IDs use shared slugification matching outline/disclosure heading IDs;
  duplicate section titles across components are fine on separate pages.
- Same-page section navigation (e.g. Button -> Button API) dispatches
  `hashchange` so outline activates/reveals without full reload.
- Cross-page section/property navigation changes pathname and hash; route
  renders then outline effect handles initial hash.
- Broad query results capped per group; total count/refinement message remains
  truthful.
- Shortcut while palette open keeps it open/focuses input; close via Escape or
  selection clears query.
- Trigger/search accessible names do not collide with existing sidebar/breadcrumb
  links/buttons.

## 28. Unit Testing Strategy

- `tests/documentation-search-index.test.ts`:
  - buildDocumentationSearchIndex includes component/category/guide/section/
    property entries derived from actual docs/reference (e.g. Button component,
    Feedback category, Installation guide, Button — API section, Button.variant
    property) with expected hrefs/groups.
  - section titles/anchors align with shared `documentationSectionTitles` and
    slugified heading/disclosure IDs; ComponentDocView uses shared title source
    (source check), no hardcoded duplicate section metadata in index.
  - searchDocumentationIndex: empty query -> idle/no groups; exact component
    query ranks component first; multi-token query matches all tokens; section
    query (e.g. keyboard interaction) returns section entry with anchor;
    property query returns property entry with #properties; category query
    returns category/components; no-match returns zero; group ordering by
    category; per-group cap and totals; diacritic/case normalization.
- `tests/documentation-search.test.tsx`:
  - trigger button labelled Search documentation opens CommandSearch dialog/
    combobox; Cmd+K and Ctrl+K open palette from closed state; Escape closes and
    clears query; idle status message visible; empty-result query shows
    meaningful message; grouped category headings rendered for matches.
  - Arrow key navigation + Enter selects component result and navigates to
    component path; selecting section result updates path+hash and heading id
    exists; selecting property result navigates to #properties; same-page hash
    selection updates location/hash/outline active state.
  - Trigger `aria-keyshortcuts`, combobox labels, clear action, keyboard
    instructions present.
- Existing showcase/template/outline tests remain green; update only intentional
  accessible-name assumptions if needed.

## 29. Actual Unit Test Results

Focused tests passed:

- `pnpm exec vitest run tests/documentation-search-index.test.ts tests/documentation-search.test.tsx`
  → 2 files, 9 tests passed (index derivation from docs/reference/categories/
  guides/sections/properties, search matching/grouping/ranking/caps, idle/
  empty/capped messages, trigger/shortcut opening, grouped results, keyboard
  selection/navigation, section/property navigation, query clearing).
- Full `pnpm test` → 63 files, 330 tests passed, including all existing
  showcase/routing/outline/template/code-block/playground tests.

## 30. Quality Gate Results

`pnpm quality` passed end to end: source-comment policy, implementation
governance, docs/design/component-documentation checks, ESLint, TypeScript,
Stylelint, theme token validation, dependency architecture, all unit tests with
coverage, Prettier, build, package verification (57 files, 101003 compressed
bytes), and isolated consumer verification. Coverage summary: 92.6% statements,
85.56% branches, 91.03% functions, 92.74% lines.

Visual gate: NOT VERIFIED — browser inspection unavailable. Topbar trigger
appearance, palette overlay placement/scroll behavior, grouped result long-text
wrapping, focus/keyboard visuals, responsive topbar layout, and light/dark/
system rendering were not inspected in a browser. No browser automation or
screenshot tests were added.

## 31. Migration and Compatibility

Routes, component template, outline panel, sidebar, theme switcher, examples,
and code blocks remain compatible. Section titles centralized without changing
displayed text; disclosure headings gain IDs; search adds a topbar trigger and
keyboard shortcut. No public API/data migration.

## 32. Rollback Strategy

Revert shared section title changes, disclosure IDs/scroll margin, search index/
UI modules, topbar/navigation integration, CSS, tests, record, and changelog;
restore hardcoded title usage. No data/package migration.

## 33. Risks and Mitigations

- Risk of duplicated section metadata drifting: centralize titles in
  documentation-sections.ts and test/source-check shared usage.
- Risk of route/hash mismatch: derive section anchors with shared slugify and
  test same-page/cross-page navigation; add disclosure IDs/scroll margin.
- Risk of accessible-name collisions: use distinct trigger name "Search
  documentation" and scope tests; verify existing queries.
- Risk of broad queries rendering too many options: per-group cap and result
  count/refinement messaging; deterministic ranking.
- Risk of shortcut listener leaking: effect cleanup on unmount; test
  Cmd/Ctrl+K opening and cleanup.
- Risk of CommandSearch keyboard/status behavior assumptions: leverage existing
  tested component; integration tests cover open, groups, arrows/Enter, empty
  status, clearing.
- Risk of CSS/topbar responsive regressions: token-only styles, responsive
  wrapping, existing topbar tests/visual checks; report uninspected visuals.

## 34. Known Limitations

No browser visual inspection in this headless session. Topbar trigger
appearance, palette positioning/overlay behavior, keyboard focus visuals,
grouped result scrolling, long descriptions/metadata, responsive topbar, and
light/dark/system rendering require manual browser verification. jsdom tests
cannot prove geometry/overlay placement. No external search service or fuzzy
typo tolerance is implemented; no browser automation/screenshots added.

## 35. Implementation Deviations

Results groups are ordered by their best matching score with canonical group
order used for ties, so exact/prefix component matches surface before less
relevant section matches in other categories; category entries remain in the
Categories group and guides in Guides. Per-group results are capped at eight by
default with shown/total status messaging. The palette reuses the existing
public CommandSearch primitive unchanged and adds only a topbar trigger plus
Cmd/Ctrl+K listener; no external service or new dependency was added.

## 36. Implementation Progress

- 2026-12-26: Read applicable `AGENTS.md` files/skills; audited CommandSearch,
  documentation data/reference/sections, outline/routing/topbar; created and
  validated record.
- 2026-12-26: Centralized section titles, added disclosure heading IDs and
  scroll margin, implemented search index/ranking/grouping and DocumentationSearch
  palette, integrated topbar trigger/shortcut/hash navigation, added CSS/tests.
- 2026-12-26: Focused tests, full unit suite, and `pnpm quality` passed; record
  and changelog finalized.

## 37. Related Resources

- [IMP-0043 contextual On this page navigation](./0043-on-this-page-navigation.md)
- [IMP-0042 standardized component documentation template](./0042-standardized-component-documentation-template.md)
- [CommandSearch component](../../src/components/overlays/command-search.component.tsx)
- [Component documentation registry](../../showcase/src/documentation/registry.ts)
- [Generated component reference](../../showcase/src/generated/component-reference.ts)
- [Accessibility and visual quality skill](../../.github/skills/accessibility-visual-quality/SKILL.md)

## 38. Final Outcome

Completed. Nex UI documentation now has global search opened from a topbar
trigger or Cmd+K/Ctrl+K, backed by a runtime index generated from existing
component documentation, categories, guides, shared section titles, and public
component property references. Results are grouped by category, keyboard
navigable through the public CommandSearch component, show meaningful idle/
empty/capped/result states, and navigate directly to component pages or section/
property anchors; same-page hash navigation reveals and activates target
headings through the outline. Section titles are shared between template and
index with deterministic heading/disclosure IDs, avoiding duplicated search
metadata. All unit tests and `pnpm quality` passed; browser visual verification
remains explicitly unverified in this headless session.

## 39. Validation Plan

Focused tests during implementation:

- `pnpm exec vitest run tests/documentation-search-index.test.ts tests/documentation-search.test.tsx src/showcase/showcase.test.tsx tests/component-documentation-template.test.tsx tests/on-this-page.test.tsx`

Static and quality gates:

- `pnpm lint:styles`
- `pnpm check:theme`
- `pnpm typecheck`
- `pnpm lint`
- `pnpm format:check`
- `pnpm test`
- `pnpm quality`

Acceptance evidence:

- Index tests prove entries derive from docs/reference/categories/guides/shared
  section titles with correct grouping/anchors/ranking/caps and no manual
  search metadata.
- Integration tests prove trigger and Cmd/Ctrl+K opening, grouped keyboard-
  navigable results, direct component/section/property navigation, idle/empty
  states, and query clearing.
- Existing showcase/template/outline tests remain green; `pnpm quality` passes
  end to end (or remaining blockers reported exactly).
- Manual/visual review of topbar trigger, palette overlay layout, grouped
  results, keyboard/focus states, empty states, navigation reveal, responsive
  topbar, and light/dark/system rendering; otherwise record
  `Visual gate: NOT VERIFIED — browser inspection unavailable` and list
  uninspected states.
- Update sections 29/30/35/36/38 and the `CHANGELOG.md` entry with actual
  results.
