---
id: IMP-007
title: "Adopt the permanent tool-independent engineering delivery standard"
repository: nex-ui
area: "governance"
type: "governance"
status: AWAITING_DELIVERY
created: 2026-12-28
updated: 2026-12-29
completed: null
related_implementations: []
related_issues: []
related_pull_requests:
  - "https://github.com/NexGlobalOrg/nex-ui/pull/39"
  - "https://github.com/NexGlobalOrg/nex-ui/pull/46"
related_decisions: []
depends_on: []
remediation_of: [IMP-001, IMP-002, IMP-003, IMP-004, IMP-005, IMP-006]
remediation_reason: "IMP-001 engineering baseline, IMP-002 commit-range validation, IMP-003 documentation standardization, IMP-004 vendor-neutral agent assets, IMP-005 skill standards and IMP-006 FlowGraph removal remain active delivery records; this change establishes the permanent tool-independent delivery standard without replacing those implementations."
breaking_change: false
affected_versions: []
---

# IMP-007 — Adopt the permanent tool-independent engineering delivery standard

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

Commit 1 records the standard in AGENTS/docs/templates/skills with IMP-007 and changelog. Commit 2 extends existing validators and positive/negative regression tests with evidence.

## 16. Detailed Implementation

Implementation outcomes and observed command evidence are recorded as work proceeds.

## 17. Affected Files and Modules

AGENTS.md, engineering docs, implementation plan template, PR template, relevant skills, existing governance validators and tests, Graphify outputs, CHANGELOG, IMP-007 record.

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

Focused governance validator positive/negative delivery-standard tests passed on the replacement head (35 tests total), `pnpm implementation:validate` passed, `pnpm format:check` passed, Graphify refresh/check exited 0, and full replacement-head `pnpm quality` exited 0 (77 test files / 496 tests; coverage 94.84/88.33/97.89/94.89; package 58 files / 80,781 bytes and isolated consumer verified).

## 30. Quality Gate Results

Focused governance validator positive/negative delivery-standard tests passed on the replacement head (35 tests total), `pnpm implementation:validate` passed, `pnpm format:check` passed, Graphify refresh/check exited 0, and full replacement-head `pnpm quality` exited 0 (77 test files / 496 tests; coverage 94.84/88.33/97.89/94.89; package 58 files / 80,781 bytes and isolated consumer verified).

## 31. Migration and Compatibility

Existing repositories retain their effective AI resource layout; no duplicate trees or runtime migration.

## 32. Rollback Strategy

Revert the dedicated branch/commits without rewriting history.

## 33. Risks and Mitigations

Risk of brittle marker checks or stale docs; mitigated by positive/negative tests, semantic review skills and full quality gates.

## 34. Known Limitations

The pull request remains open for independent review, required CI on the final reviewed HEAD/base, and owner-controlled manual merge; organization/workspace configuration changes remain outside this repository PR.

## 35. Implementation Deviations

Record any deviation from this plan from observed work.

## 36. Implementation Progress

2026-12-29: Record updated after independent plan review approval, implementation edits, focused positive/negative validator tests, Graphify refresh and full canonical quality validation on the dedicated branch `chore/remove-flowgraph-integration`; status advanced to `AWAITING_DELIVERY`; delivery branch `chore/remove-flowgraph-integration` is pushed as PR https://github.com/NexGlobalOrg/nex-ui/pull/39 and includes hook-environment fixture isolation in the same atomic commit. Delivery-hook compatibility: affected-validation fixture helpers scrub inherited `GIT_*` variables so pre-commit tests in linked worktrees cannot mutate parent Git metadata; focused test and format checks were rerun after this fix.

2026-12-29: Recovered the original FlowGraph-removal implementation onto current main as replacement branch `feature/replacement-flowgraph-removal`; reconciled lowercase documentation, `.agents/skills` paths and renumbered records (IMP-006/IMP-007), refreshed Graphify, and validated on the replacement head. Replacement PR https://github.com/NexGlobalOrg/nex-ui/pull/46 is pending independent review, required CI and manual owner merge; original PR https://github.com/NexGlobalOrg/nex-ui/pull/39 will be closed as superseded after the replacement merges.

## 37. Related Resources

Organization IMP-006 standard, Organization implementation-lifecycle documentation, repository traceability and quality-gate documentation, global Ralph agents preserved unchanged.

## 38. Final Outcome

AWAITING_DELIVERY: implementation, local validation, documentation, template,
skill, and validator updates are recovered on replacement branch
`feature/replacement-flowgraph-removal` with replacement PR
https://github.com/NexGlobalOrg/nex-ui/pull/46. Original PR
https://github.com/NexGlobalOrg/nex-ui/pull/39 will be closed as superseded
after the replacement merges. Independent review, required CI for the final
reviewed HEAD/base, owner-controlled manual merge, and separate post-merge
verification remain pending. The record remains `AWAITING_DELIVERY` until
observed merge and post-merge evidence exist.

2026-12-29: Review correction synced PR https://github.com/NexGlobalOrg/nex-ui/pull/39 and commit delivery evidence, corrected copied repository limitation text, updated the workflow checklist to the 18-step standard, and removed stale pending-commit wording; implementation behavior is unchanged.

## 39. Validation Plan

Run focused governance validator positive/negative tests, `pnpm implementation:validate`, `pnpm format:check`, Graphify refresh/check, and full `pnpm quality`; verify standard markers and template checks, run independent review and required PR checks. Do not merge the PR.

## 40. Mandatory Implementation Workflow

- [x] 1. Read applicable AGENTS.md files and skills.
- [x] 2. Validate the problem, requirements, scope, impact, dependencies and acceptance criteria.
- [x] 3. Create a dedicated branch from the appropriate updated base; never work on main.
- [x] 4. Create and validate this numbered plan and its CHANGELOG entry before edits.
- [x] 5. Obtain independent plan review before implementation.
- [x] 6. Begin implementation only after successful plan review.
- [x] 7. Implement with appropriate specialists, preventing concurrent writes and preserving unrelated changes.
- [x] 8. Run independent implementation reviews and applicable skills.
- [x] 9. Run full canonical lint, formatting, typecheck, tests, coverage, architecture, security checks, builds and quality gates.
- [x] 10. Correct all findings and rerun affected validations.
- [x] 11. Record actual validation evidence in this plan and CHANGELOG.md.
- [x] 12. Create atomic Conventional Commits with descriptive scopes, meaningful bodies and Implementation trailers.
- [x] 13. Execute real Husky hooks; never use --no-verify or validation bypasses.
- [x] 14. Push the dedicated branch and create a pull request with accurate scope, motivation, changes and validation evidence.
- [ ] 15. Obtain independent PR review of actual diff, traceability, architecture, security, documentation, stale data, reviewed HEAD/base and required CI checks.
- [ ] 16. Correct PR findings and rerun required validations.
- [ ] 17. Leave the pull request open for manual owner merge; never automatically merge.
- [ ] 18. After owner merge, verify actual main CI, synchronize safely and finalize delivery evidence.
