---
id: IMP-0005
title: "Controlled data table and filter primitives"
repository: nex-ui
area: "data-table"
type: "feature"
status: COMPLETED
created: 2026-12-24
updated: 2026-12-24
completed: 2026-12-24
related_implementations:
  - "nexsignvault/frontend:IMP-0006"
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions:
  - "@gabrielalmeidaflores/nex-ui@0.6.0"
---

# IMP-0005 — Controlled data table and filter primitives

## 1. Executive Summary

Add reusable controlled table, pagination, search, and advanced-filter
presentation primitives to Nex UI. Consumers remain responsible for fetching,
filtering, sorting, localizing, and validating their own collection state.

## 2. Background and Context

Nex UI already exposes semantic input groups, an anchored collision-aware
Popover, and a structured SkeletonTable. Its component inventory marks
DataTable as not implemented. NexSignVault currently owns an envelope-specific
table and needs a reusable collection interface.

## 3. Problem Statement

Consumers lack public table and pagination APIs, while the existing envelope
Filters control is coupled to quick-filter selection. Generic behavior should
live in the component package rather than be duplicated in the application.

## 4. Motivation

Controlled primitives let consuming applications render remote collection
state without importing an HTTP client, query cache, domain type, or third-party
table implementation.

## 5. Objectives

- Add a typed semantic DataTable with stable row IDs and controlled sorting.
- Add controlled numbered Pagination, range, and page-size selection.
- Add a generic FilterPopover shell, accessible filter counts and removable
  chips, and a controlled SearchInput.
- Reuse public Popover, CheckboxGroup, Select, Button, IconButton, Spinner,
  and SkeletonTable behavior.
- Include public gallery examples, unit tests, API documentation, inventory
  entries, and graph relationships.

## 6. Non-Objectives

Do not add an external table library, HTTP or caching behavior, domain-specific
filters, client-side sorting or pagination, row selection, a date-picker
system, browser automation, or visual-regression infrastructure.

## 7. Requirements

Keep the API generic, typed, theme-aware, keyboard-operable, and documented.
All query state and localized copy are supplied by consumers. Sorting emits
controlled events and never sorts the current page locally. Motion and overlay
behavior reuse existing Nex UI infrastructure.

## 8. Acceptance Criteria

Consumers can render typed rows, activate only supported sort keys, navigate
numbered pages and page sizes, display loading placeholders, open a filter
dialog anchored to their trigger, compose filter groups, show a distinct active
filter count, remove chips, and render controlled search feedback.

## 9. Existing Implementation Analysis

`src/index.ts` exports Popover, CheckboxGroup, RadioGroup, Select, TextInput,
and SkeletonTable, but no DataTable, Pagination, or SearchInput. The inventory
at `docs/design/COMPONENT_INVENTORY.md` marks DataTable as not implemented.
Popover already owns portal placement, collision handling, dismissal, theme
scope, motion, and focus restoration.

## 10. Impact Analysis

Changes affect public exports, data-display and overlay component modules,
CSS Modules, the standalone showcase, component and API documentation,
inventory/compliance references, unit tests, package version, and the
NexSignVault local package artifact.

## 11. Architecture and Design

DataTable receives rows, columns, stable IDs, optional sort state, and a sort
callback. Pagination receives page, page size, totals, labels, and callbacks.
FilterPopover owns only its generic panel structure and actions; children
compose existing Nex UI controls. SearchInput forwards values and pending
feedback without owning query state.

## 12. Alternatives Considered

TanStack Table and other external table engines add dependencies and public
configuration surface for the current supported behavior. Feature-local
components would duplicate generic semantics and styling. Consumer-composed
native tables would not provide a shared controlled sorting and pagination API.

## 13. Technical Decisions

Use native semantic table markup and typed column renderers, not vendor types.
Keep sorting and pagination entirely controlled. Use the existing Popover for
desktop and narrow layouts, with bounded scrolling and an anchored position.
Use existing selection primitives inside the generic filter content slot rather
than inventing an untyped universal filter engine.

## 14. Implementation Strategy

Implement and test public components in small units; add representative
showcase examples; update exports, inventory, architecture/API guidance,
changelog, and this record; build and pack version 0.6.0; then integrate only
through the NexSignVault public package dependency and validate both quality
pipelines.

## 15. Atomic Commit Plan

Planned boundaries are generic table/sort primitives, filter/search primitives,
and pagination/gallery/package documentation. The Nex UI worktree contains
pre-existing mixed changes, so commits will be made only if the task changes
can be staged without including unrelated work.

## 16. Detailed Implementation

Implemented and exported controlled `DataTable`, `Pagination`,
`FilterPopover`, `FilterCount`, `FilterChip`, `FilterChipGroup`, and
`SearchInput` primitives. The showcase demonstrates the public behaviors, and
the NexSignVault consumer uses the packaged API rather than source imports.

## 17. Affected Files and Modules

Expected areas are `src/components/data-display/`, `src/components/inputs/`,
`src/components/overlays/`, `src/showcase/`, `src/index.ts`,
`docs/design/`, `docs/architecture/`, `docs/implementation-plan/`, and
`CHANGELOG.md`.

## 18. Public API and Contract Changes

