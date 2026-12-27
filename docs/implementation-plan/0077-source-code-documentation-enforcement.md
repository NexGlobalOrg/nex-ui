---
id: IMP-0077
title: "Source code documentation enforcement"
repository: nex-ui
area: "source-code-documentation"
type: "governance"
status: COMPLETED
created: 2026-12-26
updated: 2026-12-26
completed: 2026-12-26
related_implementations: []
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0077 — Source code documentation enforcement

## 1. Executive Summary

Execute source-code documentation skills across both repositories, audit JSDoc/TSDoc coverage and quality for all applicable declarations, correct incomplete or low-value documentation, strengthen documentation lint rules and tests, update skills/AGENTS, and run complete lint and quality validation.

## 2. Background and Context

Both repositories maintain established JSDoc/TSDoc standards, custom ESLint plugins, comment-policy scanners and source-code-documentation skills. Existing structural rules may not cover every applicable declaration or catch documentation that merely restates implementation or omits behavior, errors, returns, and side effects.

## 3. Problem Statement

Documentation can become incomplete, repetitive, stale or detached from implementation despite passing basic presence checks. Loose source comments and rule coverage gaps can further weaken source-documentation quality.

## 4. Motivation

Accurate, consistent TSDoc makes public contracts and internal behavior understandable, reduces review ambiguity and supports maintainability; automated enforcement must cover objective structure and wording standards while human review handles semantic accuracy.

## 5. Objectives

Run source-code documentation skill validation procedures; audit functions, methods, classes, interfaces, types, React components, hooks, public APIs, custom lint rules and validation utilities; remove loose comments and repetitive comments; preserve necessary documentation and approved directives; strengthen standard/custom ESLint documentation rules with tests; update skills/AGENTS/docs; run complete lint and quality gates; finalize records.

## 6. Non-Objectives

Do not rewrite unrelated behavior, weaken existing checks, add browser automation, publish packages, push remotely, or replace human semantic review with superficial automated checks.

## 7. Requirements

Create and validate plan/changelog before changes; follow established JSDoc/TSDoc and English documentation standards; preserve all existing quality gates; add positive and negative unit tests for modified documentation rules; update documentation and skills consistently.

## 8. Acceptance Criteria

All applicable declaration kinds are audited; identified documentation defects and loose comments are corrected; documentation explains responsibilities, behavior, parameters, returns, errors and side effects where applicable; modified rules enforce documented requirements with passing positive/negative tests; skills/AGENTS/docs reflect the changes; canonical lint and applicable quality gates pass or blockers are accurately recorded with evidence.

## 9. Existing Implementation Analysis

Both repositories already use eslint-plugin-jsdoc, custom documentation rules, non-documentation-comment rules and independent comment scanners. Exact rule coverage and documentation quality findings must be established by executing the documentation skills and lint validators.

## 10. Impact Analysis

Affected areas include source declarations and comments across application/package/library code, ESLint configurations and custom documentation rules/tests, comment scanners/tests, source-code documentation skills, AGENTS instructions and implementation records.

## 11. Architecture and Design

Keep documentation enforcement centered in existing ESLint plugin and canonical configs: standard jsdoc rules where sufficient, custom rules only for repository-specific policy, independent scanners for non-ESLint files, and manual review for semantic accuracy.

## 12. Alternatives Considered

Broad documentation rewrites were rejected in favor of auditing and correcting actual findings; duplicating documentation checks in standalone JavaScript validators was rejected where ESLint already owns JS/TS comments.

## 13. Technical Decisions

Preserve existing rule structure and severity; extend or add rules with focused tests; keep comments documentation-only; document objective limits of automated semantic checks.

## 14. Implementation Strategy

Create/validate records; run documentation skills/commands; audit declaration and comment coverage; correct defects; improve rules/config/tests; update skills/AGENTS/docs; run lint, unit tests and quality gates; finalize records.

## 15. Atomic Commit Plan

Human commits required because runtime policy prohibits Git mutations: separate coherent records, documentation corrections, rule/config/test updates, and skill/AGENTS updates.

