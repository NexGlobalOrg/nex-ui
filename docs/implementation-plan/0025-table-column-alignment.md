---
id: IMP-0025
title: "Enforce consistent table column alignment"
repository: nex-ui
area: "data-display"
type: "fix"
status: PLANNED
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations: ["nexsignvault/frontend:IMP-0034"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0025 — Enforce consistent table column alignment

## 1. Executive Summary

Make one column alignment configuration in `DataTable` and `SkeletonTable`
authoritative for the header, every body cell, composite cell content, sortable
controls, and loading placeholders. Fix sortable header alignment and icon
spacing, expose typed semantic alignment defaults, align cell padding across
header/body/loading states, and update table documentation, stories, skills, and
tests.

## 2. Background and Context

`DataTableColumn` and `SkeletonTableColumn` already declare an optional
`alignment: "left" | "center" | "right"`. `DataTable` applies it to the `th`
and `td` inline `text-align` styles, to `cellContent` data attributes, and
passes the real column alignment into `SkeletonTableBody` for loading rows.
However, the sortable header renders a `Button` whose base `.button` rule sets
`justify-content: center`, and `.sortButton` sets `padding: 0`; the sort icon
is positioned absolutely outside the button flow. Consequently sortable header
content is centered regardless of column alignment, the label sits against the
button background edge, and the icon is visually detached. NexSignVault tables
also contain application-level composition rules that can override cell padding
or make controls fill the cell and ignore the column alignment.

## 3. Problem Statement

Table headers and their corresponding cells can disagree horizontally:

- Sortable header buttons center content regardless of `alignment`.
- Sortable icons are absolutely positioned outside the interactive area.
- Sortable header padding and non-sortable header padding differ.
- Composite cells with nested elements that stretch or apply their own flex
  alignment can ignore the column configuration.
- NexSignVault tables override padding and action-cell alignment instead of
  following the shared DataTable contract.
- There is no centralized semantic alignment default for numeric, status, date,
  and action columns.

## 4. Motivation

Tables are the primary listing surface in NexSignVault. Consistent header and
cell alignment, stable interactive geometry, and aligned skeletons make records
easier to scan and prevent the shared table primitive from appearing unreliable.
The design system should own the rule once instead of each screen compensating.

## 5. Objectives

- Preserve one authoritative `alignment` field per column and make it control
  header, body, loading skeleton, and sortable controls.
- Add typed semantic alignment defaults for common column responsibilities.
- Fix sortable header layout so label and icon form one aligned, stable group
  that fills the interactive cell area.
- Standardize table header/body padding tokens across loaded and loading states.
- Ensure composite cells align as a group unless the column configuration
  explicitly requests another alignment.
- Update NexSignVault tables to use shared alignment constants and remove
  alignment/padding overrides that conflict with DataTable.
- Update stories, documentation, skills, governance, and focused tests.

## 6. Non-Objectives

- Changing business logic, filters, sorting behavior, pagination, or routing.
- Adding new table features such as column resizing or row selection.
- Redesigning unrelated components or page layouts.
- Adding browser, E2E, or visual-regression test infrastructure.
- Changing public component APIs beyond additive exported alignment types/constants.

## 7. Requirements

- Every column uses a single `alignment` configuration shared by heading, body
  cells, sortable wrapper, and skeleton placeholders.
- Default alignment remains left unless configured otherwise.
- Semantic conventions are documented and exported: text/date/person/resource
  left, numeric right, status/action/selection center.
- Header and cell horizontal padding use the same spacing tokens; sortable
  buttons occupy the full header cell with cell padding and in-flow icon gap.
- Sort icon width is reserved so sorted state changes do not shift content.
- Interactive states do not alter content position or dimensions; table sort
  controls do not apply active transform scaling.
- Composite cell wrappers do not stretch or force alignment that contradicts the
  column configuration.
- Loading skeletons inherit real column alignment, padding, and geometry.
- Existing public DataTable/XTable tests, stories, docs, and package gates pass.

## 8. Acceptance Criteria

- Left, center, and right columns render matching header and body alignment,
  including sortable headers and loading rows.
- Sortable label and icon are one aligned group with consistent gap; icon state
  changes do not shift the label.
- No content touches cell/button boundaries; header and cell padding match.
- Composite cells (badge, avatar/name, button, menu, numeric, date) align as a
  group with their header.
- NexSignVault tables use shared alignment defaults and no conflicting
  page-level alignment/padding overrides remain.
- Stories/docs/skills state the mandatory alignment rule with correct and
  incorrect examples.
- Focused tests and all applicable quality gates pass.

## 9. Existing Implementation Analysis

- `DataTableColumn.alignment` lives in `data-table.component.tsx`; `th` and `td`
  set inline `textAlign`, body content uses `.cellContent[data-alignment]`,
  and loading maps real column alignment onto `SkeletonTableBody` columns.
- `DataTable` sortable headers render `Button.sortButton` with
  `contentLayout="custom"`; `.sortButton` sets `padding: 0`, while `.button`
  supplies `justify-content: center`. `.sortIndicator` uses absolute
  positioning with `inset-inline-start: calc(100% + var(--nex-space-1))`.
- `SkeletonTableColumn.alignment` controls standalone skeleton headers and
  `.tableCell[data-alignment]`; `DataTable` loading overlays real alignment.
- `src/components/data-display/data-table.test.tsx` asserts header/cell
  alignment, sort focus retention, and skeleton alignment.
- NexSignVault uses `DataTable` in Contact, Template, Document, and Envelope
  tables; action columns are explicitly right aligned, status columns default
  left, size is right, dates left; `.envelope-table` and `.entity-listing-table`
  override cell padding; `.document-cell-button` uses `width: 100%` and
  `.document-file-button` uses its own inline padding.

## 10. Impact Analysis

Changes are limited to Nex UI data-display/skeleton table CSS, component
attributes/types, layout constants, stories, documentation, tests, and
NexSignVault table column definitions plus table-related CSS. No business logic
or data flow changes. NexSignVault must consume a newly packed local Nex UI
artifact for integration validation.

## 11. Architecture and Design

- `DataTableAlignment` is defined in `data-table-layout.ts` and shared by
  `DataTableColumn` and `SkeletonTableColumn`.
- `dataTableColumnAlignments` exports semantic defaults keyed by column
  responsibility alongside `dataTableColumnMinWidths`.
- `DataTable` computes `alignment = column.alignment ?? "left"` once per column
  and applies it to the heading/body, data attributes, sorting button wrapper,
  and loading columns.
- Sortable headers add a `sortableCell` class to the header; `.table th.sortableCell`
  has zero padding and contains a full-width sort button with token padding.
  Alignment is selected through `th[data-alignment]` rules; the indicator stays
  in flex flow with reserved width and token gap.
- `SkeletonTableBody` and `SkeletonTable` use the same alignment data attributes
  and cell padding tokens.
- NexSignVault imports the shared alignment constants and removes CSS that
  overrides DataTable cell padding or forces composite controls to stretch.

## 12. Alternatives Considered

- Duplicating alignment on a separate header prop was rejected because it
  creates conflicting sources of truth.
- Inferring alignment from cell content at runtime was rejected as unreliable
  and not type-safe.
- Keeping page-specific CSS overrides for action columns was rejected because
  it hides the shared contract and fails on composite cells.
- Using absolute positioning for sort icons was rejected because it disconnects
  the icon from hover/focus/alignment and makes state geometry fragile.

## 13. Technical Decisions

- Keep `alignment` optional with default `left` for compatibility while adding
  typed semantic constants and requiring explicit configuration for numeric,
  status, and action columns in NexSignVault.
- Use CSS data attributes on `th`/`td` and existing `cellContent` for alignment
  hooks instead of component-specific classes for every alignment.
- Reserve sort indicator width in flow to guarantee state stability without
  absolute positioning.
- Remove NexSignVault padding/width overrides that conflict with shared table
  anatomy; retain only intentional table density selectors that apply equally to
  headers and cells.

## 14. Implementation Strategy

1. Create this record and the planned changelog entry; create the matching
   NexSignVault record.
2. Add alignment type/constants and update DataTable and SkeletonTable markup.
3. Rewrite table CSS spacing/alignment and sortable header layout.
4. Update stories and component documentation for alignment examples.
5. Update NexSignVault column configs and CSS overrides; rebuild/repack Nex UI
   and refresh the vendor artifact for NexSignVault.
6. Add/update focused tests and docs/skills; run both repositories' gates.

## 15. Atomic Commit Plan

Commit 1 (Nex UI): alignment type/constants, DataTable/SkeletonTable markup/CSS,
stories, docs, and tests. Commit 2 (NexSignVault): vendor artifact refresh,
column alignment constants, CSS override removal, docs/skills/tests. If runtime
Git mutation is prohibited, leave changes unstaged and report these boundaries.

## 16. Detailed Implementation

Planned; record verified outcomes after implementation.

## 17. Affected Files and Modules

- `src/components/data-display/data-table-layout.ts` (alignment type/constants)
- `src/components/data-display/data-table.component.tsx`
- `src/components/data-display/data-table.module.css`
- `src/components/feedback/skeleton-composition.component.tsx`
- `src/components/feedback/skeleton-composition.module.css`
- `src/showcase/stories.tsx`, `src/showcase/documentation/data-display.tsx`
- `src/components/data-display/data-table.test.tsx`, `components.test.tsx`
- `src/index.ts` exports
- `docs/design/COMPOSITION_PATTERNS.md`, `RESPONSIVE_COMPONENTS.md`,
  `AGENTS.md`, skills
- Nex UI record/changelog and NexSignVault record/changelog/vendor artifact

## 18. Public API and Contract Changes

Additive only: export `DataTableAlignment` type and
`dataTableColumnAlignments` constant. Existing `DataTableColumn.alignment`
behavior and props remain compatible.

## 19. Dependencies

No new dependencies.

## 20. Data and State Changes

No persistence or business state changes. Table alignment is derived once from
column configuration.

## 21. Security Considerations

No security-sensitive behavior.

## 22. Performance Considerations

No runtime complexity change; alignment is computed per column during render.

## 23. Accessibility Considerations

Sortable controls remain native buttons with accessible names; header/cell
semantics stay table semantics; focus order and aria-sort behavior remain
intact. Consistent alignment reduces visual/cognitive mismatches.

## 24. Internationalization Considerations

No translation changes; headers continue using localized caller text and
alignment is locale-neutral. Long localized labels are exercised in docs and
tests.

## 25. Theme and UI/UX Considerations

Alignment and padding use semantic spacing tokens; interactive backgrounds and
focus rings do not affect layout. Light/dark/system and narrow container
behavior remain supported.

## 26. Error Handling

No new error paths; missing columns continue the existing RangeError contract.

## 27. Edge Cases

- Hidden action headers with visually hidden text still align with their action
  cells.
- Composite cells with nested flex/controls align as one group; width-stretching
  children are removed from NexSignVault table CSS.
- Sort state transitions keep reserved indicator width.
- Loading columns inherit real column alignment even if skeleton metadata
  differs.
- Right-aligned columns with sortable headers place the icon and label together
  on the right.

## 28. Unit Testing Strategy

Extend DataTable tests for header/body/data-alignment attributes, sortable
button data-alignment and in-flow indicator, default left alignment, explicit
overrides, composite renderers, loading skeleton alignment, and sorted-state
structure stability. Add export/type usage test via TypeScript build and
NexSignVault table tests where alignment constants are consumed.

## 29. Actual Unit Test Results

To be recorded after execution.

## 30. Quality Gate Results

To be recorded after execution.

## 31. Migration and Compatibility

Existing optional alignment remains compatible; new constants are additive.
NexSignVault consumes updated vendor tarball and shared constants. No consumer
migration break.

## 32. Rollback Strategy

Revert Nex UI table/CSS/story/docs/test changes and NexSignVault column/CSS
updates; repack previous vendor tarball if rollback is needed.

## 33. Risks and Mitigations

- Risk of sortable header height/padding regressions: assert header height/CSS
  tokens and manually verify in gallery.
- Risk of NexSignVault density changes from padding override removal: keep
  compact density selectors only when they apply equally to header and cells.
- Risk of stale vendor artifact: rebuild, repack, and reinstall before
  NexSignVault validation.
- Risk of tests relying on style strings: update to assert data attributes and
  shared alignment contract instead of brittle inline style details only.

## 34. Known Limitations

Unit tests in jsdom cannot prove computed layout geometry; use the gallery and
manual light/dark desktop/mobile review for rendered evidence. Browser
automation remains prohibited.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-26: Records created; table architecture and NexSignVault usage audited;
  implementation not started.

## 37. Related Resources

- [NexSignVault table alignment record](../../../NexSignVault/frontend/docs/implementation-plan/0034-table-column-alignment.md)
- [Quality gates](../engineering/QUALITY_GATES.md)
- [Design governance](../design/README.md)
- [DataTable source](../../src/components/data-display/data-table.component.tsx)
- [DataTable styles](../../src/components/data-display/data-table.module.css)

## 38. Final Outcome

Pending implementation.

## 39. Validation Plan

Run focused tests: `pnpm exec vitest run src/components/data-display` and
`pnpm exec vitest run src/showcase`. Run `pnpm docs:components`,
`pnpm check:theme`, `pnpm lint:styles`, `pnpm typecheck`, and `pnpm quality`.
Verify story/documentation examples for left, center, right, mixed, composite,
sortable, and loading columns. Manually inspect light/dark/system themes and
desktop/mobile widths for stable header/cell alignment and no interactive
displacement. After validation, update sections 29 and 30 with exact observed
results and record limitations honestly.
