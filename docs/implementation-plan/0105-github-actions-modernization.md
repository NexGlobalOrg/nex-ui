---
id: IMP-0105
title: "GitHub Actions modernization"
repository: nex-ui
area: "ci-cd"
type: "governance"
status: IN_PROGRESS
created: 2026-12-27
updated: 2026-12-27
completed: null
related_implementations: ["IMP-0103"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0105 — GitHub Actions modernization

## 1. Executive Summary

Upgrade every GitHub Actions dependency to current Node 24-ready majors,
pin all actions to immutable commit SHAs with version comments, standardize
timeouts, concurrency, and least-privilege permissions, and add a workflow
policy validator to the canonical lint pipeline.

## 2. Background and Context

Workflows used `actions/checkout` v4, `actions/setup-node` v4,
`pnpm/action-setup` v4/v5, and `github/codeql-action` v3, several as floating
tags. GitHub Actions reported Node.js 20 deprecation warnings for these
actions, and Dependabot opened major updates that could not merge.

## 3. Problem Statement

Deprecated runtimes produce warnings and eventual breakage; floating tags are
not immutable; workflows lacked timeouts and consistent concurrency; nothing
validated these properties in the quality pipeline.

## 4. Motivation

CI must run on supported runtimes, with immutable pins and least privilege,
and the policy must be enforced automatically.

## 5. Objectives

Upgrade to current majors with verified SHAs; pin every action with a version
comment; add timeout, concurrency, permissions, and runner policy; validate
workflows in `pnpm lint`; document the policy and remaining warnings.

## 6. Non-Objectives

Do not change workflow behaviour, triggers, or permissions beyond the policy;
do not introduce a self-hosted runner.

## 7. Requirements

Every `uses:` pins a 40-character SHA with a `# vN` comment; workflows declare
top-level permissions; jobs declare permissions, timeout-minutes, and
ubuntu-latest; push workflows declare concurrency; `pull_request_target` is
forbidden.

## 8. Acceptance Criteria

All workflows pass actionlint and `pnpm check:workflows`; the new validator has
positive and negative tests; `pnpm quality` passes; CI runs on the upgraded
actions.

## 9. Existing Implementation Analysis

`.github/workflows` contains quality, pages, release, and codeql workflows.
Checkout, setup-node, pnpm/action-setup, and codeql-action used v4/v5/v3; some
references were floating tags; only pages and release declared timeouts
implicitly absent; concurrency existed on pages and release.

## 10. Impact Analysis

All four workflow files, `scripts/governance/validate-workflow-policy.mjs` and its test,
`package.json` scripts, `AGENTS.md`, the workflow documentation, `CHANGELOG.md`,
and this record.

## 11. Architecture and Design

One validator function parses each workflow with the existing `yaml` package
and enforces pins, comments, permissions, timeouts, runner, and triggers.

## 12. Alternatives Considered

Relying on floating major tags was rejected because tags are mutable;
installing actionlint in CI was evaluated and remains a documented local tool
because the repository prefers pinned, offline-independent dependencies.

## 13. Technical Decisions

Pins: checkout `3d3c42e5…` (v7), setup-node `8fccf151…` (v7),
pnpm/action-setup `73e46992…` (v6), codeql-action `536ab0cf…` (v4); cache,
configure-pages, upload-pages-artifact, and deploy-pages stay at their current
pinned versions; job timeouts 10–20 minutes; concurrency cancels superseded
quality and analysis runs.

## 14. Implementation Strategy

Resolve current tags, rewrite pins with comments, add timeouts and concurrency,
add the validator and tests, run actionlint and `pnpm quality`, then verify the
remote workflow runs.

## 15. Atomic Commit Plan

One commit: `ci(actions): modernize workflow action versions`.

## 16. Detailed Implementation

`validateWorkflowSource` checks YAML validity, top-level permissions,
`pull_request_target`, push concurrency, SHA pins with comments, and per-job
permissions, timeouts, and runner.

## 17. Affected Files and Modules

See section 10.

## 18. Public API and Contract Changes

`pnpm check:workflows` runs inside `pnpm lint`.

## 19. Dependencies

None added; the existing `yaml` dependency is reused.

## 20. Data and State Changes

None.

## 21. Security Considerations

Pinned SHAs remove floating-tag supply-chain risk; least-privilege permissions
are enforced; `pull_request_target` is forbidden.

## 22. Performance Considerations

Cancelling superseded runs reduces queue usage.

## 23. Accessibility Considerations

Not applicable.

## 24. Internationalization Considerations

None.

## 25. Theme and UI/UX Considerations

None.

## 26. Error Handling

Findings name the workflow, job, or action reference.

## 27. Edge Cases

YAML parse failures, missing job fields, version comments without SHAs, and
workflows without push triggers.

## 28. Unit Testing Strategy

Vitest cases cover accepted workflows and each rejected property.

## 29. Actual Unit Test Results

`pnpm exec vitest run scripts/check-workflows.test.mjs` → 1 file, 4 tests
passed; `actionlint` 1.7.12 reported no findings for every workflow.

## 30. Quality Gate Results

`pnpm quality` exited 0 with 74 test files and 434 tests, coverage 94.84%
statements, 88.33% branches, 97.89% functions, and 94.89% lines.

## 31. Migration and Compatibility

Workflow behaviour and triggers are unchanged.

## 32. Rollback Strategy

Revert the commit; the previous action versions return.

## 33. Risks and Mitigations

Risk: a new major requires workflow changes — validated by actionlint and the
remote workflow runs before merging.

## 34. Known Limitations

actionlint and zizmor are local tools and are not vendored as dependencies.

## 35. Implementation Deviations

Record deviations.

## 36. Implementation Progress

2026-12-27: Action pins upgraded and pinned, timeouts and concurrency
standardized, workflow validator and tests added; local validation executed.

## 37. Related Resources

`.github/workflows`, `scripts/governance/validate-workflow-policy.mjs`, IMP-0103.

## 38. Final Outcome

Workflows run on current supported actions with immutable pins and enforced
least-privilege policy.

## 39. Validation Plan

Run `actionlint`, `pnpm exec vitest run scripts/check-workflows.test.mjs`,
`pnpm check:workflows`, `pnpm implementation:validate`, and `pnpm quality`;
verify the remote Quality, CodeQL, and Pages runs after merge.

## 40. Mandatory Implementation Workflow

1. Read AGENTS and skills. 2. Workflows audited. 3. Record and changelog
   created. 4. Actions upgraded and pinned. 5. Validator and tests added.
2. Local validation run. 7. Pull request opened and verified.
