---
id: IMP-0114
title: "FlowGraph development lifecycle certification"
repository: nex-ui
area: "quality-tooling"
type: "governance"
status: IN_PROGRESS
created: 2026-12-27
updated: 2026-12-27
completed: null
related_implementations: ["IMP-0112", "IMP-0113"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0114 — FlowGraph development lifecycle certification

## 1. Executive Summary

Certify the complete FlowGraph development lifecycle in Nex UI by delivering
the uncommitted FlowGraph integration work through a real `feature-delivery`
run: preparation, Ralph-Coordinator implementation, canonical quality gates,
parallel architecture and security review, Conventional Commits, branch push,
pull request, independent PR review, GitHub Actions monitoring, manual merge
approval, authorized squash merge, and post-merge validation.

## 2. Background and Context

IMP-0112 added project-local `.flowgraph` workflows and IMP-0113 added the
official FlowGraph validator to `pnpm lint`. Those changes are uncommitted.
The certification run must prove the workflow executes end to end against the
real repository, its hooks, and GitHub protections.

## 3. Problem Statement

Workflow documents, agents, and validators were validated structurally and by
unit tests, but no complete real delivery had been executed through the
workflow.

## 4. Motivation

Only an observed lifecycle run proves the orchestration, routing, review,
CI monitoring, human gate, merge, and post-merge stages operate together
without bypassing repository protections.

## 5. Objectives

Deliver IMP-0112, IMP-0113, and this certification record through the
`feature-delivery` workflow; record the observed result of every lifecycle
stage; verify failure protection and manual merge gating.

## 6. Non-Objectives

Do not modify Ralph agents, weaken gates, add E2E tests, bypass Husky,
Commitlint, branch protection, or FlowGraph safeguards, or remove the manual
merge gate in this change.

## 7. Requirements

Use the real repository and GitHub remote; leave existing work intact; create
one validated delivery with Conventional Commits and implementation trailers;
pass canonical quality, independent review, and required CI; require the human
merge approval outcome before merging; verify main and post-merge workflows.

## 8. Acceptance Criteria

Each of the 23 lifecycle stages has observed evidence and a PASS, FAIL, BLOCKED,
or NOT APPLICABLE disposition; the pull request merges through the approved
gate with the reviewed HEAD SHA; post-merge checks are verified; failure
routing is confirmed not to reach the merge stage in the isolated failure
probe; all canonical quality gates pass; records and changelog are valid.

## 9. Existing Implementation Analysis

Nex UI `main` is at `44f65ef` with branch protection requiring a pull request,
linear history, squash merges, and the `quality`, `Analyze JavaScript and
TypeScript`, and `CodeQL` checks. The working tree holds the IMP-0112 and
IMP-0113 changes. `feature-delivery` enforces preparation, quality,
`quality-validation` call, parallel review fork with integrator join,
git delivery, PR review, CI monitor, human merge approval, merge, and
post-merge validation.

## 10. Impact Analysis

Commits the existing FlowGraph workflow definitions, validation gate, docs,
dependency metadata, and implementation records; adds this certification
record and changelog entry. No product source change.

## 11. Architecture and Design

The lifecycle run executes the existing `.flowgraph/feature-delivery.yaml`
workflow on the repository root with the short objective describing the
delivery. Global `nex-*` agents perform preparation, validation, review, Git
delivery, CI monitoring, and post-merge validation; the unchanged
`ralph-coordinator` implements; the human approval node guards the merge.

## 12. Alternatives Considered

Committing the work directly was rejected because it would bypass the workflow
being certified. A scratch repository was rejected because the objective
requires a real Nex repository, hooks, and GitHub protections.

## 13. Technical Decisions

The certification uses the existing workflow and the existing manual merge
gate. Failure routing is probed in an isolated scratch project where a
failing quality outcome must not reach the merge node.

## 14. Implementation Strategy

Create this record and changelog entry, validate them, start the workflow run,
observe each node through FlowGraph RPC, answer the merge approval with
evidence, then verify the merge and post-merge results.

## 15. Atomic Commit Plan

One certified delivery commit set referencing IMP-0112, IMP-0113, and IMP-0114
through `Implementation` trailers, merged as one squash commit through the pull
request.

## 16. Detailed Implementation

The run objective names the existing records and instructs preparation not to
rewrite existing work; the git-manager stages the belonging files, commits
with trailers, pushes the branch, opens the pull request, and later performs
the squash merge only after the human approval outcome and passing checks.

## 17. Affected Files and Modules

`.flowgraph/**`, `scripts/governance/validate-workflow-definitions.mjs` and its
test, `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `.gitignore`,
`AGENTS.md`, `docs/engineering/**`, `.github/skills/**`,
`docs/implementation-plan/0112-*`, `0113-*`, `0114-*`, `CHANGELOG.md`.

## 18. Public API and Contract Changes

None.

## 19. Dependencies

Reuses the `@alvarolorentedev/opencode-flowgraph` 2.0.1 development dependency
introduced by IMP-0113.

## 20. Data and State Changes

FlowGraph run state remains in the ignored `.flowgraph/state/`; no repository
data is rewritten.

## 21. Security Considerations

The run uses least-privilege agents, respects branch protection and required
checks, and never uses force pushes, admin overrides, or hook bypasses. No
credentials are committed.

## 22. Performance Considerations

The workflow runs canonical commands once per node; CI waits are bounded.

## 23. Accessibility Considerations

Not applicable.

## 24. Internationalization Considerations

None.

## 25. Theme and UI/UX Considerations

None.

## 26. Error Handling

Quality, review, and CI failures route back to implementation; a changed pull
request head invalidates review; blocked outcomes terminate without merge.

## 27. Edge Cases

Existing uncommitted changes, attribution of multiple implementation records
to one delivery, branch protection rules, and a stale reviewed head are handled
by the workflow and its guardrails.

## 28. Unit Testing Strategy

Application testing remains unit-only; the lifecycle run executes the existing
unit suites through `pnpm quality` and the FlowGraph validation tests.

## 29. Actual Unit Test Results

Pending certification run results.

## 30. Quality Gate Results

Pending certification run results.

## 31. Migration and Compatibility

No behavioral change; the delivery records existing uncommitted work.

## 32. Rollback Strategy

Revert the squash commit on `main` with a new corrective implementation; do not
rewrite history.

## 33. Risks and Mitigations

Risk: the workflow rewrites existing work — mitigated by explicit objective
instructions and review; risk: CI or hooks fail — mitigated by routing back to
implementation before merge.

## 34. Known Limitations

The standalone CI validator checks workflow structure only; agent compatibility
is checked locally. Concurrent write workflows in one checkout are not
serialized.

## 35. Implementation Deviations

Pending certification run results.

## 36. Implementation Progress

2026-12-27: Certification record and plan created; run pending.

## 37. Related Resources

`docs/engineering/WORKFLOW_AUTOMATION.md`, IMP-0112, IMP-0113, and the global
FlowGraph configuration backup.

## 38. Final Outcome

Pending certification run results.

## 39. Validation Plan

1. Validate this record and changelog with `pnpm implementation:validate`.
2. Start `feature-delivery` and observe each node through FlowGraph RPC.
3. Confirm preparation, implementation, quality, parallel review, git
   delivery, PR review, CI monitoring, human approval, merge, and post-merge
   validation outcomes with evidence.
4. Confirm an isolated failing quality check routes back to implementation and
   never reaches the merge node.
5. Record the 23-stage certification matrix and observed results here and in
   the changelog.
6. Run `pnpm quality` before closure.

## 40. Mandatory Implementation Workflow

1. Read AGENTS.md and skills. 2. Create and validate this record and changelog
   entry. 3. Use the FlowGraph workflow to deliver the change. 4. Unit tests run in
   `pnpm quality`. 5. Apply applicable skills. 6. Lint runs in the workflow. 7.
   Tests run in the workflow. 8. Type checking runs in the workflow. 9. Build and
   quality gates run in the workflow. 10. Correct findings at the root cause. 11.
   Record actual results. 12. Commit, push, review, and merge through the
   certified workflow.
