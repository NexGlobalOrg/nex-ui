---
id: IMP-0097
title: "CodeQL pull request analysis"
repository: nex-ui
area: "codeql-analysis"
type: "governance"
status: COMPLETED
created: 2026-12-27
updated: 2026-12-27
completed: 2026-12-27
related_implementations: ["IMP-0096", "IMP-0089"]
related_issues: []
related_pull_requests: ["10"]
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0097 — CodeQL pull request analysis

## 1. Executive Summary

Record the CodeQL workflow that analyzes Nex UI pull requests targeting `main`, pushes to `main` and a weekly schedule, and make its historical commit traceable again. The 2026-12-27 recovery corrected the original commit message (`ci: run CodeQL on pull requests`) to `ci(codeql): enable pull request analysis` with a descriptive body and added this record in the same commit so the push-range governance validator accepts the outgoing history without weakening Commitlint.

## 2. Background and Context

`.github/workflows/codeql.yml` runs the GitHub CodeQL JavaScript/TypeScript analysis with `build-mode: none` on `pull_request` (branch `main`), `push` (branch `main`) and a weekly cron schedule. The workflow was introduced on branch `chore/codeql-on-pull-request` and merged to `main` through pull request #10.

## 3. Problem Statement

The original commit subject had no Conventional Commit scope and no body, so Commitlint rejected it (`scope-empty`, `body-empty`) and the Nex UI pre-push hook could not publish the feature branch. The implementation-traceability validator additionally requires exactly one `Implementation: IMP-####` trailer plus a record file changed in that same commit.

## 4. Motivation

Publishing the accumulated feature branch must not require bypassing Husky, weakening Commitlint rules or rewriting published remote branch history.

## 5. Objectives

Rewrite the unpublished historical commit message with a scoped type, an accurate body and the implementation trailer; preserve authorship and author date; keep the workflow behavior unchanged; document the correction.

## 6. Non-Objectives

Do not change CodeQL languages, triggers, permissions, actions versions or schedules; do not modify `main` or the merged pull request #10; do not force-push any branch.

## 7. Requirements

Conventional Commit type and non-empty lowercase scope, header of at most 72 characters, body lines of at most 100 characters, one `Implementation: IMP-0097` trailer, this record present in the same commit, authorship preserved, no gate weakening.

## 8. Acceptance Criteria

Commitlint accepts the corrected commit; `pnpm implementation:push-range` accepts the outgoing range; the workflow file is byte-identical to the original; this record and its changelog entry exist; the feature branch is pushed without force.

## 9. Existing Implementation Analysis

`945393c` changed only `.github/workflows/codeql.yml`, adding the pull-request trigger block; the commit carried the subject `ci: run CodeQL on pull requests` and only a `Co-authored-by` trailer. The feature branch `feat/complete-design-system-experience` was never published (`git ls-remote origin` lists no branch ref), while pull request #10 already contains an equivalent change on `main` through `1f88e20`.

## 10. Impact Analysis

Only the commit message and the added implementation record change. No workflow, package, consumer or documentation behavior changes.

## 11. Architecture and Design

The record is introduced in the corrected commit so the outgoing range satisfies both Commitlint and the per-commit traceability contract, and remains part of the reviewed history afterwards.

## 12. Alternatives Considered

Bypassing hooks with `--no-verify` was rejected; relaxing `scope-empty`/`body-empty` was rejected; dropping the commit was rejected because it would remove reviewed history; adding an unrelated record edit to an existing record was rejected as inaccurate.

## 13. Technical Decisions

Keep the original author name, email and author date; set a new committer; wrap the approved body text to respect the 100-character body line limit; use type `ci` with scope `codeql`; add this record to the rewritten commit tree.

## 14. Implementation Strategy

Rewrite the unpublished local history with Git plumbing (`read-tree`, `write-tree`, `commit-tree`), updating the two local branch refs, then validate the outgoing range before pushing.

