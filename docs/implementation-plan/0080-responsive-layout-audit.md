---
id: IMP-0080
title: "Responsive layout audit"
repository: nex-ui
area: "responsive-layout-audit"
type: "governance"
status: IN_PROGRESS
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations: []
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0080 — Responsive layout audit

## 1. Executive Summary

Execute the responsive design and visual-quality skills across Nex UI: inspect every component and showcase page at mobile, tablet, laptop and desktop widths; correct squeezed controls, page overflow, missing padding, misalignment, oversized mobile actions, wrapping, navigation and overlay positioning, pagination usability and clipped content; strengthen responsive documentation, skills and reliable automated enforcement; validate with manual visual inspection and unit tests only; run all applicable lint and quality gates.

## 2. Background and Context

Nex UI owns generic responsive primitives, container-aware layouts, overlay geometry, tables and pagination. Its design governance docs define responsive policy and measurable standards, and prior audits (docs/design/RESPONSIVE_AUDIT.md, IMP-0008/0011/0013) recorded partial responsive review with many viewport states still unverified.

## 3. Problem Statement

Components and showcase pages can pass jsdom unit tests while breaking at narrow widths: squeezed controls, overflow, inconsistent padding, misaligned columns, oversized actions, poor overlay placement, clipped content and unusable pagination.

## 4. Motivation

A reusable component library must behave predictably across container and viewport widths so consumers do not need per-page responsive workarounds.

## 5. Objectives

Create and validate this record and changelog; execute responsive/design skills; inventory every component and showcase page; inspect representative mobile/tablet/laptop/desktop viewports in the running showcase; implement reusable fixes in Nex UI; enforce table alignment/min widths/cell padding/scrolling and responsive pagination; improve skills and automated enforcement; add/update unit tests; run lint and quality gates.

## 6. Non-Objectives

No browser automation suites or E2E tests; no product-specific logic; no copying of other product interfaces; no Git mutation; no weakening of existing checks or accessibility.

## 7. Requirements

Follow the numbered plan and validation plan; use semantic tokens only; preserve light/dark themes and accessibility; inspect every showcase page and component at representative widths; fix root causes in shared components; document real visual evidence; add unit tests for changed behavior and enforcement.

## 8. Acceptance Criteria

Every component and showcase page is inspected at representative widths with recorded evidence; confirmed responsive defects are corrected; table alignment/min-widths/cell padding/scrolling/pagination requirements are verified; unit tests, lint, typecheck, coverage, docs/design checks, build, package and consumer validation pass; records and changelog finalized.

## 9. Existing Implementation Analysis

Nex UI already has container-query/ResizeObserver behavior in DataTable, Pagination, PageHeader, Select, Popover/FloatingLayer, Dialog and shared CSS, plus padding/density/typography standards tests and a responsive policy document. The existing responsive audit doc lists many components as source-reviewed only and viewport/geometry pending.

## 10. Impact Analysis

Affected areas include component CSS and layout logic, showcase page layout/responsive CSS, design docs/skills, responsive/padding/design test suites and quality gates.

## 11. Architecture and Design

Keep responsive behavior reusable and container-aware inside Nex UI primitives; consumer pages compose them without local geometry overrides. Use existing responsive thresholds and tokens rather than viewport-specific hacks.

## 12. Alternatives Considered

Page-level CSS workarounds were rejected in favor of root fixes in shared components. Adding E2E/visual-regression tooling was rejected by the objective.

## 13. Technical Decisions

Use semantic tokens, container queries/ResizeObserver where already established, CSS min-width-safe layout, and static/unit validation for reliable rules only; record manual viewport evidence honestly.

## 14. Implementation Strategy

Create/validate records; load skills and responsive policy; inventory showcase pages/components; run showcase and inspect viewports; prioritize defects; implement shared fixes; add tests and static enforcement; revalidate visually; run quality gates; finalize records.

## 15. Atomic Commit Plan

Human commits required (runtime prohibits Git mutation): records, shared component responsive fixes, showcase responsive fixes, docs/skills/validation updates, tests.

## 16. Detailed Implementation

Pending implementation.

## 17. Affected Files and Modules

