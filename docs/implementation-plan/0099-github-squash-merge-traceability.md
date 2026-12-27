---
id: IMP-0099
title: "GitHub squash merge and commit traceability"
repository: nex-ui
area: "implementation-traceability"
type: "governance"
status: COMPLETED
created: 2026-12-27
updated: 2026-12-27
completed: 2026-12-27
related_implementations: ["IMP-0096", "IMP-0098"]
related_issues: []
related_pull_requests: ["15"]
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0099 — GitHub squash merge and commit traceability

## 1. Executive Summary

Make implementation traceability compatible with GitHub squash merges. The
repository now generates squash commits from the pull request title and body,
validates that message, accepts the documented GitHub multi-commit squash
shape, and accepts several valid implementation references per commit while
still rejecting missing, malformed, unknown, unchanged, or unreleased ones.

## 2. Background and Context

`main` is protected by a ruleset that allows squash merges only and requires
the `quality` status. The repository previously used GitHub's default squash
body, which lists every source commit as a `* subject` bullet block. Git
trailer parsing reads only the final paragraph, so `Implementation:` lines
inside those blocks were invisible and the required range check failed on
squash commit `2f3473d`.

## 3. Problem Statement

A squash merge produced a commit message whose implementation trailers were
not parseable as trailers, so the post-merge `quality` run and the Deploy
Showcase run rejected the already-reviewed pull request work.

## 4. Motivation

Pull requests must land on `main` with the same Conventional Commit and
implementation-traceability guarantees that local commits satisfy, without
rewriting history or weakening validation.

## 5. Objectives

Configure squash messages from the pull request title and body; validate the
pull request message before merge; accept GitHub multi-commit squash sections;
accept multiple implementation references; keep strict reference validation;
add positive and negative unit tests; document the contract.

## 6. Non-Objectives

Do not rewrite `main`, force-push, add a blanket historical exception, relax
Commitlint rules, or change the protection ruleset.

## 7. Requirements

Same canonical rules locally, in hooks, in pull request validation and on
`main`; each referenced identifier must exist as a record, be changed by the
same commit or pull request, and carry an `[Unreleased]` changelog entry;
malformed or repeated references fail.

## 8. Acceptance Criteria

`pnpm implementation:validate`, Commitlint, the governance unit tests and
`pnpm quality` pass; `pnpm lint:commits -- 1f88e20 2f3473d` passes without an
exception; a pull request message without a valid reference fails; repository
squash settings use the pull request title and body.

## 9. Existing Implementation Analysis

`validateCommitTraceability` required exactly one trailer parsed by
`git interpret-trailers`; `validateCommitRange` passed only the head records;
no pull request message validation existed; repository settings used
`squash_merge_commit_title: COMMIT_OR_PR_TITLE` and
`squash_merge_commit_message: COMMIT_MESSAGES`.

## 10. Impact Analysis

Validator script, its unit tests, the `quality` workflow, the pull request
template, traceability and workflow documentation, the skill, `AGENTS.md`, the
package script list, and repository squash settings.

## 11. Architecture and Design

One traceability rule set serves every environment: `parseSquashCommitSections`
detects the documented multi-commit shape, `implementationReferences` extracts
identifiers, `validateImplementationReferences` validates each identifier, and
`changelogEntryIds` supplies the Unreleased changelog contract.

## 12. Alternatives Considered

Adding a historical exception for `2f3473d` was rejected because the message
shape is legitimate; disabling trailer validation for squash commits was
rejected because it weakens governance; keeping the default squash message was
rejected because it discards pull request trailers.

## 13. Technical Decisions

Set `squash_merge_commit_title` to `PR_TITLE` and `squash_merge_commit_message`
to `PR_BODY` in GitHub; validate the pull request title and body through a new
`pr` command; allow several valid identifiers instead of exactly one; keep
ordinary commits strict by validating every reference.

## 14. Implementation Strategy

Add section parsing and reference validation, extend range validation with
changelog identifiers and per-section Commitlint, add the `pr` command and
workflow step, update templates and documentation, then run the full pipeline.

## 15. Atomic Commit Plan

One commit: `fix(governance): validate GitHub squash merge messages`.

## 16. Detailed Implementation

`parseSquashCommitSections` requires the `* subject` blocks followed by a
`---------` separator and generated trailer lines; anything else is an ordinary
message. Each section must carry its own reference, and Commitlint runs on each
section message as well as the whole commit.

## 17. Affected Files and Modules

`scripts/governance/validate-implementation-records.mjs`,
`scripts/implementation-governance.test.mjs`, `package.json`,
`.github/workflows/quality.yml`, `.github/PULL_REQUEST_TEMPLATE.md`,
`docs/engineering/IMPLEMENTATION_TRACEABILITY.md`,
`docs/engineering/IMPLEMENTATION_WORKFLOW.md`,
`.github/skills/implementation-traceability/SKILL.md`, `AGENTS.md`,
`CHANGELOG.md`, this record.

