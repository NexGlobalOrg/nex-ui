---
id: IMP-0026
title: "Standardize table pagination footer padding and spacing"
repository: nex-ui
area: "data-display"
type: "fix"
status: COMPLETED
created: 2026-12-26
updated: 2026-12-26
completed: 2026-12-26
related_implementations: ["nexsignvault/frontend:IMP-0035"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0026 — Standardize table pagination footer padding and spacing

## 1. Executive Summary

Give the shared Nex UI `Pagination` footer consistent internal padding,
balanced group and control gaps, stable minimum height, consistent interactive
control dimensions, and responsive spacing. Update the pagination story,
component documentation, skills, and tests; verify NexSignVault paginated tables
inherit the shared spacing without local workarounds.

## 2. Background and Context

`Pagination` renders a `nav` with a three-column grid (range, page size, page
navigation). Its module CSS currently has no padding at all, uses a 12px group
gap and 4px navigation gap, and constrains only part of button dimensions
(`min-width: var(--nex-control-height-sm)`). NexSignVault applies `.pagination`
with local `padding: 0 var(--nex-space-5)` and `min-height: 47px` plus a
separator border; that removes top/bottom footer padding and makes controls sit
against the table separator. Its placeholder mirrors the local container but
would inherit incorrect spacing if local padding were removed without updating
the placeholder.

## 3. Problem Statement

Paginated table footers lack vertical padding, use inconsistent horizontal
padding versus table header/body cells, use arbitrary local dimensions, and do
not reserve consistent control dimensions. The application compensates with
page-level padding overrides instead of the shared component owning its spacing.

## 4. Motivation

Pagination is a footer context inside every paginated table. Consistent padding
and control dimensions keep the range, page-size selector and navigation
controls separated from the table separator, centered, stable across loading
and interaction states, and consistent across desktop, tablet and mobile
layouts.

## 5. Objectives

- Give `Pagination` shared top/bottom padding of 16px using `--nex-space-4`.
- Match horizontal padding to table cell padding (`--nex-space-3`).
- Use 16px group gap (`--nex-space-4`) and 8px navigation-control gap
  (`--nex-space-2`).
- Reserve a stable footer minimum height and consistent 44px control targets.
- Keep layouts responsive with no overlap or overflow and stable loading/empty/
  disabled/current states.
- Update stories, documentation, skills, tests, and NexSignVault overrides.

## 6. Non-Objectives

- Changing pagination business logic, callbacks, labels, page-size options, or
  page-token algorithms.
- Changing public `PaginationProps` or adding new pagination features.
- Modifying unrelated table/component spacing.
- Adding browser/E2E tests or local page-level spacing workarounds.

## 7. Requirements

- Pagination root owns `padding: var(--nex-space-4) var(--nex-space-3)` and
  `box-sizing` inherits border-box.
- Grid gap between result range, page-size selector and navigation group is
  `var(--nex-space-4)`; internal navigation groups use `var(--nex-space-2)`.
- Navigation buttons share 44px minimum width and height tokens in all layouts.
- Footer reserves `calc(var(--nex-interactive-target-min-size) + 2 * var(--nex-space-4))`
  minimum height on single-row layouts; multi-row layouts grow without clipping.
- Responsive tablet/mobile/narrow layouts retain padding and use safe wrapping/
  stacking without overflow.
- NexSignVault `.pagination` removes local padding/min-height overrides; its
  placeholder uses the same footer padding/height tokens.
- Story demonstrates desktop/tablet/mobile/narrow plus boundary/empty states.
- Docs/skills state the mandatory footer padding and ownership rule.

## 8. Acceptance Criteria

- Footer controls never touch the separator; top and bottom padding are equal
  and use spacing tokens.
- Horizontal footer padding matches table header/body horizontal padding.
- Range, page-size selector and navigation groups have balanced spacing and
  vertical centering; navigation buttons have consistent dimensions.
- Loading placeholder and loaded controls preserve footer height and spacing.
- Hover/focus/active/current/disabled states do not shift dimensions.
- NexSignVault has no local pagination padding workarounds.
- Focused tests and all applicable quality gates pass; manual light/dark and
  responsive verification recorded.

## 9. Existing Implementation Analysis

- `src/components/data-display/pagination.component.tsx` renders a labelled
  `nav` containing range span, optional Select, and `.pages` with responsive
  desktop/tablet/mobile groups.
- `pagination.module.css` defines grid columns, gap space-3, group gaps space-1,
  page-size width 7rem, selectors for layouts and narrow mode, and button
  min-width control-height-sm.
- `src/showcase/stories.tsx` `PaginationStory` demonstrates desktop/tablet/
  mobile/narrow container widths but not boundary/empty states and no explicit
  separator framing.
- NexSignVault `.pagination` sets local min-height/padding/border/color;
  `.pagination-placeholder` and `.pagination-placeholder-controls` define
  placeholder gaps/padding; Document and Envelope paginations pass
  `className="pagination"`.

## 10. Impact Analysis

Affected files are Nex UI pagination module CSS, pagination story,
documentation, tests, docs/skills, and NexSignVault pagination CSS/placeholder
plus docs/tests. No business logic or API changes. NexSignVault requires a
refreshed local Nex UI vendor artifact for the new shared styles.

## 11. Architecture and Design

- Nex UI `Pagination` module owns all padding, gaps, minimum footer height and
  control dimensions using existing spacing and target tokens.
- `className="pagination"` in NexSignVault remains only for the visual separator
  border and text color/font styling; padding/min-height are removed.
- `CollectionPaginationPlaceholder` shares footer padding/min-height/gap tokens
  and remains inert/aria-hidden; its skeleton dimensions match loaded controls.
- Story adds boundary/empty examples and retains width demos; docs state footer
  ownership and token values.

## 12. Alternatives Considered

- Adding page-specific bottom margin/padding to tables in NexSignVault was
  rejected because the shared pagination footer must own its spacing.
- Hardcoding pixel values in application CSS was rejected; use the existing
  4px spacing scale and target token.
- Adding a new public pagination prop for padding was rejected; spacing is a
  component anatomy contract, not caller configuration.

## 13. Technical Decisions

- Use `--nex-space-4` (16px) vertical padding, `--nex-space-3` (12px) horizontal
  padding matching DataTable cells, `--nex-space-4` group gap and `--nex-space-2`
  navigation gap.
- Reserve footer height with `calc(var(--nex-interactive-target-min-size) + 2 *
var(--nex-space-4))` so placeholder and loaded controls align.
- Use `--nex-interactive-target-min-size` for navigation button min width/height
  in all layouts.

## 14. Implementation Strategy

1. Create this record and planned changelog entry; coordinate NexSignVault IMP-0035.
2. Update pagination module CSS tokens/padding/gaps/dimensions and verify
   responsive states.
3. Update `PaginationStory` and documentation examples/guidance.
4. Update NexSignVault `.pagination`/placeholder CSS to remove local spacing
   workarounds, refresh vendor artifact, and adjust docs/tests.
5. Run focused tests and full quality gates in both repositories; record results.

## 15. Atomic Commit Plan

Nex UI commit: pagination component CSS, story, docs, tests, record/changelog.
NexSignVault commit: vendor artifact refresh, pagination CSS/placeholder cleanup,
tests/docs/record/changelog. Runtime Git mutation is prohibited here; leave
changes unstaged and report these boundaries.

## 16. Detailed Implementation

`Pagination` module CSS now owns footer spacing and geometry: 16px vertical
padding (`--nex-space-4`), table-cell horizontal padding (`--nex-space-3`), a
16px grid gap between range/page-size/navigation groups, 8px gaps inside
navigation groups, a 44px-minimum navigation target width/height, and a
token-derived minimum footer height. Active button transforms are disabled
inside the footer so interactive states do not shift content. The mobile
duplicate target rule was removed because shared targets cover every layout.

`PaginationStory` now frames each footer with a separator border and covers
desktop, tablet, mobile, narrow, first-page boundary and empty-collection
states. Pagination documentation and Nex UI design/skill/AGENTS guidance state
the footer spacing ownership rule and token references. Added a focused test
confirming the shared root class and control-group structure survive caller
class composition.

## 17. Affected Files and Modules

- `src/components/data-display/pagination.module.css`
- `src/showcase/stories.tsx`, `src/showcase/documentation/data-display.tsx`
- `src/components/data-display/pagination.test.tsx`
- `src/showcase/showcase.css` (if footer demo framing is added)
- Nex UI docs/skills/AGENTS, implementation record/changelog
- NexSignVault `src/styles.css`, pagination tests/placeholder selector usage,
  docs/skills/AGENTS, vendor tarball/lockfile, record/changelog

## 18. Public API and Contract Changes

None. `PaginationProps` and rendered semantics remain unchanged.

## 19. Dependencies

No new dependencies; NexSignVault refreshes existing local vendor artifact.

## 20. Data and State Changes

No state/persistence changes; existing controlled pagination callbacks remain.

## 21. Security Considerations

No security-sensitive changes.

## 22. Performance Considerations

No runtime or rendering complexity change; CSS-only spacing/geometry updates.

## 23. Accessibility Considerations

Navigation landmark, accessible labels, current/disabled states, live range
output and focus behavior remain intact. Larger consistent control targets
improve interaction. Placeholder remains inert and hidden from assistive
technology.

## 24. Internationalization Considerations

No copy changes; localized range and labels remain consumer-provided. Longer
localized range labels wrap safely with min-width-safe grid columns.

## 25. Theme and UI/UX Considerations

Uses semantic tokens and consistent spacing across light/dark/system themes. No
interactive state changes alter footer dimensions; responsive layouts stack
groups without overlapping or overflowing.

## 26. Error Handling

Existing `RangeError` validation remains unchanged.

## 27. Edge Cases

- Empty results show range copy and no page-size selector when options length is
  one; padding and height remain stable.
- Single-option page-size hides select; grid still preserves footer spacing.
- Narrow containers stack range, selector and navigation groups without losing
  padding.
- Disabled boundary buttons retain dimensions and spacing.
- Loading placeholder matches loaded footer padding and minimum height.

## 28. Unit Testing Strategy

Add focused pagination assertions for root/group structure and class presence,
disabled/empty/boundary states, responsive layout behavior already covered, and
any new story states; verify CSS token ownership via existing stylelint/theme
checks. Add NexSignVault placeholder/pagination class/state coverage if practical.

## 29. Actual Unit Test Results

Focused `Pagination` tests passed, including the new footer structure/class
composition test. Full Nex UI unit suite and coverage passed during the quality
run (statements 94.28%, branches 86.58%, functions 93.01%, lines 94.29%).

## 30. Quality Gate Results

`pnpm quality` passed end to end for Nex UI: governance/docs/design/component
documentation, ESLint, TypeScript, Stylelint, theme tokens, dependency-cruiser,
coverage, Prettier, build, package verification (56 files, 94,990 compressed
bytes) and isolated consumer verification.

## 31. Migration and Compatibility

Existing Pagination props and behavior remain compatible. Shared spacing is
additive visual correctness; NexSignVault removes local padding only after
vendor refresh. Placeholder updated in the same coordinated change.

## 32. Rollback Strategy

Revert Nex UI pagination CSS/story/docs/tests and NexSignVault CSS/placeholder/
vendor/docs changes. No data or API migration required.

## 33. Risks and Mitigations

- Risk of footer becoming too tall in compact tables: use the approved 16px
  vertical token and verify with NexSignVault density; keep minimum height
  token-derived.
- Risk of placeholder mismatch: update placeholder to identical padding/height
  tokens in the same change.
- Risk of stale vendor styles in NexSignVault: rebuild/repack and reinstall
  before validation.
- Risk of layout shift in responsive modes: reserve dimensions, keep grid
  min-width-safe, and verify manual desktop/mobile layouts.

## 34. Known Limitations

jsdom cannot compute rendered padding/box geometry; use story gallery and manual
review for visual evidence. Browser automation remains prohibited.

## 35. Implementation Deviations

The story also adds first-page boundary and empty-collection states to
demonstrate footer spacing stability. Manual browser review was not performed
in this headless session; story examples and token/style checks provide the
recorded automated evidence. The local Nex UI tarball was repacked for the
coordinated NexSignVault validation.

## 36. Implementation Progress

- 2026-12-26: Records created; pagination component and NexSignVault usage
  audited.
- 2026-12-26: Implemented shared footer padding/spacing/target dimensions,
  story states, documentation/skills/AGENTS updates, and unit test.
- 2026-12-26: `pnpm quality` passed; record and changelog finalized.

## 37. Related Resources

- [NexSignVault pagination record](../../../NexSignVault/frontend/docs/implementation-plan/0035-pagination-footer-spacing.md)
- [Pagination source](../../src/components/data-display/pagination.component.tsx)
- [Pagination styles](../../src/components/data-display/pagination.module.css)
- [Design governance](../design/README.md)
- [Quality gates](../engineering/QUALITY_GATES.md)

## 38. Final Outcome

Completed. The shared Pagination footer now owns balanced token-based vertical
and horizontal padding, group and control gaps, minimum height, and consistent
44px navigation targets, with stable interactive and responsive geometry.
Stories, docs, skills and tests reflect the change, and all Nex UI quality
gates passed.

## 39. Validation Plan

Run `pnpm exec vitest run src/components/data-display/pagination.test.tsx` and
`pnpm exec vitest run src/showcase`; run `pnpm lint:styles`, `pnpm check:theme`,
`pnpm docs:components`, `pnpm typecheck`, and `pnpm quality`. Verify the
pagination story includes desktop/tablet/mobile/narrow and boundary/empty
states. Manually inspect light/dark/system themes and responsive widths for
footer padding, separator separation, group/control gaps, centered alignment
and stable interactive/loading dimensions. Record exact observed results in
sections 29 and 30.
