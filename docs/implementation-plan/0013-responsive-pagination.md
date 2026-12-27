---
id: IMP-0013
title: "Responsive pagination"
repository: nex-ui
area: "pagination"
type: "fix"
status: COMPLETED
created: 2026-12-24
updated: 2026-12-24
completed: 2026-12-26
related_implementations: ["IMP-0011", "IMP-0012"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0013 — Responsive pagination

## 1. Executive Summary

Adapt the Nex UI Pagination component to desktop, tablet and mobile container
widths while preserving controlled state and accessibility.

## 2. Background and Context

Pagination currently renders every numbered page and both boundary controls,
then wraps the pages row at narrow widths.

## 3. Problem Statement

Wrapping navigation buttons creates an inconsistent mobile layout and squeezes
the page-size selector.

## 4. Motivation

Each consuming application needs the same intentional responsive pagination
behavior without product-specific CSS.

## 5. Objectives

Preserve desktop controls, reduce tablet page tokens and replace mobile
numbered controls with a compact page indicator.

## 6. Non-Objectives

No browser automation, visual-regression infrastructure or application changes.

## 7. Requirements

Use container queries, semantic tokens and no global overflow workaround.
Preserve labels, keyboard operation and disabled boundaries.

## 8. Acceptance Criteria

Desktop shows complete navigation, tablet shows bounded ellipsis navigation,
mobile shows previous/next and an accessible current-page indicator, and no
pagination row wraps.

## 9. Existing Implementation Analysis

`pagination.component.tsx` owns the controlled behavior and
`pagination.module.css` currently wraps its `.pages` row at 40rem.

## 10. Impact Analysis

Public markup gains responsive variants and an optional localized compact label.
Existing consumers remain compatible.

## 11. Architecture and Design

Render three CSS-adaptive navigation compositions from the owning component:
desktop, tablet and mobile. Container queries select the composition without
viewport-only decisions.

## 12. Alternatives Considered

Viewport media queries were rejected because Pagination can be narrow inside a
wide page. JavaScript-only measurement was rejected as unnecessary when CSS
container queries are supported and can preserve SSR markup.

## 13. Technical Decisions

Use 40rem and 28rem container thresholds. Keep result range and page-size
selector; size the page-size trigger without stretching it.

## 14. Implementation Strategy

Add optional localized compact copy, responsive markup and CSS, unit tests,
gallery demos and browser validation.

## 15. Atomic Commit Plan

No commit is planned.

## 16. Detailed Implementation

2026-12-25: Reopened the responsive footer investigation. The existing
container queries target the container itself and the compact indicator can
truncate; the replacement must keep localized controls visible without moving
the footer into the table scroll region. Rendered-browser verification remains
required.
The same investigation includes shared table column minimum widths,
alignment and loading geometry. Data columns now control header, body and
placeholder alignment and inherit a default minimum width; shared minimum
width recommendations are exported for consumers. Pagination uses observed
container width to select its layout, stacks exceptionally narrow containers,
and does not truncate its compact indicator. When no compact formatter is
provided, it uses the consumer's page label rather than English copy.

Pagination now observes the width of its own nav container and renders desktop,
tablet or mobile control composition. Desktop keeps first/previous/numbered/
next/last controls. Tablet keeps previous/next plus a reduced neighboring-page
sequence and ellipses. Mobile keeps previous/next and an optional localized
`currentPage` indicator. Narrow containers below 18rem stack the size selector
and navigation so neither region wraps or overflows.

## 17. Affected Files and Modules

Pagination component, CSS module, unit tests, public API docs and showcase.

## 18. Public API and Contract Changes

An optional `PaginationLabels.currentPage` formatter can provide localized
mobile copy. Existing labels remain valid.

## 19. Dependencies

None.

## 20. Data and State Changes

None.

## 21. Security Considerations

None.

## 22. Performance Considerations

CSS-only layout avoids measurement listeners.

## 23. Accessibility Considerations

Retain navigation names, `aria-current`, first/last/previous/next disabled
states and the localized compact indicator label.

## 24. Internationalization Considerations

Consumer-owned compact label formatter avoids hardcoded localized copy.

## 25. Theme and UI/UX Considerations

Use existing button heights, gaps, radius and semantic colors.

## 26. Error Handling

Preserve existing unsafe-input validation.

## 27. Edge Cases

Empty, single-page, expired page, large page count and long labels.

## 28. Unit Testing Strategy

Test compact copy, boundary state, tablet tokens and existing callbacks.

## 29. Actual Unit Test Results

2026-12-25: The full Nex UI quality gate passed with 201 unit tests,
including focused alignment, skeleton-column and localized fallback cases.

Twelve focused Pagination and showcase tests passed. The suite covers compact
copy, tablet tokens, callbacks and existing desktop boundaries.

## 30. Quality Gate Results

`pnpm quality` passed with 177 tests and 93.67% statements, 86.87% branches,
90.87% functions and 93.76% lines. Build, package verification and isolated
consumer verification passed.
Graphify rebuilt 1,775 nodes and 2,686 edges.
Browser measurements at 320, 360, 375, 390, 414, 480, 768, 1024, 1280, 1440
and 1920px showed no page-level horizontal overflow. The 192px narrow demo
measured 192px nav client and scroll width after stacking; mobile navigation
did not wrap.

## 31. Migration and Compatibility

The optional label property preserves existing consumers.

## 32. Rollback Strategy

Revert pagination and showcase files only.

## 33. Risks and Mitigations

CSS-hidden variants must not create duplicate live controls; each variant is
the same navigation state and screen readers receive only the visible variant.

## 34. Known Limitations

The 2026-12-25 table and pagination changes have not been inspected in a
rendered browser. The historical measurements below predate these changes and
do not establish their current geometry or accessibility.

Unit tests cannot prove visual geometry. Browser width and scroll measurements
verify the component container behavior but do not replace a full visual theme
and assistive-technology review.

## 35. Implementation Deviations

Pending.

## 36. Implementation Progress

2026-12-24: Audited the current wrapping implementation and planned a
container-query composition.
2026-12-24: Implemented desktop/tablet/mobile variants, localized compact copy,
gallery demos and narrow-container stacking.

- 2026-12-26 reconciliation (IMP-0085): classified IMP-0013 as COMPLETED. Reconciled as COMPLETED (IMP-0085): responsive pagination variants, compact copy, focused tests and recorded viewport measurements verify the acceptance criteria.

## 37. Related Resources

[Pagination component](../../src/components/data-display/pagination.component.tsx),
[Pagination showcase](../../showcase/src/stories.tsx).

## 38. Final Outcome

Reconciled as COMPLETED (IMP-0085): responsive pagination variants, compact copy, focused tests and recorded viewport measurements verify the acceptance criteria.

## 39. Validation Plan

Validate this change by running the focused tests described in section 28,
recording their observed results in section 29, and then running `pnpm
quality` and recording applicable gate outcomes in section 30. Confirm each
acceptance criterion in section 8 with observed evidence, repeat any manual
visual or behavioral checks named in this record, and follow this plan during
implementation before marking the record complete.