## 18. Public API and Contract Changes

New exported validator helpers and the `implementation:pr` command; existing
finding texts are preserved apart from the trailer-count message.

## 19. Dependencies

None.

## 20. Data and State Changes

Repository squash-merge message settings now use the pull request title and
body.

## 21. Security Considerations

No permission or rule change; validation runs in the already required
`quality` job.

## 22. Performance Considerations

Section parsing and reference checks are linear in message size; range
validation adds one Commitlint call per squash section.

## 23. Accessibility Considerations

Not applicable.

## 24. Internationalization Considerations

None.

## 25. Theme and UI/UX Considerations

None.

## 26. Error Handling

Findings name the offending section, identifier, or missing changelog entry;
no failure is swallowed and no gate is skipped.

## 27. Edge Cases

Ordinary bodies containing markdown bullets, missing separator, malformed
`Implementation:` values, repeated identifiers, unknown records, unchanged
records, and identifiers without Unreleased changelog entries.

## 28. Unit Testing Strategy

Vitest suites cover both squash shapes, multiple references, every rejection
path, changelog collection, and ordinary-commit behaviour.

## 29. Actual Unit Test Results

`pnpm exec vitest run scripts/implementation-governance.test.mjs` → 1 file,
21 tests passed.

## 30. Quality Gate Results

`node scripts/governance/validate-implementation-records.mjs range 1f88e20 2f3473d` →
implementation traceability checks passed. Full `pnpm quality` executed
before merge and recorded in section 36.

## 31. Migration and Compatibility

Existing ordinary commits keep working; the historical squash commit on `main`
validates without an exception.

## 32. Rollback Strategy

Revert the commit and restore the previous repository squash settings.

## 33. Risks and Mitigations

Risk: a markdown bullet list mimics the squash shape — mitigated by requiring
the separator, trailer-only footer, and per-section references. Risk: an
unrelated record could be referenced — mitigated by requiring the record to be
changed by the same commit and to have an Unreleased changelog entry.

## 34. Known Limitations

The multi-commit section parser accepts only GitHub's documented bullet layout;
other generated layouts fall back to ordinary commit rules.

## 35. Implementation Deviations

The rule changed from exactly one trailer to one or more valid references so a
pull request can cover several implementation records.

## 36. Implementation Progress

2026-12-27: repository squash settings updated to pull request title and body;
validator, tests, workflow, template and documentation updated; full quality
pipeline executed.

2026-12-27: the first merged squash commit showed GitHub appending its
generated `---------` separator and `Co-authored-by` trailer after the pull
request body, so Git's trailer parser saw only the footer and the
implementation references disappeared. `stripGeneratedFooter` now removes the generated footer before trailer
parsing: either the `---------` separator followed exclusively by trailer
lines, or a trailing `Co-authored-by` paragraph GitHub appends without a
separator. Positive and negative tests cover both layouts; the governance
suite passes with 20 tests.

2026-12-27: the Release Please pull request failed "Validate pull request
message" because automated release pull requests carry no implementation
trailer. `validatePullRequest` now applies the same narrow automated release
policy as commit ranges: a `chore(release): release X.Y.Z` message whose
changed paths are exactly `package.json` and `.release-please-manifest.json`
with matching versions skips the trailer requirement and is validated by
`validateAutomatedReleaseCommit`. Other pull requests keep the ordinary
trailer rules, and a focused test covers the release pull request path; the
governance suite passes with 21 tests.

## 37. Related Resources

`scripts/governance/validate-implementation-records.mjs`, IMP-0096, IMP-0098,
`.github/PULL_REQUEST_TEMPLATE.md`.

## 38. Final Outcome

Pull request and squash messages are validated with the same canonical rules as
local commits, and the historical squash commit on `main` passes without an
exception.

## 39. Validation Plan

Run `pnpm exec vitest run scripts/implementation-governance.test.mjs`,
`pnpm implementation:validate`, `node scripts/governance/validate-implementation-records.mjs
range 1f88e20 2f3473d`, and `pnpm quality`; confirm GitHub squash settings use
the pull request title and body and that the pull request `quality` check
validates the message.

## 40. Mandatory Implementation Workflow

1. Read AGENTS instructions. 2. Record created. 3. Validator extended. 4. Tests
   added. 5. Focused suites run. 6. Governance and docs checks run. 7. Full
   `pnpm quality` run. 8. Repository settings updated. 9. Evidence recorded.
2. Changes committed through the protected pull request workflow.
