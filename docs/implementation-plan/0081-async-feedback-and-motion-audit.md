---
id: IMP-0081
title: "Asynchronous feedback and motion audit"
repository: nex-ui
area: "async-feedback-and-motion-audit"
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

# IMP-0081 — Asynchronous feedback and motion audit

## 1. Executive Summary

Execute the asynchronous feedback, skeleton loading and motion skills across Nex UI: audit every asynchronous operation and interactive component; enforce context-matched skeleton loading where structure is known; eliminate generic stand-in perception and unnecessary standalone spinners; ensure request actions give loading feedback and prevent duplicate submission; validate mutation/refetch states, shared duration/behavior; ensure transitions across dialogs, popovers, menus, toasts, expandable sections and skeleton-to-content respect prefers-reduced-motion; validate splash-screen progress integrity; strengthen skills and automated rules; add unit tests and run applicable quality gates.

## 2. Background and Context

Nex UI owns loading, skeleton composition, progress, spinner, toast, presence/motion, dialog, popover and selection components. Existing design docs define async feedback and motion systems, and prior work added skeleton parity, reduced-motion behavior and motion tokens. Coverage across all async operations and interactive components must be systematically audited.

## 3. Problem Statement

Generic spinner-only states, mismatched skeleton geometry, missing pending feedback, duplicate submissions, unexpected motion, and unreliable reduced-motion fallbacks can silently regress even when components pass basic tests.

## 4. Motivation

Asynchronous UI must be calm, predictable and accessible; matched skeletons and restrained motion preserve perceived performance and layout stability across Nex UI and consumers.

## 5. Objectives

Create and validate this record and changelog; execute async-feedback, skeleton-loading and motion skills; inventory asynchronous operations and interactive components; audit loading/error/empty/success transitions and motion behavior; correct shared behavior in Nex UI; strengthen skills and automated validation; add/update unit tests; run lint and quality gates.

## 6. Non-Objectives

No E2E/browser suites; no product-specific logic; no fabricated progress; no artificially inflated mock latency; no Git mutation; no breaking public API changes or reduced-motion regressions.

## 7. Requirements

Follow the numbered plan and validation plan; use semantic tokens; preserve accessibility and reduced-motion; match skeletons to loaded layout; provide pending feedback and duplicate-submission prevention; ensure mutations/refetch preserve filters/sort/pagination where applicable; validate dialog/popover/menu/toast/navigation transitions; keep splash progress tied to real initialization; keep mock latency realistic; add unit tests and enforcement.

## 8. Acceptance Criteria

Every async operation and interactive component is audited with recorded evidence; confirmed issues are corrected; skeleton parity, loading feedback, duplicate prevention, mutation/refetch visibility, reduced-motion behavior and splash initialization are verified; unit tests, lint, typecheck, coverage, docs/design checks, build, package/consumer validation pass; records and changelog finalized.

## 9. Existing Implementation Analysis

Nex UI already has Skeleton, SkeletonText/List/Grid/Table/Region, Spinner, LoadingState, ProgressBar, CircularProgress, Toast, MotionProvider, MotionPresence, Dialog, Popover, DropdownMenu, CommandSearch, Select/AsyncSelect/MultiSelect and splash components, plus async feedback docs, motion system docs and skeleton/source tests. Compilation of all async surfaces and consumer operations still needs a complete audit.

## 10. Impact Analysis

Affected areas include feedback/loading/skeleton components, overlay/motion components, shared CSS, showcase docs/examples, design docs, skills, validation scripts and tests.

## 11. Architecture and Design

Centralize skeleton parity and async state behavior in Nex UI primitives; keep consumer-owned copy and request lifecycles in applications; use shared motion tokens and MotionPresence with reduced-motion support.

## 12. Alternatives Considered

Continuing with generic spinners and ad hoc loading was rejected because structure is known in most async surfaces. Adding E2E tests was rejected by the objective.

## 13. Technical Decisions

Use existing skeleton composition primitives, progress semantics, motion tokens and reduced-motion CSS; strengthen static/unit checks for measurable rules; record manual visual evidence honestly.

## 14. Implementation Strategy

Create/validate records; execute skills; inventory async operations and interactive components across both repos; inspect implementations and rendered states; prioritize concrete defects; fix shared Nex UI behavior; update docs/skills/enforcement; add tests; run quality gates; finalize.

