# Implementation traceability

This repository policy supplements
[Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/),
[Semantic Versioning 2.0.0](https://semver.org/), and
[Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/). Those are
external standards; the `IMP-####` records, mandatory record sections,
commit-body requirements, hooks, and validation rules below are Nex UI
conventions.

## Mandatory workflow

Every feature, fix, refactor, documentation, dependency, and configuration
change follows the
[mandatory implementation workflow](./IMPLEMENTATION_WORKFLOW.md). The record
and changelog entry are created and validated before implementation; actual
validation evidence and atomic commit boundaries are completed before closure.

## Record lifecycle

Create one descriptive record under `docs/implementation-plan/` before
substantive work. Its YAML frontmatter is the machine-readable source for
identifier, title, repository, area, type, status, dates, related references,
breaking-change state, and affected package versions. The record template
defines all required technical sections. Unavailable references stay empty;
do not manufacture issue, PR, ADR, release, or test data.

Use the statuses `PLANNED`, `IN_PROGRESS`, `BLOCKED`, `COMPLETED`,
`CANCELLED`, and `SUPERSEDED`. Preserve actual status changes in the record.
Every record must define a concrete Validation Plan before implementation
starts; implementers follow that plan and record the actual test and
quality-gate results. Only mark work complete after acceptance criteria,
tests, and applicable quality checks pass. Record verified evidence as work
proceeds, including meaningful deviations. A retrospective record must identify itself as
retrospective and must not invent original intent.

## Changelog

Maintain a concise `CHANGELOG.md` entry under `[Unreleased]` for each active
meaningful implementation. Use `Added`, `Changed`, `Deprecated`, `Removed`,
`Fixed`, or `Security`, link to the record with a relative path, and keep the
summary consistent with delivered behavior. A planning-only entry must say it
is planned; never imply undelivered functionality. Release sections use
actual versions and dates; do not assign versions before release.

## Commit policy

Use `type(scope): imperative description`, an English subject no longer than
72 characters without trailing punctuation, a meaningful body, and a blank
line before trailers. Body lines are limited to 100 characters except
necessary URLs. Types are `feat`, `fix`, `refactor`, `perf`, `docs`, `test`,
`build`, `ci`, `chore`, `style`, and `revert`. Scope is required and should
name the affected architecture area; do not maintain a closed scope enum.

Every ordinary implementation commit ends with
`Implementation: IMP-####`. Use `Related-Implementation:` for another
repository's identifier. Breaking changes follow Conventional Commits and
document old/new contracts, affected consumers, migration, and rollback.
Commit completed, coherent units of work atomically as each feature, fix, or
documentation change is finished; do not batch unrelated work. Development
commits must remain coherent and independently valid. The hosted `main`
ruleset currently allows squash merging only; preserve that policy and retain
implementation references in the final squash message.

Automated dependency updates, release operations, merge commits, and reverts
must use narrowly defined message forms; none may be a generic enforcement
bypass. Release Please release-PR commits use the exact
`chore(release): release X.Y.Z` subject (optionally with a GitHub PR suffix),
must update only `package.json` and `.release-please-manifest.json`, and must
carry the same version in both files; the range validator checks that narrow
shape instead of ordinary commitlint/trailer rules for those commits only.
Historical commits are not retroactively rewritten.

## Validation ownership

- `pnpm lint` runs source lint and static record/changelog governance.
- `pnpm implementation:validate` validates current repository documents.
- `pnpm implementation:validate -- --staged` validates the Git index snapshot,
  not unstaged working-tree content.
- `commit-msg` runs Commitlint and verifies the trailer against staged records.
- `pre-push` runs the existing full `pnpm quality` gate and outgoing commit
  checks.
- The existing required `quality` CI status validates records, changelog,
  commit conventions, and the incoming commit range.

Failures must be actionable and nonzero. No validator may stage files,
discard user changes, amend commits, or swallow a failure. The CI workflow
uses full Git history for reliable ranges; legacy commits outside the new
range remain unchanged.

## Release and remote governance

The release workflow triggers on `main` pushes and explicit manual dispatch. It
validates the incoming commit range and runs the complete quality pipeline
before Release Please version planning, build and consumer verification,
idempotent GitHub Packages publication, and post-publication tag/GitHub Release
creation. Release PR commits use the narrow automated-release policy described
above. The `main` ruleset already requires the `quality` status, so new
governance checks must remain inside that job. Remote rule or setting changes
require separate authorization.
