---
id: IMP-0037
title: "Reusable asynchronous searchable select component"
repository: nex-ui
area: "design-system"
type: "feature"
status: PLANNED
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations:
  ["IMP-0007", "IMP-0031", "IMP-0032", "IMP-0033", "IMP-0035", "IMP-0036"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0037 — Reusable asynchronous searchable select component

## 1. Executive Summary

Add a generic public `AsyncSelect` component to Nex UI: an anchored
searchable selection control with an integrated search input, consumer-provided
asynchronous page loader, configurable debounce, automatic near-bottom
pagination, stale/duplicate request protection, selected-value preservation
outside the current page, skeleton/empty/error/retry states, keyboard and
accessible behavior, custom option rendering, and theme-aware restrained
styling. Add unit tests, comprehensive Storybook/showcase documentation and
interactive examples, update public API/inventory/async-feedback docs, and run
the quality gates. No NexSignVault, HTTP, MSW, or application contract
dependency is introduced.

## 2. Background and Context

Nex UI already provides `Select` (static grouped options, trigger-owned focus),
`MultiSelect` (checkbox dialog), `CommandSearch` (trigger-anchored grouped
search), `SearchInput`, `Popover`, `SkeletonList`, `EmptyState`, `Spinner`,
`Button`, and `IconButton`. Existing asynchronous patterns keep request
ownership and translations in consumers while shared primitives own layout,
focus, and feedback presentation.

`Select` cannot search or fetch pages; `CommandSearch` is a command-palette
dialog rather than a form selection control; `MultiSelect` explicitly leaves
filtering and option fetching to consumers. A reusable async searchable select
is needed for large or remote option collections.

## 3. Problem Statement

Consumers must build their own searchable remote selection control when options
are large, paginated, or fetched on demand. Without a shared implementation,
debounce, pagination reset, stale-response handling, near-bottom loading,
selected-value preservation, keyboard semantics, state feedback, and visual
consistency are duplicated or implemented inconsistently.

## 4. Motivation

A single generic async searchable select gives applications a consistent,
accessible, theme-aware control with predictable request coordination and
Resend-inspired restrained styling while keeping transport and business logic
outside Nex UI.

## 5. Objectives

- Add public generic `AsyncSelect<Value>` component exported from the package
  entry point with a minimal typed prop contract.
- Provide an integrated search input inside an anchored `Popover` matching the
  trigger width with collision-aware placement.
- Support consumer async page loading with `page`, `pageSize`, `search`, and
  `AbortSignal`, returning a page of options plus page/total pages.
- Apply configurable search debounce and reset pagination on every search
  change.
- Load subsequent pages automatically when the scroll container nears the
  bottom; prevent duplicate concurrent loads and ignore/abort stale responses.
- Preserve selected values (and display metadata) when the selected option is
  absent from the currently loaded page.
- Present skeleton loading rows, a loading-more state, empty state, load error
  state, and retry for both initial and pagination failures.
- Provide complete keyboard navigation via a combobox search input with
  active-descendant listbox options, Escape dismissal, focus restoration, and
  disabled-option skipping.
- Support customizable `renderOption`, selected display, trigger placeholder,
  disabled/invalid/error states, hidden form value, and semantic tokens for
  light/dark themes.
- Add focused unit tests, showcase story/documentation/playground entries,
  generated property reference, inventory/public API/async-feedback docs.

## 6. Non-Objectives

- Any NexSignVault, HTTP client, MSW handler, or API-contract dependency.
- Business filtering logic, translations, persistence, or authentication.
- Native browser select elements or browser-default visuals.
- Changes to existing `Select`, `MultiSelect`, or `CommandSearch` behavior.
- E2E, browser automation, or visual-regression tooling.

## 7. Requirements

- `AsyncSelectProps<Value>` exposes:
  - `label`, `searchLabel`, `searchPlaceholder?`, `searchClearLabel?`;
  - controlled/uncontrolled `value`/`defaultValue`/`onValueChange`;
  - optional `selectedOption` for externally controlled values absent from the
    loaded page;
  - `loadOptions(request) => Promise<AsyncSelectPage<Value>>` with
    `{ search, page, pageSize, signal }` and response `{ options, page,
totalPages }`;
  - `pageSize?` default 25, `debounceMs?` default 250;
  - `placeholder?`, `emptyMessage?`, `emptyDescription?`, `loadingMessage?`,
    `loadingMoreMessage?`, `loadErrorMessage?`, `retryLabel?`;
  - `renderOption?`, `disabled?`, `invalid?`, `errorMessage?`, `name?`,
    `className?`, and native button attributes as appropriate.
- Opening loads page 1 for the current (initially empty) search; search changes
  reset page to 1 and replace results after the debounce; clearing search
  resets to page 1.
- Scroll near bottom triggers the next page only when a successful page exists,
  more pages exist, and no load is already active; repeated scroll events do
  not duplicate requests.
- Each request has an abort signal and generation guard; aborted/superseded
  responses never update options or error state.
- Selected value persists across result replacement/page changes; display uses
  `selectedOption`, cached selected metadata, matching loaded option, or the
  string value fallback.
- Loading initial shows non-interactive skeleton rows and localized loading
  status; loading more shows a non-interactive loading indicator/skeleton
  without replacing loaded options; empty/error states are mutually exclusive;
  retry reloads the failed initial page or next page.
- Listbox options expose role option/aria-selected/aria-disabled with active
  descendant handling; keyboard Arrow/Home/End/Enter/Escape works; trigger is
  keyboard-operable; focus enters search input and returns to trigger on close.
- Independent of product code; no hardcoded translations (defaults in English
  are overridable props like existing Nex UI controls).
- CSS uses semantic tokens only, existing role radii/typography/spacing, and
  remains within existing Stylelint/theme checks.

## 8. Acceptance Criteria

- `AsyncSelect` is exported publicly with complete TypeScript types and
  documentation; component documentation coverage passes.
- Unit tests cover async initial load, debounce, pagination reset on search,
  near-bottom load-more, duplicate/stale request protection, selected value
  preservation, skeleton/empty/error/retry, keyboard/accessibility, custom
  option rendering, disabled options, and trigger states.
- Storybook/showcase includes live async examples and interactive playground
  controls with copyable source; docs inventory and public API are updated.
- `pnpm docs:components`, `pnpm lint:styles`, `pnpm check:theme`, `pnpm test`,
  `pnpm typecheck`, and `pnpm quality` pass (or blockers are documented
  honestly).
- No NexSignVault/HTTP/MSW imports or dependencies appear in the component.

## 9. Existing Implementation Analysis

- `Select` (`src/components/inputs/select.component.tsx`) owns trigger combobox
  focus, active-descendant options, clear/empty/loading states, `Popover` with
  `matchAnchorWidth`, and `renderOption`. It accepts only static options.
- `MultiSelect` uses a `Popover` with a checkbox dialog and delegates filtering
  to consumers.
- `CommandSearch` uses a caller-rendered trigger, `Popover` dialog, search
  input, active-descendant listbox, status/error/retry controls, and
  `SkeletonList`.
- `Popover` provides collision-aware placement, viewport constraints, portal,
  theme/motion mirroring, dismissal, and focus management.
- `SkeletonList`, `EmptyState`, `Spinner`, `Button`, `IconButton`, `TextInput`,
  `SearchInput` and `Icon` provide shared visual/accessibility primitives.
- Showcase requires each public component to have a `ComponentDocumentation`
  entry (purpose, examples, playground, states, keyboard, accessibility,
  responsive, theme, motion, composition, mistakes, recommended/discouraged,
  propsTypes) and generated TypeScript property reference.
- `AGENTS.md` and `accessibility-visual-quality` require mandatory rendered
  visual review; browser inspection is unavailable in this headless session
  and must be reported as visually unverified.

## 10. Impact Analysis

Affected: new `src/components/inputs/async-select.component.tsx`,
`async-select.module.css`, tests; `src/index.ts`;
`src/showcase/stories.tsx`; `src/showcase/documentation/inputs.tsx`;
`src/showcase/generated/component-reference.ts`;
`docs/design/COMPONENT_INVENTORY.md`, `docs/architecture/PUBLIC_API.md`,
`docs/design/ASYNC_FEEDBACK.md`; record/changelog. No existing component
behavior or dependencies changed.

## 11. Architecture and Design

- `AsyncSelect<Value>` is presentational/behavioral only; `loadOptions` is a
  consumer callback and owns transport, caching, and server query semantics.
- Request coordination runs inside the component: debounce input, generation
  counter + `AbortController`, abort on close/search change, and a loading ref
  guard to prevent concurrent pagination requests.
- Initial/search requests replace options and reset page; near-bottom requests
  append deduplicated options while preserving existing rows.
- Selected display resolves controlled `selectedOption`, then cached selected
  metadata (from observed/selected options), then current page match, then
  string fallback.
- Render an anchor-width `Popover` containing a search header and bounded
  scrollable results area; use `SkeletonList` for initial/loading-more
  placeholders and `EmptyState`/status rows for empty/error/retry.

## 12. Alternatives Considered

- Extending `Select` with async props was rejected to keep its simple static
  contract stable and avoid complicated state combinations.
- Extending `CommandSearch` was rejected because it is a command palette with
  explicit selection/status ownership and different trigger model.
- Requiring consumers to implement debounce/pagination/stale protection was
  rejected; the reusable component should own these behaviors while keeping
  network loading injectable.
- Using native select or a vendor combobox was rejected by Nex UI ownership and
  no-native-control policies.

## 13. Technical Decisions

- Name: `AsyncSelect`; generic `Value extends string = string`.
- Option type: `{ value, label, description?, disabled? }`.
- Request: `{ search, page, pageSize, signal }`; response:
  `{ options, page, totalPages }`.
- Defaults: `pageSize = 25`, `debounceMs = 250`; near-bottom threshold constant.
- Search input built with shared `TextInput`/`IconButton` or `SearchInput` in a
  token-padded header; options in a role=listbox with role=option children;
  active descendant tracked on search input.
- Selected value cached + optional `selectedOption` prop override.
- Use Popover `matchAnchorWidth`, `avoidCollisions` default, `placementStrategy`
  default flip, token-based item padding, radius, borders, focus and theme
  tokens.

## 14. Implementation Strategy

1. Create and validate this record and planned changelog entry.
2. Implement `AsyncSelect` component, CSS module, and public exports/types.
3. Add focused unit tests for request/state/keyboard/accessibility behavior.
4. Add showcase story/playground/documentation entry and regenerate component
   reference; update inventory/public API/async-feedback docs.
5. Run focused tests, `lint:styles`, `check:theme`, `docs:check`, `typecheck`,
   `lint`, and `pnpm quality`; record visual limitation explicitly.
6. Update record sections 16/29/30/35/36/38 and changelog with actual results.

## 15. Atomic Commit Plan

One Nex UI feature commit covering component, CSS, tests, showcase/docs,
generated reference, record and changelog. Runtime Git mutation is prohibited;
leave changes unstaged and report the boundary.

## 16. Detailed Implementation

Planned; record verified outcomes after implementation.

## 17. Affected Files and Modules

- `src/components/inputs/async-select.component.tsx`
- `src/components/inputs/async-select.module.css`
- `src/components/inputs/async-select.test.tsx`
- `src/index.ts`
- `src/showcase/stories.tsx`,
  `src/showcase/documentation/inputs.tsx`,
  `src/showcase/generated/component-reference.ts`
- `docs/design/COMPONENT_INVENTORY.md`, `docs/architecture/PUBLIC_API.md`,
  `docs/design/ASYNC_FEEDBACK.md`
- record and `CHANGELOG.md`

## 18. Public API and Contract Changes

Add public `AsyncSelect` component and exported prop/option/page/request/render
state types. No existing public API changes.

## 19. Dependencies

None.

## 20. Data and State Changes

No persistence or application data. Component-local selection, search, page,
options, loading/error state, and active option state only.

## 21. Security Considerations

No network ownership inside the component; consumer callback controls requests.
No unsafe HTML rendering; option content is React nodes.

## 22. Performance Considerations

Configurable debounce reduces request frequency; abort signals cancel
superseded requests; duplicate scroll requests are guarded; option lists are
deduplicated by value; scroll handler is passive through React `onScroll`.

## 23. Accessibility Considerations

Search input provides accessible name/placeholder and combobox semantics with
`aria-controls`, `aria-expanded`, `aria-activedescendant`, and
`aria-autocomplete="list"`. Options use role=option with accessible labels,
selected/disabled states; keyboard arrows/Home/End/Enter/Escape work; focus
returns to trigger on close; loading/empty/error statuses use appropriate live
semantics; interactive targets use existing component sizing.

## 24. Internationalization Considerations

All visible text (labels, placeholders, messages, retry label) comes from
caller-provided props with overridable defaults (consistent with existing Nex
UI components). No product-specific translations or namespace keys.

## 25. Theme and UI/UX Considerations

Uses semantic surface/border/text/input/accent/danger/focus tokens and shared
radius/spacing/typography/motion tokens; anchored popover inherits theme/motion
scope; light/dark parity and reduced motion are preserved. Styling follows
Resend-inspired restraint: neutral surfaces, subtle border, compact row
padding, no decorative shadows/gradients.

## 26. Error Handling

`loadOptions` rejection displays a localized error state with retry. Initial
error shows retry for page 1; pagination error keeps loaded options and offers
retry for the next page. Stale/aborted requests never set error or data state.

## 27. Edge Cases

- Search changes while page load is pending abort/ignore stale results and
  reset page to 1.
- Scroll near bottom while loading or when no more pages ignores duplicate
  requests.
- Empty pages with `page < totalPages` do not loop infinitely.
- Selected value absent from current page retains cached/`selectedOption`
  display; externally changing value updates fallback.
- Disabled options skipped by keyboard; disabled component prevents opening.
- Unmount/close aborts pending requests and clears transient search state.
- Rapid typing with debounceMs=0 or custom values behaves predictably.

## 28. Unit Testing Strategy

Focused React Testing Library tests with controlled `loadOptions` promises and
fake timers: load on open, debounce timing, search reset/page request params,
scroll load-more with geometry, duplicate guard, stale response ordering,
selected option preservation, skeleton/empty/error/retry handlers, keyboard
navigation/selection/escape/focus, custom renderOption, disabled/invalid
trigger, and accessibility attributes. No browser/E2E tests.

## 29. Actual Unit Test Results

To be recorded after execution.

## 30. Quality Gate Results

To be recorded after execution.

## 31. Migration and Compatibility

Additive public component; no existing API changes. Consumers opt in with their
own async loader. New types are additive exports.

## 32. Rollback Strategy

Revert component/CSS/tests/showcase/docs/exports/record/changelog; no data or
API migration.

## 33. Risks and Mitigations

- Risk of stale data after rapid search: generation guard + abort signal.
- Risk of duplicate pagination requests: loading ref guard + near-bottom
  threshold + status check.
- Risk of focus/keyboard mismatch: follow existing CommandSearch/Select active
  descendant patterns and test focus/selection.
- Risk of documentation coverage failure: add complete documentation entry and
  run `docs:components:write`/check.
- Risk of visual/theme defects: token-only CSS, story examples, Stylelint/theme
  checks; record manual visual limitation.

## 34. Known Limitations

Rendered geometry, placement, scroll feel, visual hierarchy and both themes
require manual browser inspection; unavailable in this headless session.
Automated unit tests cannot prove visual quality. Consumer callback owns
network/caching semantics.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-26: Audit completed; record created; implementation not started.

## 37. Related Resources

- [Select](./0005-controlled-data-table-and-filter-primitives.md)
- [MultiSelect](./0007-multi-select.md)
- [Visual identity](../design/VISUAL_IDENTITY.md)
- [Async feedback](../design/ASYNC_FEEDBACK.md)
- [Accessibility visual quality skill](../../.github/skills/accessibility-visual-quality/SKILL.md)

## 38. Final Outcome

Pending implementation.

## 39. Validation Plan

Run focused tests:
`pnpm exec vitest run src/components/inputs/async-select.test.tsx src/showcase/showcase.test.tsx`.
Run `pnpm lint:styles`, `pnpm check:theme`, `pnpm docs:check`,
`pnpm typecheck`, touched-file Prettier, and `pnpm quality`. Confirm generated
component reference is current, no NexSignVault/HTTP/MSW dependency exists in
the component, and no raw spacing/color/typography values are present. Manually
inspect AsyncSelect in light/dark themes, wide/narrow containers, keyboard and
loading/error/empty states if browser inspection is available; otherwise
record `Visual gate: NOT VERIFIED — browser inspection unavailable` and list
uninspected states. Update sections 29/30 and changelog with actual results.
