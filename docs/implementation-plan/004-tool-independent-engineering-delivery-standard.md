---
id: IMP-004
title: "Adopt the permanent tool-independent engineering delivery standard"
repository: nex-ui
area: "governance"
type: "governance"
status: AWAITING_DELIVERY
created: 2026-12-28
updated: 2026-12-28
completed: null
related_implementations: []
related_issues: []
related_pull_requests: []
related_decisions: []
depends_on: []
remediation_of: [IMP-001, IMP-003]
remediation_reason: "Removes obsolete FlowGraph governance dependencies or establishes the permanent tool-independent delivery standard while earlier records remain active."
breaking_change: false
affected_versions: []
---

# IMP-004 — Adopt the permanent tool-independent engineering delivery standard

## 1. Executive Summary

Adopt the permanent tool-independent engineering delivery standard in this repository without FlowGraph or another orchestration framework.

## 2. Background and Context

Organization IMP-006 defines the mandatory 18-step lifecycle. Repository instructions, docs, templates, skills and existing validators must express and enforce deterministic parts of it.

## 3. Problem Statement

Current lifecycle documentation is tied to removed FlowGraph automation and lacks explicit deterministic template and manual-merge safeguards.

## 4. Motivation

Every change type needs one durable, tool-independent delivery standard owned by the repository.

## 5. Objectives

Document the complete lifecycle; update AGENTS, engineering docs, implementation template, PR template and relevant skills; extend existing validators and regression tests.

## 6. Non-Objectives

Do not create a new orchestration tool, duplicate validators or skills, modify global Ralph agents, or automatically merge PRs.

## 7. Requirements

Cover all 18 lifecycle steps; preserve definitive AI resource layout; enforce deterministic template/traceability/manual-merge expectations in existing validators; add positive and negative regression tests; keep semantic review in existing skills.

## 8. Acceptance Criteria

All active instructions, docs, templates and skills state the standard; existing validators enforce deterministic markers and tests pass positive/negative cases; full canonical quality passes; branch/commit/PR delivery follows the standard without auto-merge.

## 9. Existing Implementation Analysis

Existing implementation workflow, traceability, quality-gate documents, implementation/PR templates, skills and governance validators were inspected.

## 10. Impact Analysis

Governance documentation, templates, skills, existing validator rules/tests, Graphify outputs, CHANGELOG and this record; no runtime behavior changes.

## 11. Architecture and Design

Use existing document/template owners and existing validators. Semantic criteria remain in existing review skills and reviews; deterministic markers are validated in existing validators.

## 12. Alternatives Considered

A new validator or new skill would duplicate existing governance and was rejected. Tool-specific workflow files were rejected by the standard.

## 13. Technical Decisions

Extend existing validator ownership to check required lifecycle/template/PR markers, with positive and negative tests, without weakening existing gates.

## 14. Implementation Strategy

Update docs/templates/skills, extend existing validators and tests, refresh Graphify, run focused and full canonical quality, independent reviews, deliver on dedicated branch.

## 15. Atomic Commit Plan

Commit 1 records the standard in AGENTS/docs/templates/skills with IMP-004 and changelog. Commit 2 extends existing validators and positive/negative regression tests with evidence.

## 16. Detailed Implementation

Implementation outcomes and observed command evidence are recorded as work proceeds.

## 17. Affected Files and Modules

AGENTS.md, engineering docs, implementation plan template, PR template, relevant skills, existing governance validators and tests, Graphify outputs, CHANGELOG, IMP-004 record.

## 18. Public API and Contract Changes

No runtime API changes; repository governance contract adds the permanent delivery standard and deterministic template checks.

## 19. Dependencies

No new dependencies.

## 20. Data and State Changes

None.

## 21. Security Considerations

Preserves hooks, branch protection, required CI, security checks, traceability and never-auto-merge policy; prohibits bypass and suppression.

## 22. Performance Considerations

Validator additions are small static document checks; no runtime impact.