src/components/** (CSS and logic), src/styles.css, showcase/src/** (layout/docs CSS), docs/design/RESPONSIVE_AUDIT.md, RESPONSIVE_COMPONENTS.md, .github/skills/accessibility-visual-quality, scripts/documentation/validate-design-governance.mjs, tests/_standards_, docs/implementation-plan/0080*, CHANGELOG.md.

## 18. Public API and Contract Changes

Preserve public component APIs; any new responsive prop must be documented and backward compatible.

## 19. Dependencies

Use existing dependencies; no new runtime dependency planned.

## 20. Data and State Changes

None.

## 21. Security Considerations

Preserve safe rendering and existing semantics during layout changes.

## 22. Performance Considerations

Avoid layout thrash and unnecessary observers; preserve bundle size.

## 23. Accessibility Considerations

Preserve 44px targets where practical, focus visibility, keyboard navigation, readable reflow (no loss of content) and semantic native controls.

## 24. Internationalization Considerations

Responsive layouts must tolerate longer localized labels and long content without clipping.

## 25. Theme and UI/UX Considerations

Verify light/dark parity, stable geometry across states, consistent padding, controlled horizontal scrolling for tables, and usable controls at narrow widths.

## 26. Error Handling

Keep validation errors actionable and never suppress findings.

## 27. Edge Cases

320px width, 360/375/390 mobile, 768 tablet, 1024/1280/1440 laptop/desktop, nested containers, long labels, loading/empty/error states, open overlays, pagination at narrow widths.

## 28. Unit Testing Strategy

Add/update unit tests for responsive classes/behaviors (overflow wrappers, alignment, min widths, pagination layout logic) and governance checks; no E2E tests.

## 29. Actual Unit Test Results

Pending execution.

## 30. Quality Gate Results

Pending execution.

## 31. Migration and Compatibility

Visual/layout changes remain compatible with existing consumers and the frozen vendor baseline.

## 32. Rollback Strategy

Revert individual component/showcase responsive changes independently.

## 33. Risks and Mitigations

Risk of overfitting to one viewport: use documented thresholds and multiple widths. Risk of unverified claims: record inspected viewport/theme/states explicitly. Risk of test regressions: run focused tests after each change.

## 34. Known Limitations

Automated checks cannot prove rendered geometry; manual browser inspection is required. NexSignVault consumption is limited by the frozen vendor tarball.

## 35. Implementation Deviations

Pending implementation.

## 36. Implementation Progress

2026-12-26: Created implementation plan and changelog entry. Confirmed and fixed the 390px horizontal page overflow on the Button showcase page: `Button` now constrains long labels (`max-width: 100%`, `overflow-wrap: anywhere`, `white-space: normal`, min-width-safe content/label wrappers) and `.showcaseRow` is min-width-safe. Added regression test `tests/button-label-wrapping.test.ts`. Fresh Playwright check at 390px after the fix reported `documentElement.scrollWidth=390` and `clientWidth=390` (long label wrapped to 308px inside the 342px preview). Broader responsive audit across all components and viewports remains in progress.

- 2026-12-26 reconciliation (IMP-0085): classified IMP-0080 as IN_PROGRESS. Reconciled as IN_PROGRESS (IMP-0085): the confirmed Button-page 390px horizontal overflow is fixed and regression tested; the complete responsive matrix across every component, overlay, table and viewport remains outstanding.

## 37. Related Resources

docs/design/RESPONSIVE_COMPONENTS.md, docs/design/RESPONSIVE_AUDIT.md, docs/design/COMPOSITION_PATTERNS.md, .github/skills/accessibility-visual-quality/SKILL.md, showcase/src/**.

## 38. Final Outcome

Reconciled as IN_PROGRESS (IMP-0085): the confirmed Button-page 390px horizontal overflow is fixed and regression tested; the complete responsive matrix across every component, overlay, table and viewport remains outstanding.

## 39. Validation Plan

Validate record/changelog before edits. Execute responsive/design skills; inspect every showcase page at 320/375/768/1024/1440 widths in light and dark where practical; run canonical commands `pnpm design:check`, `pnpm lint:styles`, `pnpm docs:check`, `pnpm check:theme`, `pnpm lint`, `pnpm typecheck`, `pnpm test:coverage`, `pnpm format:check`, `pnpm showcase:build`, `pnpm build`, `pnpm package:verify`, `pnpm verify:consumer`, `pnpm quality`. Record exact command outputs and viewport evidence in sections 29-30 before completion.
