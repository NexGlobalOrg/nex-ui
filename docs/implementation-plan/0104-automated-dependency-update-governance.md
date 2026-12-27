---
id: IMP-0104
title: "Automated dependency update governance"
repository: nex-ui
area: "dependency-governance"
type: "governance"
status: IN_PROGRESS
created: 2026-12-27
updated: 2026-12-27
completed: null
related_implementations: ["IMP-0054"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0104 — Automated dependency update governance

## 1. Executive Summary

Make Dependabot pull requests compatible with implementation governance
without weakening gates. Every open Dependabot pull request failed for the same
three causes: the automated subject is sentence-case and sometimes body-less,
which Commitlint rejects; the branch carries no implementation trailer; and no
implementation record or changelog entry changes. The repository now produces
Conventional `build(deps)` subjects, groups minor and patch updates, validates a
narrow automated dependency commit shape restricted to dependency metadata and
workflow files, and documents the canonical acceptance workflow.

## 2. Background and Context

Dependabot opens pull requests against protected `main`, which requires pull
requests, linear history, squash merges, and the `quality`, `Analyze
JavaScript and TypeScript`, and `CodeQL` checks. The required `quality` job
validates the incoming commit range and the pull request message.

## 3. Problem Statement

Pull requests 1, 2, 3, 4, 6, 8, 11, and 13 all failed `quality` in the commit
range step: Commitlint rejected `Bump ...` subjects (`subject-case`) and missing
bodies (`body-empty`), and the range then required an `Implementation:`
trailer and record change that Dependabot cannot author.

## 4. Motivation

Automated dependency maintenance must keep Conventional Commits, traceability,
tests, and security checks while remaining usable for a bot that cannot write
repository governance files.

## 5. Objectives

Diagnose each failed update; configure Conventional Dependabot commits and
grouping; add a narrow, tested, file-restricted automated dependency policy;
document the acceptance workflow and deferred upgrades; validate accepted
updates independently.

## 6. Non-Objectives

Do not exempt Dependabot from tests, security checks, or the `quality` job; do
not auto-merge dependency pull requests; do not bulk-upgrade major versions.

## 7. Requirements

Automated dependency commits must keep the `build(deps)` or `build(deps-dev)`
subject, may change only dependency metadata and workflow files, and ordinary
commits keep strict Commitlint and trailer rules. Accepted pull requests must
carry a Conventional title, a descriptive body, and an `Implementation:`
trailer with a record changed in the same pull request.

## 8. Acceptance Criteria

`commitlint` accepts automated dependency subjects and rejects other
`build(deps)` shapes; the governance validator accepts automated dependency
commits only over allowed files; unit tests cover positive and negative cases;
the dependency registry documents the workflow and deferred upgrades; `pnpm
quality` passes.

## 9. Existing Implementation Analysis

`.github/dependabot.yml` configured weekly npm and github-actions updates with
no commit-message prefix or grouping. `commitlint.config.mjs` required
Conventional subjects with a body. `implementation-governance.mjs` validated
every non-release commit with Commitlint plus the implementation trailer and
changed-record rules.

## 10. Impact Analysis

`.github/dependabot.yml`, `commitlint.config.mjs`,
`scripts/implementation-governance.mjs`, its tests,
`docs/engineering/DEPENDENCY_REGISTRY.md`,
`docs/engineering/IMPLEMENTATION_TRACEABILITY.md`,
`.github/skills/implementation-traceability/SKILL.md`, `CHANGELOG.md`, and this
record.

## 11. Architecture and Design

Dependabot is configured to emit `build(deps)` and `build(deps-dev)` subjects
with the `deps` scope. Commitlint ignores only that exact subject shape, and
the governance validator replaces Commitlint plus trailer checks with a narrow
file-restricted automated dependency policy for those commits. Human-authored
commits and pull request messages keep the full contract.

## 12. Alternatives Considered

Disabling Commitlint or the trailer rule for bot branches was rejected because
it would cover arbitrary commits; hand-editing every Dependabot branch was
rejected because the cause is the generated metadata; a custom GitHub App was
rejected as unnecessary infrastructure.

## 13. Technical Decisions

Narrow subject pattern `^build\(deps(?:-dev)?\): (?:Bump|bump) \S`; allowed
paths `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`,
`.github/dependabot.yml`, and workflow files; weekly schedule with grouped
minor and patch updates; major updates stay individual for review.

## 14. Implementation Strategy

Update Dependabot configuration, extend Commitlint and the governance
validator with tests, document the workflow and decisions, run the canonical
quality pipeline, and validate accepted updates independently.

## 15. Atomic Commit Plan

One commit: `build(deps): govern automated dependency updates`.

## 16. Detailed Implementation

`isAutomatedDependencyMessage` detects the subject shape and
`validateAutomatedDependencyCommit` rejects unrelated changed paths, empty
changes, and other subjects.

## 17. Affected Files and Modules

See section 10.

## 18. Public API and Contract Changes

Two exported validator helpers for the automated dependency policy.

## 19. Dependencies

None added.

## 20. Data and State Changes

Dependabot configuration now groups minor and patch updates and emits
Conventional subjects.

## 21. Security Considerations

Automated updates keep the required `quality`, CodeQL, and analysis checks;
no gate is bypassed and no credential is introduced.

## 22. Performance Considerations

None.

## 23. Accessibility Considerations

Not applicable.

## 24. Internationalization Considerations

None.

## 25. Theme and UI/UX Considerations

None.

## 26. Error Handling

Findings name the offending subject or path; unexpected automated commits fail
loudly.

## 27. Edge Cases

Body-less Dependabot commits, grouped updates, development and runtime
dependencies, workflow-only action updates, and ordinary `build(deps)` commits
authored by people.

## 28. Unit Testing Strategy

Vitest cases cover accepted and rejected automated dependency commits and the
Commitlint ignore behaviour.

## 29. Actual Unit Test Results

`pnpm exec vitest run scripts/implementation-governance.test.mjs` → 1 file,
22 tests passed (two new automated dependency cases).

## 30. Quality Gate Results

`pnpm quality` exited 0 with 73 test files and 432 tests, coverage 94.84%
statements, 88.33% branches, 97.89% functions, and 94.89% lines.

## 31. Migration and Compatibility

Existing human commits keep their rules; only the documented bot shape is
recognized.

## 32. Rollback Strategy

Revert the commit; Dependabot returns to the previous failing configuration.

## 33. Risks and Mitigations

Risk: a person could write a matching subject — mitigated by the strict subject
and file allowlist and by review requirements.

## 34. Known Limitations

Dependabot pull requests still need a human-authored record and trailer change
before merge; the canonical workflow documents this step.

## 35. Implementation Deviations

Record deviations.

## 36. Implementation Progress

2026-12-27: Causes diagnosed; Dependabot configuration, Commitlint ignore, and
narrow validator policy implemented with tests; documentation and decisions
recorded.

## 37. Related Resources

`.github/dependabot.yml`, `commitlint.config.mjs`,
`scripts/implementation-governance.mjs`,
`docs/engineering/DEPENDENCY_REGISTRY.md`, IMP-0054.

## 38. Final Outcome

Automated dependency commits are accepted only through a narrow tested policy
and Dependabot now emits Conventional metadata; accepted updates are validated
independently.

## 39. Validation Plan

Run `pnpm exec vitest run scripts/implementation-governance.test.mjs`,
`pnpm implementation:validate`, `pnpm lint`, and `pnpm quality`; confirm
Commitlint accepts `build(deps): Bump ...` and rejects other forms; re-run
accepted Dependabot pull request checks.

## 40. Mandatory Implementation Workflow

1. Read AGENTS and skills. 2. Failed pull requests inspected. 3. Record and
   changelog created. 4. Dependabot configuration updated. 5. Commitlint and
   validator extended. 6. Tests written. 7. Canonical pipeline run. 8. Accepted
   updates validated. 9. Evidence recorded.
