---
id: IMP-006
title: "Remove FlowGraph integration from Nex UI"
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
remediation_of: [IMP-001, IMP-002, IMP-003, IMP-004, IMP-005]
remediation_reason: "IMP-001 engineering baseline, IMP-002 commit-range validation, IMP-003 documentation standardization, IMP-004 vendor-neutral agent assets and IMP-005 skill standards remain active delivery records; this change removes obsolete FlowGraph governance dependencies without replacing those implementations."
breaking_change: false
affected_versions: []
---

# IMP-006 — Remove FlowGraph integration from Nex UI

## 1. Executive Summary

Remove FlowGraph-specific instructions, documentation, configuration and validation from this repository while retaining independent engineering safeguards and historical delivery records.

## 2. Background and Context

The repository was created through an owner-authorized governance reset that centralized FlowGraph workflow ownership at the workspace level. FlowGraph integration is now being removed from the workspace and Organization.

## 3. Problem Statement

Active repository instructions, skills, docs, package-manager configuration and validator rules still require or describe removed workspace FlowGraph tooling.

## 4. Motivation

Repository engineering rules must remain truthful, self-contained and executable without FlowGraph or another orchestration framework.

## 5. Objectives

Remove active FlowGraph references in this repository. Keep quality gates, hooks, security checks, traceability, skills and historical records intact.

## 6. Non-Objectives

Do not modify historical implementation records or changelog history. Do not add a replacement orchestration framework. Do not merge pull requests.

## 7. Requirements

Update all active references and remove FlowGraph-specific validator rules and fixtures. Preserve canonical AI resource layout and unrelated pending changes. Add regression tests for changed validator behavior.

## 8. Acceptance Criteria

No active FlowGraph requirements remain in repository instructions, docs, skills, config or validators; focused tests and full canonical quality pass; Graphify outputs contain no active FlowGraph nodes; changes are delivered on a dedicated branch.

## 9. Existing Implementation Analysis

Identified active references in AGENTS.md, engineering documentation, relevant skills, package-manager permission configuration and existing governance validators/tests.

## 10. Impact Analysis

Only governance documentation, skills, validator rules/tests, generated Graphify outputs and package-manager permission entries change; runtime code and independent quality gates are unaffected.

## 11. Architecture and Design

Remove obsolete requirements and rules from existing owners instead of adding validators or skills. Historical records remain unchanged.

## 12. Alternatives Considered

Keeping rejected FlowGraph directory guards was rejected because the plugin and workspace workflows are removed. A replacement orchestrator was rejected by scope.

## 13. Technical Decisions

Delete the product-local FlowGraph directory guard and its FlowGraph-specific fixtures, document the reduced defense-in-depth path, and preserve unrelated configuration ownership checks.

## 14. Implementation Strategy

Edit active instructions, skills, docs and configuration; update existing validator and regression tests; refresh Graphify; run focused and full canonical gates; review and deliver on the dedicated branch.

## 15. Atomic Commit Plan

Commit 1 updates active docs, skills, AGENTS and package-manager configuration with the IMP-006 record and changelog. Commit 2 updates the existing governance validator and its positive/negative regression tests with the record evidence.

## 16. Detailed Implementation

Implementation outcomes and observed command evidence are recorded as work proceeds.

## 17. Affected Files and Modules

Repository AGENTS instructions, engineering docs, relevant skills, package-manager workspace configuration, existing governance validator and tests, Graphify outputs, CHANGELOG and IMP-006 record.

## 18. Public API and Contract Changes

No public runtime API changes; repository governance contracts remove only obsolete FlowGraph requirements.

## 19. Dependencies

No dependency additions. Remove obsolete FlowGraph package permission configuration if present.

## 20. Data and State Changes

None.

## 21. Security Considerations

No security gate or credential boundary is weakened; FlowGraph-specific dead rules are removed. Restore from the private Organization recovery backup if needed.

## 22. Performance Considerations

Validator work decreases by removing obsolete directory traversal; no runtime impact.

## 23. Accessibility Considerations

Not applicable.

## 24. Internationalization Considerations

Not applicable.

## 25. Theme and UI/UX Considerations

Not applicable.

## 26. Error Handling

Existing validator diagnostics remain actionable; changed validator tests cover the removed rule.

## 27. Edge Cases

Dependency, generated-output and fixture directories remain excluded by existing structural checks; unrelated pending changes stay untouched.

## 28. Unit Testing Strategy

Run focused existing governance validator tests covering removed rules and retained positive/negative cases under the unit-only policy.

## 29. Actual Unit Test Results

Focused governance validator test suite passed on the replacement head (35 tests), `pnpm implementation:validate` passed, `pnpm format:check` passed, Graphify refresh/check exited 0 with no active FlowGraph nodes, and full replacement-head `pnpm quality` exited 0 (77 test files / 496 tests; coverage 94.84/88.33/97.89/94.89; package 58 files / 80,781 bytes and isolated consumer verified).

## 30. Quality Gate Results

Focused governance validator test suite passed on the replacement head (35 tests), `pnpm implementation:validate` passed, `pnpm format:check` passed, Graphify refresh/check exited 0 with no active FlowGraph nodes, and full replacement-head `pnpm quality` exited 0 (77 test files / 496 tests; coverage 94.84/88.33/97.89/94.89; package 58 files / 80,781 bytes and isolated consumer verified).

## 31. Migration and Compatibility

No consumer migration required. Documentation now describes repository-owned quality gates without FlowGraph.

## 32. Rollback Strategy

Revert the dedicated branch/commits or restore resources from the verified private Organization backup without rewriting history.

## 33. Risks and Mitigations

Risk of stale references or broken links; mitigated by targeted searches, link checks, focused tests and full quality gates.

## 34. Known Limitations

The pull request remains open for independent review, required CI on the final reviewed HEAD/base, and owner-controlled manual merge; no remote completion is claimed before merge and post-merge verification.

## 35. Implementation Deviations

Record any deviation from this plan from observed work.

## 36. Implementation Progress

2026-12-29: Record updated after independent plan review approval, implementation edits, focused positive/negative validator tests, Graphify refresh and full canonical quality validation on the dedicated branch `chore/remove-flowgraph-integration`; status advanced to `AWAITING_DELIVERY`; delivery branch `chore/remove-flowgraph-integration` is pushed as PR https://github.com/NexGlobalOrg/nex-ui/pull/39 and includes hook-environment fixture isolation in the same atomic commit. Delivery-hook compatibility: affected-validation fixture helpers scrub inherited `GIT_*` variables so pre-commit tests in linked worktrees cannot mutate parent Git metadata; focused test and format checks were rerun after this fix.

2026-12-29: Recovered the original FlowGraph-removal implementation onto current main as replacement branch `feature/replacement-flowgraph-removal`; reconciled lowercase documentation, `.agents/skills` paths and renumbered records (IMP-006/IMP-007), refreshed Graphify, and validated on the replacement head. Replacement PR https://github.com/NexGlobalOrg/nex-ui/pull/46 is pending independent review, required CI and manual owner merge; original PR https://github.com/NexGlobalOrg/nex-ui/pull/39 will be closed as superseded after the replacement merges.

## 37. Related Resources

Organization IMP-005 removal plan, Organization recovery backup policy, repository traceability and quality-gate documentation.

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

Run focused existing governance validator tests covering the removed FlowGraph rule, `pnpm implementation:validate`, `pnpm format:check`, Graphify refresh/check, and full `pnpm quality`; verify no active FlowGraph references remain in instructions/docs/skills/config/validators, run independent review and required PR checks. Do not merge the PR.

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