New generic DataTable, Pagination, FilterPopover, FilterCount, FilterChip,
FilterChipGroup, and SearchInput APIs are planned. Public declarations will
expose Nex UI-owned types and consumer-rendered React content only.

## 19. Dependencies

No runtime dependency is planned. The implementation uses React and the
existing Nex UI Popover, controls, icons, and feedback components.

## 20. Data and State Changes

Components remain controlled for collection data, sorting, pagination, and
search. FilterPopover supports caller-owned uncommitted draft state through
apply, clear, cancel, and dismissal callbacks.

## 21. Security Considerations

The table renders caller-supplied React nodes and does not execute queries,
construct URLs, or interpret untrusted property paths. Row identifiers are
provided by the consumer.

## 22. Performance Considerations

Rendering is limited to supplied rows and columns. Components do not fetch or
sort records; consumers are expected to supply the requested server page.

## 23. Accessibility Considerations

Preserve semantic table headers, `aria-sort`, named pagination navigation,
current-page indication, accessible labels for icon actions, dialog semantics,
keyboard-operable controls, Popover focus restoration, and consumer-localized
pending announcements.

## 24. Internationalization Considerations

All visible and accessible text is supplied by the consumer. The package does
not add translation keys or locale-specific number/date formatting.

## 25. Theme and UI/UX Considerations

Styles use semantic Nex UI tokens and existing motion behavior. The filter
surface remains anchored, collision-aware, bounded to available viewport space,
and scrollable on narrow screens.

## 26. Error Handling

Callbacks remain caller-owned. Components will not swallow callback exceptions
or convert missing data into success-shaped empty results.

## 27. Edge Cases

Cover empty rows, initial loading, background fetching, zero results, one page,
partial last pages, large page ranges, page-size changes, disabled boundaries,
missing sort state, and popover dismissal.

## 28. Unit Testing Strategy

Use Vitest and jsdom to verify public rendering, sorting events, pagination
boundaries and range labels, page-size changes, filter actions, chip removal,
search forwarding, and accessible semantics. No browser or integration suites
will be added.

## 29. Actual Unit Test Results

Vitest passed all 143 tests across 35 files, including controlled sort events,
page boundaries and navigation, page-size selection, filter actions, chip
removal, search forwarding, and accessible semantics.

## 30. Quality Gate Results

`pnpm quality` passed, including source documentation checks, governance,
ESLint, TypeScript, Stylelint, theme-token and architecture checks, formatting,
build, package verification, and isolated consumer verification. Coverage was
93.62% statements, 93.72% lines, 90.70% functions, and 85.75% branches.

## 31. Migration and Compatibility

New APIs are additive. The package remains independently buildable. NexSignVault
will consume a newly versioned unpublished local artifact through its existing
public package boundary.

## 32. Rollback Strategy

Revert the additive public component and artifact changes through normal
Conventional Commits if integration exposes a regression; do not rewrite shared
history or remove pre-existing work.

## 33. Risks and Mitigations

Risks include excessive public API surface and inaccessible consumer
composition. Mitigate with focused props, existing control composition,
behavior tests, gallery examples, and package-consumer verification.

## 34. Known Limitations

The generic filter panel does not prescribe domain filter schemas or provide a
universal date/range engine. Consumers compose suitable existing controls and
own validation and business semantics.

## 35. Implementation Deviations

The first full quality run found the two focus outlines referencing an
undefined token; both now use the established `--nex-focus-width` token. Unit
coverage also exposed untested first/previous/page-number callbacks, which are
now exercised directly instead of lowering the coverage gate.

## 36. Implementation Progress

- Audited the component inventory and confirmed that DataTable and Pagination
  are not implemented.
- Verified that Popover, CheckboxGroup, Select, TextInput, and SkeletonTable
  provide the reusable foundations.
- Added this record before substantive implementation.
- Implemented, documented, exported, and showcased the controlled collection
  primitives with focused unit tests.
- Built, verified, and packed `@gabrielalmeidaflores/nex-ui@0.6.0` for the
  NexSignVault consumer.
- Passed the complete Nex UI quality pipeline and preserved the configured
  coverage thresholds.

## 37. Related Resources

- `docs/design/COMPONENT_INVENTORY.md`
- `docs/architecture/PUBLIC_API.md`
- `docs/architecture/PACKAGE_ARCHITECTURE.md`
- `nexsignvault/frontend:IMP-0006`

## 38. Final Outcome

Delivered the additive public collection primitives in version 0.6.0. All 143
unit tests pass, the complete quality pipeline passes, and the consumer uses
the verified local package artifact. Function coverage remains above the 90%
threshold without suppressions or exclusions.

## 39. Responsive Pagination Follow-up

A manual gallery review at a 390px viewport found that seven numbered pages
could exceed the viewport and create document-level horizontal scrolling.
Pagination now stacks the page-size selector above its navigation and wraps
page buttons within the available width. The responsive layout was manually
verified at 390px and 1440px with no document-level horizontal overflow.
Pagination's six unit tests and its CSS module lint passed after the change;
no browser automation was added.

## 40. Validation Plan

Validate this change by running the focused tests described in section 28,
recording their observed results in section 29, and then running `pnpm
quality` and recording applicable gate outcomes in section 30. Confirm each
acceptance criterion in section 8 with observed evidence, repeat any manual
visual or behavioral checks named in this record, and follow this plan during
implementation before marking the record complete.
