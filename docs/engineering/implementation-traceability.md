# Implementation traceability

This repository policy supplements
[Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/),
[Semantic Versioning 2.0.0](https://semver.org/), and
[Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/). Those are
external standards; the `IMP-###` records, mandatory record sections,
commit-body requirements, hooks, and validation rules below are Nex UI
conventions.

## Mandatory workflow

Every feature, fix, refactor, documentation, dependency, and configuration
change follows the
[mandatory implementation workflow](./implementation-workflow.md). The record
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

GitHub appends a pull request number suffix to squash subjects, so a subject
that fits the 72-character header limit before the ` (#N)` suffix is accepted;
the pull request message itself is still validated without that suffix before
merge.

Every ordinary implementation commit ends with
`Implementation: IMP-###`. Use `Related-Implementation:` for another
repository's identifier. Breaking changes follow Conventional Commits and
document old/new contracts, affected consumers, migration, and rollback.
Commit completed, coherent units of work atomically as each feature, fix, or
documentation change is finished; do not batch unrelated work. Development
commits must remain coherent and independently valid. The hosted `main`
ruleset currently allows squash merging only; preserve that policy and retain
implementation references in the final squash message.

## Pull requests and squash merges

Delivery follows the permanent tool-independent standard in
[the implementation workflow](./implementation-workflow.md): work on a
dedicated branch from the updated base, never directly on `main`; open a pull
request with accurate scope, motivation, changes and validation evidence;
independently review the actual diff, traceability, architecture, security,
documentation, stale data, reviewed HEAD, base freshness and required CI
checks; correct findings and rerun validations; and leave the PR open for
manual owner merge. Never automatically merge, enable auto-merge or bypass
hooks and branch protection.

The hosted `main` ruleset allows squash merging only, and the repository is
configured so a squash commit uses the **pull request title as the subject and
the pull request body as the body**. You are therefore responsible for the
message that lands on `main` before the merge happens.

- The pull request title is the Conventional Commit header: `type(scope):`
  plus an imperative description, at most 72 characters, no trailing
  punctuation.
- The pull request body is the squash body. Keep every line within 100
  characters, because the body is committed verbatim.
- End the pull request body with one `Implementation: IMP-###` line for each
  implementation record the pull request changes, kept as the final paragraph
  so Git parses them as trailers. Multi-record pull requests carry one trailer
  per record; a single trailer covers single-record work.
- Every referenced identifier must name a real implementation record in the
  validated tree, that record must be changed by the same commit or pull
  request, and it must have an `[Unreleased]` changelog entry. Unknown,
  malformed, repeated, unchanged, or unreleased references fail validation.
- `.github/PULL_REQUEST_TEMPLATE.md` carries this contract.
  `pnpm implementation:pr -- <base-sha> <head-sha> <message-file>` applies the
  same Commitlint and traceability rules to the pull request message in the
  required `quality` workflow job, so the squash message cannot differ from a
  locally validated commit.

### GitHub multi-commit squash messages

GitHub can still produce its own multi-commit squash body when a pull request
is squashed from a list of commit messages. That shape lists every source
commit as a `* subject` section, followed by a `---------` separator and
generated trailers. The validator reads that documented shape section by
section:

- each section is validated as its own commit message, including Commitlint on
  its subject and body;
- each section must carry at least one valid `Implementation: IMP-###`
  trailer, and every referenced record must exist, be changed by the squash
  commit, and have an `[Unreleased]` changelog entry;
- several implementation identifiers are accepted, exactly like the pull
  request body form;
- any other message, including markdown bullet lists in an ordinary commit
  body, keeps the ordinary single-format rules.

No blanket exception exists for historical commits. Configuration of squash
messages plus this validator support made the already-published squash commit
on `main` valid under the ordinary rules; the commit itself was not rewritten.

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
- `pnpm implementation:pr -- <base-sha> <head-sha> <message-file>` validates a
  pull request title and body as its future squash commit message.
- The existing required `quality` CI status validates records, changelog,
  commit conventions, the incoming commit range, and on pull requests the pull
  request message itself. Workflows pass raw base, head, and default-branch
  values; the governance validator owns all commit-range resolution.
- `resolveCommitRange(base, head, options)` in
  `scripts/governance/validate-implementation-records.mjs` resolves ranges
  deterministically and fail-closed. An explicit all-zero base validates the
  complete history reachable from head, including the root commit, and never
  consults a merge base. A resolvable non-zero base validates exactly
  `base..head`, or the head commit itself when that range is empty. A missing
  non-zero base (for example a pre-reset `github.event.before`) uses the merge
  base with `refs/remotes/origin/<default-branch>`, then
  `refs/heads/<default-branch>`, and otherwise validates the complete reachable
  history including the root commit. An unresolvable head, an empty base, or an
  unexpected Git failure throws with command context instead of passing
  silently. The default branch comes from `options.defaultBranch`, then the
  `DEFAULT_BRANCH` environment variable, then `main`.
- Pre-push new-branch updates resolve their base from
  `refs/remotes/<remote>/<branch>`, then the merge base with the default branch,
  then the all-zero full-history base. Pull request validation compares changed
  paths from the merge base of base and head, applies the same default-branch
  merge-base fallback for an unresolvable base, and treats every head-tree path
  as changed when no merge base exists.

Failures must be actionable and nonzero. No validator may stage files,
discard user changes, amend commits, or swallow a failure. The CI workflow
uses full Git history for reliable ranges; legacy commits outside the new
range remain unchanged. A new-branch CI push with an all-zero base validates
full history, while an unresolvable non-zero base uses the default-branch
merge-base fallback described above.

## Release and remote governance

The release workflow triggers on `main` pushes and explicit manual dispatch. It
validates the incoming commit range and runs the complete quality pipeline
before Release Please version planning, build and consumer verification,
idempotent GitHub Packages publication, and post-publication tag/GitHub Release
creation. Release PR commits use the narrow automated-release policy described
above. The `main` ruleset already requires the `quality` status, so new
governance checks must remain inside that job. Remote rule or setting changes
require separate authorization.

## Lifecycle evidence and sequencing

Status values distinguish planned, in-progress, locally validated, awaiting
delivery, blocked, and completed work. `LOCALLY_VALIDATED` requires completed
unit-test and quality evidence; `AWAITING_DELIVERY` records the pending commit,
pull request, CI, or merge action or precise blocker; `COMPLETED` requires the
repository completion date and observed delivery/post-merge evidence. Strict
prospective sequencing blocks later active or completed work behind an earlier
active record. A later record may proceed only when its frontmatter lists every
earlier active blocker in `remediation_of` and provides a substantive
`remediation_reason`; earlier-only targets prevent circular remediation chains.
Only the current `IMP-###` records participate in governance validation.

## Repository tooling ownership

Repository quality commands are self-contained and do not depend on external
workflow orchestration or sibling repositories. `Nex UI` owns its repository-specific
tooling and OpenCode configuration; shared workspace/global configuration is
outside this repository.

## Configuration ownership

- **Global:** `~/.config/opencode/opencode.jsonc` owns user-global MCP servers,
  global plugins, and global agents/skills in `~/.config/opencode/`.
- **Workspace:** `nex-workspace/opencode.jsonc` owns shared workspace
  configuration and shared skill sources.
- **Repository:** this repository's root `opencode.jsonc` retains only
  repository-specific discovery. Shared orchestration keys such as `plugins`
  and global MCP servers must not be duplicated here. Project-specific MCP
  integrations may still be configured under `mcp.servers` when they are not
  shared global servers.

## Validation

`pnpm lint` validates repository-specific configuration ownership, documentation
references, and policy consistency without requiring external orchestration.

See [repository hygiene](./repository-hygiene.md) and [quality gates](./quality-gates.md).
