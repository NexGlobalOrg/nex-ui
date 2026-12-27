---
id: IMP-0069
title: "Quality pipeline execution graph consolidation"
repository: nex-ui
area: "engineering-tooling"
type: "tooling"
status: COMPLETED
created: 2026-12-26
updated: 2026-12-26
completed: 2026-12-26
related_implementations: ["IMP-0068"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0069 — Quality pipeline execution graph consolidation

## 1. Executive Summary

Remove the duplicate documentation check from the Nex UI quality pipeline and pre-commit hook while preserving the canonical lint and documentation enforcement.

## 2. Background and Context

`quality` runs `pnpm lint`, which already invokes `docs:check`, and then invokes `pnpm docs:check` again. The pre-commit hook also calls `lint` followed by `docs:check`.

## 3. Problem Statement

The repeated documentation check wastes pipeline and hook time without increasing enforcement.

## 4. Motivation

Keep every quality gate while making developer and CI execution graphs non-redundant.

## 5. Objectives

Keep `lint` as the single owner of documentation validation in `quality` and pre-commit; preserve standalone `docs:check`; verify full quality.

## 6. Non-Objectives

Do not remove documentation checks, ESLint, tests, package verification, or release gates.

## 7. Requirements

`quality` must still execute `docs:check` through `lint`; standalone commands remain available; hook behavior remains equivalent.

## 8. Acceptance Criteria

No duplicate `docs:check` invocation in `quality` or pre-commit; `pnpm quality` passes; implementation governance passes.

## 9. Existing Implementation Analysis

`package.json` `lint` runs `lint:governance`, `docs:check`, and ESLint; `quality` repeats `docs:check`; `.husky/pre-commit` repeats it after `lint`.

## 10. Impact Analysis

Affects `package.json`, `.husky/pre-commit`, this record, and `CHANGELOG.md` only.

## 11. Architecture and Design

Treat `lint` as the composition point for lint and documentation gates; call `docs:check` only when used directly.

## 12. Alternatives Considered

Removing `docs:check` from `lint` was rejected because developer `pnpm lint` must retain documentation enforcement.

## 13. Technical Decisions

Remove duplicate invocations only; do not alter gate contents.

## 14. Implementation Strategy

Record plan/changelog, update package and hook, run governance validation and timed full quality.

## 15. Atomic Commit Plan

No staging or commits in runtime; leave package and hook changes unstaged.

## 16. Detailed Implementation

Remove the second `pnpm docs:check` from `quality` and the duplicate `pnpm docs:check` from `.husky/pre-commit`.

## 17. Affected Files and Modules

`package.json`, `.husky/pre-commit`, implementation record, changelog.

## 18. Public API and Contract Changes

None.

## 19. Dependencies

No dependency changes.

## 20. Data and State Changes

None.

## 21. Security Considerations

No security gate changes.

## 22. Performance Considerations

One full documentation check is removed from quality and pre-commit.

## 23. Accessibility Considerations

Documentation design and accessibility checks remain enforced through `lint` and `docs:check`.

## 24. Internationalization Considerations

None.

## 25. Theme and UI/UX Considerations

Design and documentation checks remain enabled.

## 26. Error Handling

Failures still stop the pipeline at the same enforcing gate.

## 27. Edge Cases

Standalone `pnpm docs:check` and `pnpm lint` retain their existing behavior.

## 28. Unit Testing Strategy

Run existing governance, documentation, and full quality suites.

## 29. Actual Unit Test Results

Full `pnpm quality` passed, including all 67 test files and 387 tests; focused governance validation passed. The duplicated `docs:check` invocation was removed from quality and pre-commit while `lint` and `docs:check` both remain mandatory.

## 30. Quality Gate Results

`pnpm quality` passed with source comments, governance, documentation, design, component docs, TypeScript, Stylelint, theme tokens, dependency-cruiser, coverage, formatting, showcase build, library build, package verification, and isolated consumer verification. Timed run after change: 24.51s warm versus 70.57s baseline cold.

## 31. Migration and Compatibility

Existing public scripts and hooks remain compatible.

## 32. Rollback Strategy

Restore the two duplicate invocations.

## 33. Risks and Mitigations

Risk of removing a gate: verify `lint` calls `docs:check` and full quality still runs docs checks.

## 34. Known Limitations

Readme tests still execute through both `docs:check` and the coverage suite because each standalone command owns its required checks.

## 35. Implementation Deviations

None.

## 36. Implementation Progress

- 2026-12-26: Audited quality and pre-commit execution graph.
- 2026-12-26: Split lint ownership from docs:check, removed duplicate invocations, updated quality gates documentation, and passed full quality validation.

## 37. Related Resources

[Quality gates](../engineering/QUALITY_GATES.md), [CHANGELOG](../../CHANGELOG.md)

## 38. Final Outcome

Completed. `lint` owns implementation governance and ESLint, `docs:check` owns documentation/design/component/readme checks, and both run once in quality and pre-commit.

## 39. Validation Plan

Run `pnpm implementation:validate`, focused tests if needed, and timed `pnpm quality`; verify docs checks execute once inside `lint` and quality passes.