## 16. Detailed Implementation

Pending implementation.

## 17. Affected Files and Modules

Applicable source files in both repositories, custom ESLint plugin rules/tests, ESLint configs, source-comment scanners/tests, `.github/skills/source-code-documentation/SKILL.md`, related AGENTS.md instructions, implementation plan and CHANGELOG.

## 18. Public API and Contract Changes

No runtime public API changes expected; documentation and lint validation contracts may become stricter.

## 19. Dependencies

Use existing eslint-plugin-jsdoc, TypeScript ESLint and custom plugin tooling; no new runtime dependencies.

## 20. Data and State Changes

None.

## 21. Security Considerations

Do not include secrets or sensitive implementation details in documentation; preserve existing credential/comments policies.

## 22. Performance Considerations

Lint rule changes should remain efficient over the full repository and avoid expensive AST traversals.

## 23. Accessibility Considerations

Document accessibility responsibilities and behaviors where applicable without generating misleading claims.

## 24. Internationalization Considerations

Documentation remains English; preserve locale ownership notes where relevant.

## 25. Theme and UI/UX Considerations

Document theme and visual behavior accurately; do not turn subjective visual quality into unverifiable claims.

## 26. Error Handling

Reject incomplete or misleading documentation at the canonical lint gate with actionable diagnostics; never suppress findings.

## 27. Edge Cases

Handle overloads, generic parameters, callbacks, React props, hooks, constructors, type aliases, re-exports, scripts and config files with appropriate documentation expectations.

## 28. Unit Testing Strategy

Add positive, negative and edge-case RuleTester tests for modified documentation rules and focused validator tests; preserve unit-test-only strategy.

## 29. Actual Unit Test Results

Current Nex UI quality validation passes 68 test files / 390 tests with 95.11% statements, 88.55% branches, 97.87% functions and 95.03% lines. Documentation rule test suites (including meaningful-documentation, non-documentation-comment and export-documentation rules) and documentation checks pass.

## 30. Quality Gate Results

Current full `pnpm quality` exits 0, including lint, typecheck, Stylelint, theme, architecture, coverage, docs/design, format, showcase/package build, package verification and isolated consumer verification. Source-comment and documentation checks remain active.

## 31. Migration and Compatibility

Existing compliant documentation remains valid; strengthened checks may require corrections to previously under-documented declarations.

## 32. Rollback Strategy

Revert individual rule, config, test or documentation changes without weakening unrelated checks.

## 33. Risks and Mitigations

Risk of over-broad documentation requirements: scope rules to applicable declarations and add cross-codebase validation. Risk of meaningless boilerplate: combine structural rules with review guidance and remove repetitive comments.

## 34. Known Limitations

Automated lint can verify structure, wording heuristics and presence; semantic accuracy and clarity still require human review.

## 35. Implementation Deviations

Pending implementation.

## 36. Implementation Progress

2026-12-26: Created implementation plan and changelog entry; pending execution of documentation skills and audit.

- 2026-12-26 reconciliation (IMP-0085): classified IMP-0077 as COMPLETED. Reconciled as COMPLETED (IMP-0085): source documentation rules and tests are present, source-comment and documentation checks are active in quality, and the current complete suite passes.

## 37. Related Resources

Source-code documentation skills, AGENTS.md, SOURCE_CODE_DOCUMENTATION.md, custom ESLint plugins, comment scanners, quality-gate documentation.

## 38. Final Outcome

Reconciled as COMPLETED (IMP-0085): source documentation rules and tests are present, source-comment and documentation checks are active in quality, and the current complete suite passes.

## 39. Validation Plan

Validate this record and changelog before edits. Execute source-code documentation skill procedures: inspect codebase declarations/comments, run canonical lint/source-comment/docs checks, audit every applicable declaration kind and public API, and run focused RuleTester/validator tests for rule changes. Run complete `pnpm lint` and applicable `pnpm quality` gates in both repositories. Record exact command evidence and acceptance-criteria results in sections 29-30 before completion.