## 15. Atomic Commit Plan

Human commits required (runtime prohibits Git mutation): records, shared component fixes, showcase/docs changes, skills/enforcement/tests.

## 16. Detailed Implementation

Pending implementation.

## 17. Affected Files and Modules

src/components/feedback/**, src/components/overlays/**, src/components/inputs/**, src/motion/**, src/providers/**, src/styles.css, showcase/src/**, docs/design/ASYNC_FEEDBACK.md, docs/design/MOTION_SYSTEM.md, .github/skills, scripts/documentation/validate-design-governance.mjs, tests, docs/implementation-plan/0081*, CHANGELOG.md.

## 18. Public API and Contract Changes

Preserve existing public props; any new optional props must be documented and backward compatible.

## 19. Dependencies

Use existing dependencies; no new runtime dependency planned.

## 20. Data and State Changes

None.

## 21. Security Considerations

Preserve safe rendering and semantics; no unsafe HTML or diagnostics leakage.

## 22. Performance Considerations

Avoid unnecessary re-renders, timers, observers or animation cost; keep reduced-motion instant.

## 23. Accessibility Considerations

Use status/alert semantics, aria-busy, accessible labels, focus stability, and no color-only feedback; respect prefers-reduced-motion.

## 24. Internationalization Considerations

All labels and messages remain caller-owned/localized; no embedded product strings.

## 25. Theme and UI/UX Considerations

Loading surfaces use neutral tokens, matched geometry across themes, and restrained motion.

## 26. Error Handling

Preserve error visibility and retry paths; never mask failures with indefinite loading.

## 27. Edge Cases

Rapid open/close, interrupted exits, reduced/disabled motion, no motion provider, zero-duration timers, controlled vs uncontrolled open, loading-to-error transitions, stale requests, long labels and nested overlays.

## 28. Unit Testing Strategy

Add/update focused unit tests for pending feedback, duplicate-submission prevention, skeleton parity, timer cleanup, reduced-motion/presence behavior and async transitions; no E2E tests.

## 29. Actual Unit Test Results

Pending execution.

## 30. Quality Gate Results

Pending execution.

## 31. Migration and Compatibility

Preserve existing component contracts and consumer compatibility.

## 32. Rollback Strategy

Revert individual component, docs, or rule changes independently.

## 33. Risks and Mitigations

Risk of visual regression from skeleton changes: run focused tests and check showcase states. Risk of over-animation: enforce reduced-motion. Risk of unverified claims: record inspected states honestly.

## 34. Known Limitations

Perceived motion and smoothness require manual browser inspection; record what was actually verified. NexSignVault vendor baseline may limit adoption of new Nex UI changes.

## 35. Implementation Deviations

Pending implementation.

## 36. Implementation Progress

2026-12-26: Created implementation plan and changelog entry; pending audit and corrections.

- 2026-12-26 reconciliation (IMP-0085): classified IMP-0081 as IN_PROGRESS. Reconciled as IN_PROGRESS (IMP-0085): existing async/motion tests and quality gates pass, but the complete async-operation/interaction audit and recorded reduced-motion/skeleton-parity matrix are not finalized.

## 37. Related Resources

docs/design/ASYNC_FEEDBACK.md, docs/design/MOTION_SYSTEM.md, docs/design/COMPOSITION_PATTERNS.md, .github/skills/motion-system, .github/skills/accessibility-visual-quality, showcase/src/**.

## 38. Final Outcome

Reconciled as IN_PROGRESS (IMP-0085): existing async/motion tests and quality gates pass, but the complete async-operation/interaction audit and recorded reduced-motion/skeleton-parity matrix are not finalized.

## 39. Validation Plan

Validate record/changelog before edits. Execute async feedback, skeleton loading and motion skills; inventory async surfaces and interactive components; run `pnpm design:check`, `pnpm docs:check`, `pnpm lint:styles`, `pnpm check:theme`, `pnpm lint`, `pnpm typecheck`, `pnpm test:coverage`, `pnpm format:check`, `pnpm showcase:build`, `pnpm build`, `pnpm package:verify`, `pnpm verify:consumer`, and full `pnpm quality`. Record exact command results and manual state/motion evidence in sections 29-30 before completion.
