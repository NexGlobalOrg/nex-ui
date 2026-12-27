---
id: IMP-0055
title: "Production GitHub Actions release pipeline with ordered publish and release creation"
repository: nex-ui
area: "release-automation"
type: "tooling"
status: PLANNED
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations: ["IMP-0054", "IMP-0052", "IMP-0053"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0055 — Production GitHub Actions release pipeline with ordered publish and release creation

## 1. Executive Summary

Build a production-ready GitHub Actions release pipeline for Nex UI that
evaluates eligible releases on every push to `main`, runs the complete quality
pipeline before any mutation, determines the next semantic version, builds and
verifies the distributable package, verifies exports and consumer compatibility,
publishes to GitHub Packages, and only then creates the matching Git tag and
GitHub Release with generated notes. Use a Release Please release-PR plus
split plan/publish/finalize workflow so protected branch rules and required
checks are preserved, permissions are least-privilege per job, retries are
idempotent, and duplicate or concurrent releases are prevented. Do not publish
a real release in this implementation.

## 2. Background and Context

`main` is protected by a ruleset requiring PRs, linear history, squash merges,
and `quality`/CodeQL status checks with no bypass actors. The current release
workflow triggers on `release: published`, which is incompatible with a
`GITHUB_TOKEN`-created release and does not express semantic version
determination before build/publish. IMP-0054 introduced Release Please as the
versioning basis with manifest baseline `0.1.0` and `skip-changelog: true`.
The existing quality command includes source comments, governance, docs,
linting, types, coverage tests, format, build, package verification, and
isolated consumer verification.

## 3. Problem Statement

The release pipeline must satisfy an exact execution order and failure model:
quality must gate all mutations; version calculation must precede artifact
verification and publication; package publication must precede tag/release
creation; protected-branch checks must remain in force; retries must not
republish an existing version; and the existing CI/workflow set must not be
weakened or recursively triggered.

## 4. Motivation

A single ordered pipeline makes releases auditable and safe: any quality or
artifact failure prevents publication, retries complete partial release state
without duplicate versions, branch protections remain authoritative, and
release metadata is synchronized with the exact published artifact.

## 5. Objectives

- Define a release workflow triggered on `push` to `main` (and explicit
  dry-run/manual dispatch) only, never feature branches or PRs.
- Pin external GitHub Actions to immutable commit SHAs and pin Node/pnpm
  versions.
- Run frozen-lockfile install and the complete existing quality pipeline before
  any version or publication mutation.
- Use Release Please manifest state to evaluate release PRs and detect merged
  release candidates without creating tags/releases before publication.
- Build/validate the package with the determined version and verify exports,
  CSS, declarations, peers, and isolated consumer compatibility.
- Publish idempotently to GitHub Packages with least-privilege `packages: write`
  and skip/recover safely when the version already exists.
- Create the Git tag and GitHub Release with Release Please notes only after
  successful publication; handle partial failures and safe retries.
- Add concurrency control, duplicate-version guard, config/script tests, and
  dry-run validation while preserving all existing governance and CI.

## 6. Non-Objectives

- Do not publish a real package, create real tags/releases, or change remote
  package/repository settings in this implementation.
- Do not weaken or remove existing quality, governance, lint, test, docs, or
  branch-protection requirements.
- Do not replace the implementation-based `CHANGELOG.md` governance.
- Do not force-push, bypass rulesets, or add direct main-branch version commits.
- Do not add runtime dependencies or change public package exports.

## 7. Requirements

- Trigger publication only on `main` pushes from the merged release PR path;
  feature branches and pull requests must never publish.
- Order: pinned Node/pnpm -> frozen install -> complete `pnpm quality` ->
  determine semantic version -> build/validate package -> verify exports/consumer
  -> publish GitHub Packages -> create Git tag/GitHub Release.
- Use Release Please manifest/release-PR state for Conventional Commit version
  calculation and release notes; preserve `skip-changelog`.
- Use minimum job permissions: quality/verify contents read; plan requires
  contents/pull-requests/issues write only for release PR management; publish
  requires contents read + packages write; finalize requires contents write
  (and any GitHub release PR label/comment permissions only as needed).
- Pin GitHub Actions to commit SHAs and pin Node 24.18.0 / pnpm 12.18.0.
- Prevent concurrency and duplicate publish; tolerate retry after package
  publish succeeds but release creation fails (skip existing package version,
  finish release/tag), and after tag/release exists.
- Preserve existing `quality.yml`, `codeql.yml`, and branch protections; no
  recursive `release` event workflow triggers.
- Release artifact must have the determined package version; verify tag,
  package.json, and published artifact alignment.

## 8. Acceptance Criteria

1. Release workflow triggers only on `push` to `main` plus explicit
   `workflow_dispatch` dry-run/manual control; no feature branch/PR publishing
   and no recursive `release: published` trigger remains.
2. Pipeline job/step order enforces setup/install/quality before version
   determination, package build/check, consumer verification, publish, and
   final tag/release creation.
3. Workflow uses pinned external action SHAs, pinned Node/pnpm, frozen install,
   complete `pnpm quality`, minimal per-job permissions, and concurrency guard.
4. Release Please scripts evaluate merged release PR version/notes, create or
   update release PRs safely, publish idempotently, and create tag/release only
   after publish; retry logic avoids duplicate package publication.
5. Release commit governance remains enforced with a narrow documented
   automated-release commit policy; `CHANGELOG.md` remains implementation-based.
6. Dry-run support validates version/plan without PR, tag, release, or publish
   mutation; tests cover workflow order/permissions/triggers, version policy,
   retry/duplicate protection, and baseline.
7. Existing governance/tests/docs/lint/typecheck/package checks pass; no real
   release is published and manual GitHub setting requirements are documented.

## 9. Existing Implementation Analysis

- `release-please-config.json` and `.release-please-manifest.json` now define
  node release, baseline `0.1.0`, bootstrap SHA
  `1f88e20e47448b3045dba7bf1aea18c3c9dca6ba`, `skip-changelog: true`, and
  Conventional Commit sections; `release-please@17.13.1` is a dev dependency.
- `.github/workflows/release.yml` still triggers on `release: published` and
  has verify/publish jobs; it does not yet evaluate main pushes, determine
  semantic versions, or order publish before tag/release creation.
- `scripts/release-workflow.test.mjs` exists for the old workflow shape and
  needs update to the new ordered pipeline.
- `package.json` scripts include `quality`, `build`, `package:verify`,
  `verify:consumer`, and implementation/governance checks.
- Release Please library exposes `Manifest.buildReleases()`,
  `createPullRequests()`, `buildPullRequests()`, and `createReleases()`,
  allowing plan/publish/finalize separation and dry-run.
- Repository branch rules protect `main`; repository Actions setting
  `can_approve_pull_request_reviews` is false, so release PR creation may need
  manual setting enablement or an optional fine-grained PAT secret.

## 10. Impact Analysis

- Release workflow and new release orchestration scripts/tests.
- Package scripts and debug/dev release tooling if needed; no runtime code.
- Release documentation, skill guidance, and traceability release-commit
  policy; `CHANGELOG.md` remains unchanged by automation.
- No public API, package export, build output, dependency runtime, or registry
  contract changes.

## 11. Architecture and Design

Use a single `release.yml` workflow with ordered jobs: `quality` (checkout,
pinned setup, frozen install, complete `pnpm quality`), `plan` (Release Please
manifest evaluation: output release candidate or open/update release PR),
`publish` (checkout, pinned setup/install, build, package verification,
consumer verification, idempotent GitHub Packages publish), and `finalize`
(create Git tag and GitHub Release notes with Release Please only after publish
success). Jobs use `needs` and conditional `if` outputs so feature branches/PRs
cannot publish and a failed quality/build/publish stops downstream steps.
Release Please library scripts own planning/finalization; publication uses
native `GITHUB_TOKEN` and GitHub Packages registry. A small release-commit
policy permits only the exact automated release PR commit shape under existing
traceability validation without bypassing quality.

## 12. Alternatives Considered

- Semantic Release direct publish: rejected for this repository because core
  semantics create tags before publish plugins, making the required order and
  retry behavior harder to guarantee while respecting protected `main` and
  package version synchronization.
- Release Please single action release creation: rejected because it creates
  tag/release before build/verify/publish and `GITHUB_TOKEN`-created release
  events do not trigger a second workflow.
- Direct version commits or force-pushing main: rejected; violates protected
  branch rules and quality checks.
- Re-running full quality in every job: rejected; quality runs once, while
  publish/finalize perform artifact-specific checks.

## 13. Technical Decisions

- Use Release Please library `Manifest` methods from committed config/manifest
  to split plan/publish/finalize and support dry-run.
- Trigger only on `push` `main` and `workflow_dispatch` with dry-run default;
  never on PRs/feature branches.
- Pin actions to immutable commit SHAs and Node/pnpm versions; use job-level
  least privilege and workflow-level empty permissions.
- Publish job checks the registry for the target version before `pnpm publish`;
  if already present, skip publish and let finalize complete safely.
- Finalize creates release/tag only after publish success and is idempotent
  with Release Please state/tag checks.
- Keep `skip-changelog: true`; release notes come from Release Please notes
  passed to GitHub Release; `CHANGELOG.md` remains implementation-record based.
- Add a strict automated release PR commit recognition rule in implementation
  governance for release-please-generated commits, with tests; all other
  quality checks still run.

## 14. Implementation Strategy

1. Create and validate this record and linked changelog entry.
2. Add Release Please plan/publish/finalize scripts and dry-run command using
   committed config/manifest and environment tokens.
3. Replace `release.yml` with ordered quality/plan/publish/finalize jobs,
   pinned actions, frozen install, concurrency, permissions, and conditional
   main-only execution.
4. Add/fix release governance commit recognition and tests; update
   `scripts/release-workflow.test.mjs` and add config/policy tests.
5. Update release documentation, skills, and traceability docs for the exact
   order, permissions, retry behavior, and manual GitHub approvals.
6. Validate with config/script tests, dry-run (read-only), governance checks,
   lint/typecheck/package/consumer checks, and `pnpm quality`; record actual
   results and manual blockers. Do not publish or create real tags/releases.

## 15. Atomic Commit Plan

- Release orchestration scripts and Release Please config/test baseline.
- Ordered release workflow with pinned actions and permissions.
- Governance release-commit policy, documentation, skills, and traceability.
- Final validation results and record/changelog completion.

No real release or remote mutation is authorized.

## 16. Detailed Implementation

Implementation has not started. Actual workflow structure, scripts, dry-run
evidence, and validation outcomes will be recorded after execution.

## 17. Affected Files and Modules

- `.github/workflows/release.yml` — ordered quality/plan/publish/finalize jobs.
- New release orchestration scripts under `scripts/` for plan/publish/finalize
  and dry-run.
- `scripts/release-workflow.test.mjs`, new release config/policy tests, and
  `scripts/governance/validate-implementation-records.mjs`/tests if release commit policy is
  needed.
- `package.json` and lockfile for release-please dev tooling/scripts.
- `release-please-config.json`, `.release-please-manifest.json`, release docs,
  relevant skills/AGENTS, CHANGELOG, and this record.

## 18. Public API and Contract Changes

No public package API or runtime contract changes. Release automation adds
workflow/script contracts and release commit validation; package exports,
declarations, CSS, peers, and metadata remain unchanged.

## 19. Dependencies

Release Please 17.13.1 is required as a development dependency for deterministic
manifest planning/finalization and dry-run; no runtime dependency is added and
the published tarball remains limited to `dist/` and metadata.

## 20. Data and State Changes

Release manifest tracks the `0.1.0` baseline and future released versions;
package version is updated in the release PR merged before publication. No
application data or persistence changes.

## 21. Security Considerations

Use native `GITHUB_TOKEN` with job-level least privilege; no tokens are
committed. Plan job writes release PR branches/PR metadata; publish job only has
contents read + packages write; finalize has contents write only for tag/release.
Optional `RELEASE_PLEASE_TOKEN` is documented only where GitHub requires it for
PR creation/check triggering. No force-push or ruleset bypass.

## 22. Performance Considerations

Quality runs once in the first job; release artifact build/consumer verification
run only when a release candidate exists. Concurrency cancels no in-progress
release; it serializes duplicate triggers to prevent race conditions.

## 23. Accessibility Considerations

Not applicable; no UI changes.

## 24. Internationalization Considerations

Not applicable; release notes follow commit language and repository English
documentation conventions.

## 25. Theme and UI/UX Considerations

Not applicable; no visible UI changes.

## 26. Error Handling

Fail closed on failed quality, invalid config/baseline, non-main/PR context,
missing permissions, duplicate version conflicts, missing release PR, package
build/consumer/export failures, or release creation failure. Safe retry skips
an already-published version and finishes tag/release; duplicate publication is
prevented.

## 27. Edge Cases

- No merged release PR: plan job creates or updates the release PR; downstream
  publish/finalize jobs skip.
- Release PR merged with package version update: plan outputs version/tag;
  publish builds the versioned artifact; finalize creates tag/release after
  publish.
- Publish succeeded but finalize failed: rerun detects existing package version
  and skips republish, then creates release/tag.
- Tag/release already exists: finalize is idempotent/no-op; duplicate versions
  are not republished.
- Feature branch and PR events are rejected/no-op; workflow concurrency blocks
  duplicate simultaneous release runs.
- Pre-existing dirty local worktree does not affect CI; dry-run local mode
  needs a clean reversible workspace or remote dry-run.

## 28. Unit Testing Strategy

Test release config/manifest baseline and policy, workflow trigger exclusions,
step/job order, pinned action SHAs, frozen install, quality gate, least
privilege, concurrency, artifact/consumer verification, idempotent registry
check, release notes/changelog separation, dry-run behavior, and release commit
governance exception. Use Node/Vitest/YAML mocks; no network or publication
tests.

## 29. Actual Unit Test Results

To be recorded after execution.

## 30. Quality Gate Results

To be recorded after execution, including dry-run and GitHub permission checks.

## 31. Migration and Compatibility

Existing CI quality/CodeQL workflows remain untouched; branch protections and
required checks remain authoritative. Release workflow replaces the old
release-event trigger with an ordered main-push plan/publish/finalize flow;
consumers and package exports are unchanged.

## 32. Rollback Strategy

Restore previous release workflow and package scripts, remove orchestration
scripts/release config/tests and release commit policy changes, and revert
record/changelog entries. No persisted data or published release rollback is
needed because no publication occurs.

## 33. Risks and Mitigations

- Risk of publishing before quality: gate publish/finalize with needs/conditions
  after complete quality job.
- Risk of recursive/duplicate release: remove release-event trigger, use single
  main-push workflow, unique plan state, concurrency, and version-exists check.
- Risk of partial publish failure: idempotent registry check and separate
  finalize job allow safe rerun without duplicate package publication.
- Risk of protected branch violation: use release PR flow only; no direct main
  commit/force-push/bypass.
- Risk of unpinned actions: pin every external action to immutable SHA and
  verify in tests.
- Risk of package version mismatch: plan version output checked against tag,
  package.json, built artifact, and published version.

## 34. Known Limitations

Actual release PR creation may require owner setting
`can_approve_pull_request_reviews` or a fine-grained release-please PAT secret;
remote token lacks packages access, so registry state can only be checked in
CI or with an authorized token. No real release/tag/publication is performed
in this implementation.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-26: Read applicable AGENTS/skills and governance; inspected current
  release config/workflow, branch protection, and Release Please capabilities;
  created this record and planned changelog entry. Implementation has not
  started.

## 37. Related Resources

- [CHANGELOG](../../CHANGELOG.md)
- [IMP-0054 semantic versioning strategy](./0054-automated-semantic-versioning-release-please.md)
- [IMP-0053 authentication and permissions](./0053-github-packages-authentication-and-permissions.md)
- [Release process](../distribution/RELEASE_PROCESS.md)
- [Implementation traceability](../engineering/IMPLEMENTATION_TRACEABILITY.md)
- [Quality gates](../engineering/QUALITY_GATES.md)

## 38. Final Outcome

Pending implementation and validation.

## 39. Validation Plan

Before implementation, validate this record and changelog with
`pnpm implementation:validate` and targeted Prettier checks.

During implementation verify:

- Workflow triggers only on main push/workflow dispatch; no PR/feature branch
  publish and no recursive release event trigger.
- Ordered jobs/steps enforce pinned Node/pnpm, frozen install, complete
  `pnpm quality`, version determination, build/package verification, exports/
  consumer verification, idempotent GitHub Packages publish, then tag/release.
- Least-privilege permissions, action SHA pins, concurrency, and duplicate/
  retry handling are present and tested.
- Release config baseline/policy and `CHANGELOG.md` governance remain intact.
- Dry-run script produces version/notes plan without mutating GitHub;
  focused tests and all applicable package quality checks pass.

Commands:
`pnpm implementation:validate`, `pnpm exec prettier --check` on changed files,
focused Vitest release/governance tests, `pnpm release:dry-run` in a clean or
authorized context without mutation, `pnpm lint`, `pnpm typecheck`,
`pnpm docs:check`, `pnpm package:verify`, `pnpm verify:consumer`, and
`pnpm quality`. Record exact results and manual blockers.
