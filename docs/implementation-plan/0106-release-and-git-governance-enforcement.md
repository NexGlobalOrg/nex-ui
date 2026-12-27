---
id: IMP-0106
title: "Release and Git governance enforcement"
repository: nex-ui
area: "governance"
type: "governance"
status: IN_PROGRESS
created: 2026-12-27
updated: 2026-12-27
completed: null
related_implementations: ["IMP-0099", "IMP-0105"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0106 — Release and Git governance enforcement

## 1. Executive Summary

Audit the Git and release governance that was built across the previous
records, add regression fixtures that reproduce the GitHub-generated squash
messages that previously failed, and record the agent execution obligations in
`AGENTS.md`.

## 2. Background and Context

Commitlint, Husky hooks, the implementation-governance validator, the pull
request template, squash settings, commit-range validation, the release
policy, and the dependency policy are already in place. Two historical GitHub
squash messages (`2f3473d` and the co-author-paragraph shape) failed before the
validator supported both generated footer layouts.

## 3. Problem Statement

Nothing pinned those exact historical message shapes in tests, so a future
change could regress them, and the execution obligations expected from agents
were scattered across documents.

## 4. Motivation

Regression fixtures and explicit agent obligations prevent recurrence of the
traceability, squash, and automation failures.

## 5. Objectives

Audit the existing rules, add fixtures for both historical squash shapes and a
negative case, document agent obligations, and run the canonical pipeline.

## 6. Non-Objectives

Do not rewrite any existing governance rule, hook, or validator contract.

## 7. Requirements

Fixtures assert both generated footer layouts still validate with real
implementation references, and the negative case still fails.

## 8. Acceptance Criteria

The regression suite passes with the added fixtures; `pnpm quality` passes;
`AGENTS.md` states the agent obligations.

## 9. Existing Implementation Analysis

`parseSquashCommitSections`, `stripGeneratedFooter`,
`validateCommitTraceability`, `validateCommitRange`, and
`validatePullRequest` already implement the documented contracts;
`AGENTS.md` covered suppression but not the Git-operation obligations.

## 10. Impact Analysis

`scripts/implementation-governance.test.mjs`, `AGENTS.md`, `CHANGELOG.md`, and
this record.

## 11. Architecture and Design

Fixtures live in the validator suite and exercise the public helpers; no new
production code is needed.

## 12. Alternatives Considered

Adding new validator code was rejected because the audit found no gap.

## 13. Technical Decisions

Fixtures reproduce the multi-commit bullet shape with two implementations and
the single-commit co-author paragraph shape, plus a negative message without
references.

## 14. Implementation Strategy

Add the fixtures, document the obligations, run focused tests and `pnpm
quality`, then commit and open the pull request.

## 15. Atomic Commit Plan

One commit: `test(governance): pin historical squash fixtures`.

## 16. Detailed Implementation

The fixtures assert parsed section subjects, generated footer stripping, and
the traceability result for valid references.

## 17. Affected Files and Modules

See section 10.

## 18. Public API and Contract Changes

None.

## 19. Dependencies

None.

## 20. Data and State Changes

None.

## 21. Security Considerations

No gate is weakened; the negative fixture keeps invalid messages rejected.

## 22. Performance Considerations

None.

## 23. Accessibility Considerations

Not applicable.

## 24. Internationalization Considerations

None.

## 25. Theme and UI/UX Considerations

None.

## 26. Error Handling

Findings remain actionable through the existing messages.

## 27. Edge Cases

Multi-commit bullets, separator footer, co-author paragraph, and missing
references.

## 28. Unit Testing Strategy

The added fixtures extend `scripts/implementation-governance.test.mjs`.

## 29. Actual Unit Test Results

`pnpm exec vitest run scripts/implementation-governance.test.mjs` → 1 file,
23 tests passed (three new historical squash fixtures).

## 30. Quality Gate Results

`pnpm quality` exited 0 with 74 test files and 437 tests, coverage 94.84%
statements, 88.33% branches, 97.89% functions, and 94.89% lines.

## 31. Migration and Compatibility

No behavioural change.

## 32. Rollback Strategy

Revert the fixtures and documentation commit.

## 33. Risks and Mitigations

Risk: fixtures drift from the real messages — mitigated by copying the
recorded historical shapes.

## 34. Known Limitations

Fixtures reproduce the recorded message text rather than the full GitHub
payload.

## 35. Implementation Deviations

None.

## 36. Implementation Progress

2026-12-27: Audit completed; regression fixtures and agent obligations added;
validation executed.

## 37. Related Resources

`scripts/implementation-governance.test.mjs`, `AGENTS.md`, IMP-0099, IMP-0104.

## 38. Final Outcome

The historical squash shapes and the agent obligations are pinned in tests and
documentation.

## 39. Validation Plan

Run `pnpm exec vitest run scripts/implementation-governance.test.mjs`,
`pnpm implementation:validate`, `pnpm lint`, and `pnpm quality`.

## 40. Mandatory Implementation Workflow

1. Read AGENTS and skills. 2. Audit completed. 3. Record and changelog created.
2. Fixtures and obligations added. 5. Focused tests run. 6. Canonical pipeline
   run. 7. Evidence recorded.
