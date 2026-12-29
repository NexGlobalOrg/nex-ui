---
id: IMP-003
title: "Remove FlowGraph integration from Nex UI"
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
remediation_of: [IMP-001]
remediation_reason: "Removes obsolete FlowGraph governance dependencies or establishes the permanent tool-independent delivery standard while earlier records remain active."
breaking_change: false
affected_versions: []
---

# IMP-003 — Remove FlowGraph integration from Nex UI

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

Commit 1 updates active docs, skills, AGENTS and package-manager configuration with the IMP-003 record and changelog. Commit 2 updates the existing governance validator and its positive/negative regression tests with the record evidence.

## 16. Detailed Implementation

Implementation outcomes and observed command evidence are recorded as work proceeds.

## 17. Affected Files and Modules

Repository AGENTS instructions, engineering docs, relevant skills, package-manager workspace configuration, existing governance validator and tests, Graphify outputs, CHANGELOG and IMP-003 record.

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

Focused governance validator test suite passed (28 tests), `pnpm implementation:validate` passed, `pnpm format:check` passed, Graphify refresh/check exited 0 with no active FlowGraph nodes, and full `pnpm quality` exited 0 (77 test files / 469 tests; coverage 94.84/88.33/97.89/94.89; package and isolated consumer verified).

## 30. Quality Gate Results

Focused governance validator test suite passed (28 tests), `pnpm implementation:validate` passed, `pnpm format:check` passed, Graphify refresh/check exited 0 with no active FlowGraph nodes, and full `pnpm quality` exited 0 (77 test files / 469 tests; coverage 94.84/88.33/97.89/94.89; package and isolated consumer verified).

## 31. Migration and Compatibility

No consumer migration required. Documentation now describes repository-owned quality gates without FlowGraph.

## 32. Rollback Strategy

Revert the dedicated branch/commits or restore resources from the verified private Organization backup without rewriting history.

## 33. Risks and Mitigations

Risk of stale references or broken links; mitigated by targeted searches, link checks, focused tests and full quality gates.

## 34. Known Limitations

NexLightChain has no configured remote; delivery remains locally validated/blocked until remote authorization.

## 35. Implementation Deviations

Record any deviation from this plan from observed work.

## 36. Implementation Progress

2026-12-29: Record updated after independent plan review approval, implementation edits, focused positive/negative validator tests, Graphify refresh and full canonical quality validation on the dedicated branch `chore/remove-flowgraph-integration`; status advanced to `AWAITING_DELIVERY` with pending required CI for the current head and manual owner merge evidence; delivery branch is pushed as PR https://github.com/NexGlobalOrg/nex-ui/pull/39 and includes hook-environment fixture isolation in the same atomic commit. Delivery-hook compatibility: affected-validation fixture helpers scrub inherited `GIT_*` variables so pre-commit tests in linked worktrees cannot mutate parent Git metadata; focused test and format checks were rerun after this fix.

## 37. Related Resources

Organization IMP-005 removal plan, Organization recovery backup policy, repository traceability and quality-gate documentation.

## 38. Final Outcome

AWAITING_DELIVERY: implementation, independent review and local validation are complete on the dedicated branch; pending delivery actions are atomic commits through real Husky hooks, branch push, PR creation with accurate evidence, independent PR review of reviewed HEAD/base and required CI, and manual owner merge. No automatic merge is permitted.

## 39. Validation Plan

Run focused existing governance validator tests covering the removed FlowGraph rule, `pnpm implementation:validate`, `pnpm format:check`, Graphify refresh/check, and full `pnpm quality`; verify no active FlowGraph references remain in instructions/docs/skills/config/validators, run independent review and required PR checks. Do not merge the PR.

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