## 15. Atomic Commit Plan

One corrected commit replaces the original CodeQL commit; no additional commit is created for this record.

## 16. Detailed Implementation

Subject `ci(codeql): enable pull request analysis`, body describing pull-request analysis for potential security vulnerabilities before merge, `Implementation: IMP-0097` trailer and the preserved `Co-authored-by` trailer.

## 17. Affected Files and Modules

`.github/workflows/codeql.yml` (unchanged content), `docs/implementation-plan/0097-codeql-pull-request-analysis.md`, `CHANGELOG.md`.

## 18. Public API and Contract Changes

None.

## 19. Dependencies

None.

## 20. Data and State Changes

None.

## 21. Security Considerations

The workflow continues to run read-only repository analysis with `security-events: write` limited to the analysis job; no permission change was introduced.

## 22. Performance Considerations

No change; the workflow triggers are unchanged.

## 23. Accessibility Considerations

Not applicable to CI configuration.

## 24. Internationalization Considerations

None.

## 25. Theme and UI/UX Considerations

None.

## 26. Error Handling

Commitlint and the traceability validator fail loudly on the range; no suppression or ignore entry was added.

## 27. Edge Cases

Pull requests from forks still run the analysis with the same read permissions; the corrected commit preserves both original and new trailers so `git interpret-trailers` parses exactly one implementation trailer.

## 28. Unit Testing Strategy

Configuration-only change; validation relies on Commitlint, the implementation-governance range check and the canonical quality pipeline.

## 29. Actual Unit Test Results

No unit test targets this workflow. The complete Nex UI suite ran with `pnpm quality` during the recovery and passed (72 test files, 415 tests) as recorded in IMP-0096.

## 30. Quality Gate Results

`pnpm exec commitlint` accepts the corrected message; `pnpm implementation:push-range` accepts the rewritten outgoing range; `pnpm quality` passes as recorded in IMP-0096 section 30.

## 31. Migration and Compatibility

No consumer impact; released package artifacts are unaffected.

## 32. Rollback Strategy

Restore the local branch refs from the recovery bundle saved in `git-recovery-backups/nex-ui-20261227-095840.bundle` if the rewrite must be undone.

## 33. Risks and Mitigations

Risk: rewriting an already published branch would break collaborators — mitigated by verifying `git ls-remote origin` contains no branch for the feature branch and that pull request #10's merge commit on `main` is untouched. Risk: dropping trailers — mitigated by preserving `Co-authored-by` alongside the implementation trailer.

## 34. Known Limitations

GitHub retains the original pull request #10 head snapshot (`refs/pull/10/head`); that ref is read-only history and is intentionally not rewritten.

## 35. Implementation Deviations

The approved body text was wrapped onto two lines to satisfy the repository body line-length rule; wording is unchanged.

## 36. Implementation Progress

2026-12-27: original commit message rewritten, this record added to the corrected commit tree, local branch refs updated, outgoing range validated.

## 37. Related Resources

`.github/workflows/codeql.yml`; IMP-0096; IMP-0089; IMP-0057; IMP-0064.

## 38. Final Outcome

The CodeQL commit satisfies Commitlint and implementation traceability, the workflow behavior is unchanged and the feature branch can be published without force-pushing.

## 39. Validation Plan

Run `pnpm exec commitlint` against the corrected message, `pnpm implementation:push-range -- origin` against the outgoing range, `pnpm implementation:validate` and `pnpm quality`; confirm `.github/workflows/codeql.yml` is unchanged by the rewrite and that `git ls-remote origin` still exposes no feature branch before pushing.

## 40. Mandatory Implementation Workflow

1. Read AGENTS instructions. 2. Recovery record updated. 3. History correction defined. 4. Message and record prepared. 5. Commitlint and governance checks executed. 6. Quality gates executed. 7. Range validation passed. 8. Push executed without force. 9. Evidence recorded in IMP-0096.
