---
name: implementation-traceability
description: Maintain Nex UI implementation records, changelog links, Conventional Commits, and Git-aware validation.
---

# Implementation traceability

## Activation

Use before substantive package, architecture, dependency, tooling, CI, or
quality-policy changes. Also use when reviewing implementation records,
changelog links, commit messages, hooks, release checks, or commit ranges.

## Implementation

1. Read
   the [mandatory implementation workflow](../../../docs/engineering/IMPLEMENTATION_WORKFLOW.md),
   [the canonical traceability policy](../../../docs/engineering/IMPLEMENTATION_TRACEABILITY.md),
   the record index, template, and applicable `AGENTS.md` instructions.
2. Allocate the next unused repository-local `IMP-####` identifier. Create or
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
   `Implementation: IMP-####`. Commit completed, coherent units atomically as
   each feature, fix, or documentation change finishes; never batch unrelated
   work. Use qualified related-record trailers only for actual cross-repository
   changes.
7. Follow the record's Validation Plan while implementing, record actual
   results, and mark work complete only after acceptance criteria and
   applicable checks pass. Preserve package versions, published release
   behavior, and historical commits.

## Validation

- `pnpm implementation:validate` checks current record and changelog files.
- `pnpm implementation:validate -- --staged` checks the Git index snapshot.
- The `commit-msg` hook runs Commitlint and verifies the staged record.
- `pnpm lint:commits -- <base-sha> <head-sha>` checks a committed range;
  quality CI uses this check and fetches full history.
- The release workflow validates the incoming commit range and runs the
  complete package quality pipeline before version planning, publication, and
  final tag/release creation. Automated Release Please release PR commits are
  recognized only in the exact documented narrow shape.
- Run the unit-only `pnpm quality` only after verifying that no transitive
  script invokes browser, E2E, integration, or visual automation.

## Remediation

Correct the canonical record, changelog, staged snapshot, or new commit.
Never stage unrelated changes, amend or rewrite historical commits, suppress
findings, or make remote protection changes without explicit authorization.

## Definition of done

Every active change has an accurate record and linked changelog entry; local
and CI checks match the policy; test and quality outcomes are recorded; no
unrelated work or remote changes were included.
