---
id: IMP-0001
title: Implementation traceability and commit governance
repository: nex-ui
area: governance
type: governance
status: BLOCKED
created: 2026-12-23
updated: 2026-12-23
completed: null
related_implementations: []
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions:
  - "@gabrielalmeidaflores/nex-ui@0.3.3"
---

# IMP-0001 — Implementation traceability and commit governance

## 1. Executive Summary

Introduce a repeatable, testable record-and-changelog workflow, then enforce
implementation references in commits, hooks, and the existing required CI
quality check. Keep Nex UI independent from NexSignVault and preserve current
package release behavior.

## 2. Background and Context

The package has an established engineering policy, custom governance checks,
Husky hooks, a quality workflow, and a release workflow. The changelog contains
multiple unreleased package sections but no implementation identifiers.
Existing local changes from earlier work must remain outside commits for this
implementation unless a specific staged hunk is attributable to this record.

## 3. Problem Statement

There is no canonical, validated implementation history linking requirements,
decisions, tests, changelog entries, and individual commits. The pre-commit
hook runs source and unit checks; pre-push runs the full quality script, but
there is no commit-message hook or implementation-traceability validation.

## 4. Motivation

Future contributors need durable implementation context and a machine-checkable
link from each new change to its plan and concise changelog summary. Checks
must operate on staged content and must not silently include unrelated work.

## 5. Objectives

- Add a versioned implementation-record format, template, and identifier
  allocator.
- Validate record metadata, required sections, lifecycle state, and changelog
  references through the normal lint and quality commands.
- Require Conventional Commit messages with an `Implementation` trailer.
- Integrate staged-snapshot and commit-range checks with Husky and CI.
- Update relevant agent instructions, skills, tests, and Graphify knowledge.

## 6. Non-Objectives

- Do not alter package APIs, release versions, package publication, or remote
  repository settings.
- Do not rewrite existing commits or invent historical plans and validation.
- Do not add browser, E2E, or integration tests.

## 7. Requirements

Use sequential repository-local `IMP-####` identifiers, descriptive
kebab-case filenames, YAML frontmatter, and the documented numbered record
including its Validation Plan section
structure. Keep the changelog concise and retain existing release content.
Require conventional commit type and scope, a focused body, and a valid
implementation trailer. Run static validation from lint; validate Git state in
hooks and CI. Preserve zero-suppression and unit-test policies.

## 8. Acceptance Criteria

- A documented schema, lifecycle, template, and `implementation:new` workflow
  exist.
- Unit tests cover valid and invalid records, changelog references, commit
  messages, and staged index behavior.
- Lint and quality commands invoke the appropriate governance checks.
- Commitlint and Husky enforce messages and staged traceability locally.
- Existing required CI check `quality` includes governance and commit-range
  validation.
- Agent and skill guidance matches the implemented workflow.
- New commits include only this task's changes and pass applicable checks.

## 9. Existing Implementation Analysis

`CHANGELOG.md` contains package history and several unreleased version
sections. `.husky/pre-commit` runs source-comment, lint, type, unit, and docs
checks; `.husky/pre-push` runs `pnpm quality`. No Commitlint configuration or
commit-msg hook exists. `.github/workflows/quality.yml` runs `pnpm quality`
and is a required check under the active `main` ruleset. The ruleset allows
squash merges, requires linear history and PRs, and requires `quality`,
CodeQL, and JavaScript/TypeScript analysis. No implementation-plan or ADR
directory exists.

## 10. Impact Analysis

Expected impact: root documentation, `scripts/`, package scripts and
development dependencies, `.husky/`, `.github/workflows/`, tests, agent/skill
governance, changelog, and generated Graphify artifacts. No public component,
consumer contract, runtime dependency, or package output is intended to
change. The current worktree already contains extensive unrelated changes;
staging must be restricted to attributable files or hunks.

## 11. Architecture and Design

Keep static file and cross-file rules in a repository governance module.
Use the Git index as the source for staged-snapshot checks. Keep source-code
rules in the existing ESLint plugin. Use the existing `quality` workflow as
the required CI status context rather than creating a second required check.

## 12. Alternatives Considered

- **Commit-message-only validation:** rejected because it cannot prove the
  referenced record and changelog entry exist in the staged tree.
- **A disconnected validation script:** rejected because developers and CI
  could omit it; integrate static checks into lint and Git checks into hooks.
- **A shared cross-repository package:** rejected because Nex UI is an
  independent package and each repository owns its local records and gates.

## 13. Technical Decisions

Use repository-local identifiers and records, Keep a Changelog categories,
Conventional Commits 1.0.0, semantic commit trailers, and existing pnpm,
Vitest, Husky, ESLint, and GitHub Actions infrastructure. Remote rulesets
remain unchanged; the existing required `quality` check is the enforcement
point.

## 14. Implementation Strategy

Create records and templates first; add tested governance primitives and the
record-creation command; integrate lint, Commitlint, and Git hooks; add CI
range validation; update agent/skill instructions; refresh Graphify; then run
focused unit and static checks. Update this record and changelog as actual
steps complete.

## 15. Atomic Commit Plan

1. Establish record schema, template, and baseline documentation.
2. Add and test governance validation and record creation.
3. Add Commitlint and hook enforcement.
4. Integrate CI and permanent agent/skill policy.
5. Record validation evidence and refresh Graphify.

Each commit must be independently coherent and include this record, an
accurate changelog reference, relevant tests, and `Implementation: IMP-0001`.

## 16. Detailed Implementation

Added the record index and template; metadata, lifecycle, section, changelog,
and link validation; a record-draft builder; staged-index and commit-message
checks; Commitlint and Husky enforcement; commit-range validation in the
existing required quality job; and release record validation. Updated quality,
release, agent, and skill guidance and refreshed Graphify. Existing package
quality and publication steps were not replaced.

