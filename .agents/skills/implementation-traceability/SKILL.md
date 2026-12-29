---
name: implementation-traceability
description: Maintain Nex UI implementation records, changelog links, Conventional Commits, and Git-aware validation.
---

# Implementation traceability

## Activation

Use before substantive package, architecture, dependency, tooling, CI, or
quality-policy changes. Also use when reviewing implementation records,
changelog links, commit messages, hooks, release checks, or commit ranges.

## Scope and ownership

Owns the mandatory implementation workflow, numbered records, changelog links, commit/PR trailers, hook validation, and lifecycle evidence. Does not own product implementation or remote repository settings.

## Prerequisites

Read `docs/engineering/implementation-workflow.md`, `docs/engineering/implementation-traceability.md`, `docs/implementation-plan/TEMPLATE.md`, `commitlint.config.mjs`, and current hooks/workflows.

## Implementation

1. Read
   the [mandatory implementation workflow](../../../docs/engineering/implementation-workflow.md),
   [the canonical traceability policy](../../../docs/engineering/implementation-traceability.md),
   the record index, template, and applicable `AGENTS.md` instructions. Work on
   a dedicated branch from the updated base, never directly on `main`; obtain
   independent plan review before implementation and independent PR review of
   the actual diff, reviewed HEAD/base and required CI before leaving the PR
   open for manual owner merge. Never auto-merge or bypass hooks.
2. Allocate the next unused repository-local `IMP-###` identifier. Create or
   update the record, including its concrete Validation Plan and mandatory
   workflow checklist, and one concise linked `CHANGELOG.md` `[Unreleased]`
   entry before substantive work.
3. Implement only the planned scope; add or update focused unit tests and
   execute applicable skills, lint, affected tests, type checks, and
   build/architecture checks.
4. Correct every introduced or affected violation at its source. Record exact
   commands and actual outcomes; never claim an unexecuted check passed.
5. Record verified decisions, affected paths, tests, and limitations. Keep
   status accurate; do not fabricate history or release metadata.
6. Use a scoped English Conventional Commit with a meaningful body and
   `Implementation: IMP-###`. Commit completed, coherent units atomically as
   each feature, fix, or documentation change finishes; never batch unrelated
   work. Use qualified related-record trailers only for actual cross-repository
   changes.
7. Plan the squash message before opening a pull request: the pull request
   title is the Conventional Commit header and its body becomes the squash
   body, so it must end with one `Implementation: IMP-###` trailer per
   changed record, follow the 100-character body limit, and never rely on
   GitHub's own multi-commit bullets unless every section keeps its reference.
8. Follow the record's Validation Plan while implementing, record actual
   results, and mark work complete only after acceptance criteria and
   applicable checks pass. Preserve package versions, published release
   behavior, and historical commits.

## Prohibited patterns

Do not skip the plan or changelog, use wrong trailers, rewrite history, bypass hooks, stage unrelated work, claim unexecuted checks, or mark delivery states without observed evidence.

## Related skills

`quality-gate-integrity`, `project-compliance-audit`, `source-code-documentation`.

## Validation

- `pnpm implementation:validate` checks current record and changelog files.
- `pnpm implementation:validate -- --staged` checks the Git index snapshot.
- The `commit-msg` hook runs Commitlint and verifies the staged record.
- `pnpm lint:commits -- <base-sha> <head-sha>` checks a committed range through
  the centralized `resolveCommitRange` resolver; quality, pages, and release
  CI use this check with full history and pass raw `BASE_SHA`, `HEAD_SHA`, and
  `DEFAULT_BRANCH` values. Resolution precedence: an explicit all-zero base
  validates full reachable history including the root commit; a resolvable
  non-zero base validates exactly `base..head`; a missing non-zero base after a
  history rewrite uses the merge base with `origin/<default>`, then
  `refs/heads/<default>`, before full history; an empty range validates the
  head commit itself; unexpected Git failures throw. Regular commits and
  GitHub squash messages (PR title and body, or the documented multi-commit
  `* subject` section shape) share one rule set: at least one implementation
  reference, and every reference must exist, be changed by that commit, and
  carry an `[Unreleased]` changelog entry.
- `pnpm implementation:pr -- <base-sha> <head-sha> <message-file>` applies the
  same rules to a pull request title and body before the squash merge.
- The release workflow validates the incoming commit range and runs the
  complete package quality pipeline before version planning, publication, and
  final tag/release creation. Automated Release Please release PR commits are
  recognized only in the exact documented narrow shape.
- Run the unit-only `pnpm quality` only after verifying that no transitive
  script invokes browser, E2E, integration, or visual automation.

Validation scripts: `scripts/governance/validate-implementation-records.mjs`.
Configuration files: `commitlint.config.mjs`, `package.json`, `.github/workflows/quality.yml`.
Regression tests: `scripts/governance/validate-implementation-records.test.mjs`, `scripts/governance/validate-workflow-policy.test.mjs`.

## Remediation

Correct the canonical record, changelog, staged snapshot, or new commit.
Never stage unrelated changes, amend or rewrite historical commits, suppress
findings, or make remote protection changes without explicit authorization.

## Definition of done

Every active change has an accurate record and linked changelog entry; local
and CI checks match the policy; test and quality outcomes are recorded; no
unrelated work or remote changes were included.

## Lifecycle evidence

Records use statuses `PLANNED`, `IN_PROGRESS`, `LOCALLY_VALIDATED`, `AWAITING_DELIVERY`, `BLOCKED`, `COMPLETED` (and historical `CANCELLED`/`SUPERSEDED`). Locally validated/awaiting-delivery records require completed unit-test and quality evidence and a pending delivery action or blocker; blocked records require the precise blocker and resolution action. Do not start unrelated work while an implementation is incomplete in the same repository or dependency chain; local quality is not remote delivery.

## Evidence

Record plan identifier, changelog entry, exact validation commands and results, commit subject/trailer, PR message validation, CI results, and honest lifecycle status.
