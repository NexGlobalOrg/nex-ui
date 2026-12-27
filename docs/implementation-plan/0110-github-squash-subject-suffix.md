---
id: IMP-0110
title: "GitHub squash subject suffix allowance"
repository: nex-ui
area: "governance"
type: "governance"
status: COMPLETED
created: 2026-12-27
updated: 2026-12-27
completed: 2026-12-27
related_implementations: ["IMP-0099"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0110 — GitHub squash subject suffix allowance

## 1. Executive Summary

GitHub appends a ` (#N)` pull request suffix to squash commit subjects, which
pushed an otherwise compliant 67-character subject to 73 characters and failed
`header-max-length` for every range that contained it. Commitlint now ignores
only a subject that fits the 72-character limit before the generated suffix.

## 2. Background and Context

Commit `6c26b1e` on `main` has the subject
`ci(quality): fall back to the merge base when a push base is absent (#23)`.
The Conventional header without the generated suffix is 67 characters.

## 3. Problem Statement

Any range containing that commit failed Commitlint, blocking pushes and
re-validation of rebased pull request branches.

## 4. Motivation

Squash subjects must remain valid without rewriting history or weakening the
header limit for authored messages.

## 5. Objectives

Accept a generated ` (#N)` suffix when the underlying header fits 72
characters; keep rejecting longer authored headers and longer squash subjects.

## 6. Non-Objectives

Do not rewrite `main`, force-push protected branches, or relax other rules.

## 7. Requirements

The ignore rule matches only `^.{1,72} \(#\d+\)$` on the subject line.

## 8. Acceptance Criteria

Commitlint accepts the `6c26b1e` subject, still rejects a longer squash
subject and a longer authored subject; `pnpm quality` passes.

## 9. Existing Implementation Analysis

`commitlint.config.mjs` enforced `header-max-length: 72` with no generated
suffix handling.

## 10. Impact Analysis

`commitlint.config.mjs`, `docs/engineering/IMPLEMENTATION_TRACEABILITY.md`,
`CHANGELOG.md`, and this record.

## 11. Architecture and Design

One narrow `ignores` predicate in Commitlint handles the generated suffix.

## 12. Alternatives Considered

Raising `header-max-length` was rejected because it weakens authored commits.

## 13. Technical Decisions

Regex-based allowance limited to the subject line.

## 14. Implementation Strategy

Add the predicate, document the rule, verify positive and negative cases, run
the canonical pipeline.

## 15. Atomic Commit Plan

One commit: `ci(governance): accept GitHub squash subject suffix`.

## 16. Detailed Implementation

See the predicate in `commitlint.config.mjs`.

## 17. Affected Files and Modules

See section 10.

## 18. Public API and Contract Changes

Commitlint accepts generated squash suffixes.

## 19. Dependencies

None.

## 20. Data and State Changes

None.

## 21. Security Considerations

No validation weakening beyond the generated suffix.

## 22. Performance Considerations

None.

## 23. Accessibility Considerations

Not applicable.

## 24. Internationalization Considerations

None.

## 25. Theme and UI/UX Considerations

None.

## 26. Error Handling

Commitlint still reports the original header-length finding for other messages.

## 27. Edge Cases

Authored headers ending in `(#N)` that exceed 72 characters remain rejected.

## 28. Unit Testing Strategy

Verified with direct `pnpm exec commitlint` invocations for positive and
negative subjects.

## 29. Actual Unit Test Results

`printf 'ci(quality): fall back to the merge base when a push base is absent (#23)\n' | pnpm exec commitlint` accepted; the over-long squash and authored
subjects were rejected.

## 30. Quality Gate Results

`pnpm quality` exited 0 with 75 test files and 440 tests, coverage 94.84%
statements, 88.33% branches, 97.89% functions, and 94.89% lines.

## 31. Migration and Compatibility

Rebased pull request branches can be pushed again.

## 32. Rollback Strategy

Revert the commit.

## 33. Risks and Mitigations

Risk: an authored commit could imitate the suffix — mitigated by the 72
character limit before the suffix.

## 34. Known Limitations

Generated suffixes longer than ` (#9999)` still count against the base limit.

## 35. Implementation Deviations

None.

## 36. Implementation Progress

2026-12-27: Predicate added, behaviour verified.

## 37. Related Resources

`commitlint.config.mjs`, IMP-0099.

## 38. Final Outcome

Generated squash suffixes are accepted without weakening authored subject
limits.

## 39. Validation Plan

Run `pnpm exec commitlint` on the historical subject, an over-long squash
subject, and an over-long authored subject; run `pnpm quality`.

## 40. Mandatory Implementation Workflow

1. Read AGENTS and skills. 2. Problem verified. 3. Record and changelog
   created. 4. Predicate added. 5. Positive and negative cases verified.
2. Canonical pipeline run.