## 17. Affected Files and Modules

Planned: `docs/implementation-plan/`, `CHANGELOG.md`, `scripts/`,
`package.json`, `pnpm-lock.yaml`, `.husky/`, `.github/workflows/`, relevant
`.github/agents/`, `.github/skills/`, governance tests, and `graphify-out/`.

## 18. Public API and Contract Changes

Not applicable: no exported package API or consumer contract change is planned.

## 19. Dependencies

Reuse pnpm, Vitest, Husky, ESLint, and GitHub Actions. Add Commitlint only if
the repository has no compatible existing commit-message validator. Select a
metadata parser based on existing installed dependencies before changing the
manifest.

## 20. Data and State Changes

Introduce documentation metadata and validation state only. No application
data, persisted user state, or package runtime state changes are planned.

## 21. Security Considerations

Do not add credentials or send source content to external services. Treat Git
paths and Markdown links as untrusted input; avoid shell evaluation and
path traversal in the allocator and validators.

## 22. Performance Considerations

Governance checks should be bounded by repository files and commits in the
requested range. Avoid full-history scanning on every local commit.

## 23. Accessibility Considerations

Not applicable to this repository-governance change; no user interface or
assistive-technology behavior changes are planned.

## 24. Internationalization Considerations

Implementation records, changelog entries, commit messages, and tooling
messages remain in English; application locale resources are unaffected.

## 25. Theme and UI/UX Considerations

Not applicable: no package UI behavior or visual styling changes are planned.

## 26. Error Handling

Validators must report the affected path, identifier, or commit and exit
nonzero on invalid data. Hooks and CI must propagate failures without fallback
success or suppression.

## 27. Edge Cases

Cover empty history, initial/bootstrap commits, shallow CI checkouts,
partially staged files, renames, deletions, multiple records, unresolved
references, and legacy commits predating enforcement.

## 28. Unit Testing Strategy

Use focused Vitest unit tests and isolated temporary Git repositories or
fixtures. Preserve existing coverage thresholds and do not add E2E or
integration suites.

## 29. Actual Unit Test Results

The focused traceability suite passed 8 tests. The package unit suite passed
27 Vitest files and 114 tests with coverage: 90.43% statements, 85.96%
branches, 92.35% functions, and 90.32% lines.

## 30. Quality Gate Results

All applicable non-E2E checks passed: source-comment validation, lint,
typecheck, Stylelint, theme tokens, dependency architecture, unit tests,
documentation governance, formatting, package build, package verification,
and isolated consumer verification. The suite was run under the then-current
repository constraints and is now recorded as legacy historical evidence.
Browser automation infrastructure was removed by a later unit-only policy.
Commitlint accepted a valid message and rejected an incomplete one. The range
command correctly rejected the current committed baseline, whose tree
predates this uncommitted record and changelog.

## 31. Migration and Compatibility

Do not rewrite historical commit messages. Enforce the policy only for new
commits in the current staged snapshot and the CI range under review. Existing
unreleased changelog content must remain intact.

## 32. Rollback Strategy

Revert only task-specific commits without rewriting history. Retain the
implementation record as historical evidence and revise its status and
changelog entry if the system is cancelled or superseded.

## 33. Risks and Mitigations

- Existing unstaged changes can be accidentally included; inspect the index
  and stage only scoped files or hunks.
- Squash-only merge policy consolidates development commits on `main`; retain
  IMP references in the squash message and do not alter remote policy.
- Local hooks can be bypassed; CI must validate the PR commit range.

## 34. Known Limitations

Hosted CI and branch protection cannot be verified through local execution.
The branch ruleset is read-only for this task. Existing commits remain
unannotated by design. No local commit was created because the worktree
contains extensive preexisting changes, including files with mixed ownership;
staging them safely requires a clean attributable baseline. The exact incoming
range cannot pass until these changes are committed.

## 35. Implementation Deviations

No functional scope deviation. The release workflow gained an explicit
record/changelog check. Local atomic commits were deferred because the current
worktree cannot be safely separated from preexisting changes.

## 36. Implementation Progress

- A — Repository discovery: complete. Verified current hooks, changelog,
  quality/release workflows, active branch ruleset, and dirty worktree.
- B — Traceability policy and templates: complete.
- C — Validator, allocator, Commitlint, and hooks: complete and unit-tested.
- D — Required CI range and release record validation: complete; remote
  rulesets unchanged.
- E — Agent/skill guidance and Graphify refresh: complete.
- F — Applicable non-E2E quality validation: complete; E2E was not run.
- G — Atomic commits: blocked until the preexisting worktree is safely
  attributable and staged without unrelated changes.

## 37. Related Resources

- [Nex UI engineering instructions](../../AGENTS.md)
- [Quality gates](../engineering/QUALITY_GATES.md)
- [Source documentation policy](../engineering/SOURCE_CODE_DOCUMENTATION.md)
- [Agent ecosystem](../engineering/AGENT_ECOSYSTEM.md)

## 38. Final Outcome

Blocked after implementation and applicable validation. No commit was created
because the existing mixed worktree cannot be safely staged as task-only
changes. The record remains `BLOCKED` until an attributable atomic commit can
be produced without including unrelated work.

## 39. Validation Plan

Validate this change by running the focused tests described in section 28,
recording their observed results in section 29, and then running `pnpm
quality` and recording applicable gate outcomes in section 30. Confirm each
acceptance criterion in section 8 with observed evidence, repeat any manual
visual or behavioral checks named in this record, and follow this plan during
implementation before marking the record complete.