## 23. Accessibility Considerations

Not applicable.

## 24. Internationalization Considerations

Not applicable.

## 25. Theme and UI/UX Considerations

Not applicable.

## 26. Error Handling

Validator diagnostics identify missing lifecycle/template/PR markers and fail closed.

## 27. Edge Cases

Planning-only records remain PLANNED; active records satisfy prospective sequencing; historical records remain untouched.

## 28. Unit Testing Strategy

Add focused positive and negative tests in each existing governance validator test suite under the unit-only policy.

## 29. Actual Unit Test Results

Focused governance validator positive/negative delivery-standard tests passed, `pnpm implementation:validate` passed, `pnpm format:check` passed, Graphify refresh/check exited 0, and full `pnpm quality` exited 0 (77 test files / 469 tests; coverage 94.84/88.33/97.89/94.89; package and isolated consumer verified).

## 30. Quality Gate Results

Focused governance validator positive/negative delivery-standard tests passed, `pnpm implementation:validate` passed, `pnpm format:check` passed, Graphify refresh/check exited 0, and full `pnpm quality` exited 0 (77 test files / 469 tests; coverage 94.84/88.33/97.89/94.89; package and isolated consumer verified).

## 31. Migration and Compatibility

Existing repositories retain their effective AI resource layout; no duplicate trees or runtime migration.

## 32. Rollback Strategy

Revert the dedicated branch/commits without rewriting history.

## 33. Risks and Mitigations

Risk of brittle marker checks or stale docs; mitigated by positive/negative tests, semantic review skills and full quality gates.

## 34. Known Limitations

NexLightChain has no remote; PR/CI delivery remains blocked until authorized. Organization is non-Git staging.

## 35. Implementation Deviations

Record any deviation from this plan from observed work.

## 36. Implementation Progress

2026-12-29: Record updated after independent plan review approval, implementation edits, focused positive/negative validator tests, Graphify refresh and full canonical quality validation on the dedicated branch `chore/remove-flowgraph-integration`; status advanced to `AWAITING_DELIVERY` with pending required CI for the current head and manual owner merge evidence; delivery branch is pushed as PR https://github.com/NexGlobalOrg/nex-ui/pull/39 and includes hook-environment fixture isolation in the same atomic commit. Delivery-hook compatibility: affected-validation fixture helpers scrub inherited `GIT_*` variables so pre-commit tests in linked worktrees cannot mutate parent Git metadata; focused test and format checks were rerun after this fix.

## 37. Related Resources

Organization IMP-006 standard, Organization implementation-lifecycle documentation, repository traceability and quality-gate documentation, global Ralph agents preserved unchanged.

## 38. Final Outcome

AWAITING_DELIVERY: implementation, independent review and local validation are complete on the dedicated branch; pending delivery actions are atomic commits through real Husky hooks, branch push, PR creation with accurate evidence, independent PR review of reviewed HEAD/base and required CI, and manual owner merge. No automatic merge is permitted.

## 39. Validation Plan

Run focused governance validator positive/negative tests, `pnpm implementation:validate`, `pnpm format:check`, Graphify refresh/check, and full `pnpm quality`; verify standard markers and template checks, run independent review and required PR checks. Do not merge the PR.

## 40. Mandatory Implementation Workflow

- [x] 1. Read applicable AGENTS.md files and skills.
- [x] 2. Create and validate this numbered plan and its CHANGELOG entry before edits.
- [x] 3. Implement the changes.
- [x] 4. Add or update relevant unit tests.
- [x] 5. Execute applicable skills.
- [x] 6. Execute relevant standard and custom lint validations.
- [x] 7. Execute affected unit tests.
- [x] 8. Execute applicable type checking.
- [x] 9. Execute applicable build and architecture validations.
- [x] 10. Correct all introduced or affected violations.
- [x] 11. Record actual validation results.
- [ ] 12. Create atomic Conventional Commits.
