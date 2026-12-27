---
id: IMP-0054
title: "Automated semantic versioning with Release Please and protected-branch release flow"
repository: nex-ui
area: "release-automation"
type: "tooling"
status: PLANNED
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations: ["IMP-0052", "IMP-0053"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0054 — Automated semantic versioning with Release Please and protected-branch release flow

## 1. Executive Summary

Add automated Conventional-Commit-based semantic versioning to Nex UI using
Release Please, an established release automation tool. Establish the release
baseline from verified repository and registry evidence rather than the
unverified 0.12.0 local label, configure the release policy and release-PR
workflow, synchronize `package.json` version with Git tags and published
package versions, generate meaningful GitHub release notes, preserve the
implementation-record-based `CHANGELOG.md` governance, prevent recursive or
duplicate release runs, and respect the existing protected `main` branch and
required quality checks. Add local dry-run support and tests without publishing
a real release.

## 2. Background and Context

Nex UI releases from `GabrielAlmeidaFlores/nex-ui` to GitHub Packages under
`@gabrielalmeidaflores/nex-ui`. The existing release workflow is triggered by a
published GitHub Release, verifies the tag against `package.json`, runs quality
checks, and publishes with `GITHUB_TOKEN`. Conventional Commits and Commitlint
are already used, but no semantic version calculation, release PR automation,
or release baseline existed. The repository has no Git tags, no published
GitHub releases, and package/registry lookups return 404/403 with the available
authenticated token. The current remote `main` package version is `0.1.0`;
`0.12.0` appears only in historical implementation documentation as an
unpublished local integration version, so it cannot be used as a verified
release baseline.

## 3. Problem Statement

Release versions are chosen manually and local integration versions have drifted
from actual release history. Directly moving to an automated releaser must avoid
conflicting with the protected `main` ruleset (PR-only, linear history,
required checks, squash merges), preserve the existing implementation-based
changelog policy, avoid duplicate packages or recursive release workflows, and
provide a reproducible dry-run path before any real publication.

## 4. Motivation

Automated semantic versioning removes manual version drift, keeps the package
manifest, Git tag, GitHub Release, and published artifact aligned, produces
meaningful release notes from commit history, and makes release behavior
auditable and testable while keeping owner approval and existing quality gates
intact.

## 5. Objectives

- Validate the claimed `0.12.0` version against actual tags, releases, and
  registry versions and establish a documented release baseline.
- Configure Release Please manifest/config and Conventional-Commit release
  policy for `fix` patch, `feat` minor, breaking major, and explicitly
  non-releasing commit types.
- Update release automation to create/update release PRs for protected `main`
  and create tags/releases only through that PR merge path.
- Synchronize package manifest version, Git tag, release version, and published
  package while preserving exports/build/package content.
- Generate meaningful GitHub Release notes without modifying the
  implementation-governed `CHANGELOG.md`.
- Prevent recursive workflows and duplicate versions with a single release
  workflow, event separation, idempotent Release Please state, and concurrency
  controls.
- Preserve branch protection and required quality checks; never force-push or
  bypass checks; keep native `GITHUB_TOKEN` for publication and document a PAT
  only where GitHub requires it for release PR automation.
- Add dry-run support (`pnpm release:dry-run` and workflow dispatch) and focused
  configuration/policy tests.

## 6. Non-Objectives

- Do not publish a real package, create a real tag/release, or modify remote
  package settings in this implementation.
- Do not alter package runtime API, exports, build outputs, dependencies, or
  package metadata beyond release automation configuration.
- Do not replace the implementation-record `CHANGELOG.md` process.
- Do not use force-push, bypass actors, direct commits to protected `main`, or
  disable required status checks.
- Do not introduce a second release tool or automation pathway.

## 7. Requirements

- Use Release Please or an equivalent established release automation tool; use
  Conventional Commits as the version source.
- Release policy: `fix` -> patch; `feat` -> minor; breaking (`!` or
  `BREAKING CHANGE`) -> major; `perf` and `revert` -> patch; `refactor`,
  `docs`, `test`, `build`, `ci`, `chore`, and `style` -> no release unless
  accompanied by a releasing/breaking change.
- Baseline must be based on verified tags/releases/registry evidence and
  documented when no published history can be confirmed.
- Release PR updates `package.json` and release manifest; merge creates matching
  Git tag and GitHub Release; publish job builds/publishes from that tag using
  native `GITHUB_TOKEN` with minimum permissions.
- `CHANGELOG.md` remains implementation-record governed; Release Please uses
  GitHub Release/PR notes and must not rewrite the file.
- No recursive release workflow; no duplicate version publication; normalize
  and concurrency guard; no force-push or quality bypass.
- Support dry-run validation locally and via workflow dispatch without PR,
  tag, release, or publish side effects.

## 8. Acceptance Criteria

1. Baseline evidence records no Git tag, no GitHub release, no accessible
   registry version for `0.12.0`, and establishes `0.1.0` from verified remote
   `main` and legacy changelog evidence with an explicit commit baseline.
2. Release Please config/manifest defines node release, package name, `v`
   tag format, no component prefix, `skip-changelog: true`, bootstrap baseline,
   and documented `changelog-sections` release policy.
3. Release workflow uses Release Please on protected-branch-compatible PR flow,
   has explicit minimum permissions, runs verification, and conditionally
   publishes from the created tag using native `GITHUB_TOKEN`; no event
   recursion or duplicate publish path remains.
4. `package.json` version, Git tag, release tag/name, and published artifact
   version are synchronized; release PR keeps the manifest version updated.
5. `CHANGELOG.md` remains implementation-record based and untouched by
   automated release configuration; release notes are meaningful.
6. Dry-run command and workflow input exist and do not create PRs, tags,
   releases, or published packages.
7. Governance tests/configuration validation cover baseline, policy, workflow
   permissions, no recursive trigger, no changelog rewrite, and dry-run command;
   `pnpm quality` and implementation validation pass or pre-existing blockers
   are recorded.
8. Manual GitHub settings/permissions still required (for example enabling
   Actions PR creation or configuring a release-please PAT, and protected-main
   release PR checks) are documented and no real release is performed.

## 9. Existing Implementation Analysis

- `origin/main` commit `1f88e20e47448b3045dba7bf1aea18c3c9dca6ba` has package
  version `0.1.0`; local staged/worktree labels include `0.12.0`/`0.13.0` but
  are unpublished integration labels.
- `git ls-remote --tags origin` and `git tag --list` show no tags; `gh release
list` shows no releases; npm registry and GitHub Packages probes return 404;
  GitHub package API returns 404 and package list requires `read:packages`.
- `CHANGELOG.md` has legacy `## 0.1.0` and `[Unreleased]` implementation entries;
  `scripts/governance/validate-implementation-records.mjs` enforces implementation links and
  records; release commits/notes must not rewrite this file.
- `.github/workflows/release.yml` currently triggers on `release: published`
  with `permissions: {}` at workflow level, `contents: read` verify job, and
  `contents: read` + `packages: write` publish job using
  `NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}`.
- `main` ruleset requires PR, linear history, squash merges, and `quality`/
  CodeQL status checks; no bypass actors. Repository setting
  `can_approve_pull_request_reviews` is currently false, so a GITHUB_TOKEN
  release PR creation requires owner approval or an optional PAT secret.
- Release Please 17.13.1 is supported on Node >=22 and supports manifest
  configuration, `skip-changelog`, `initial-version`, `bootstrap-sha`, and CLI
  `--dry-run`; its default node strategy bumps patch for visible commits,
  minor for `feat`, and major for breaking commits.

## 10. Impact Analysis

- New release automation config/manifest and dev dependency for local dry-run.
- Release workflow restructured to Release Please PR flow + conditional publish,
  with no separate release-event recursion path.
- New release policy/validation tests and documentation updates.
- Package version baseline documentation and manual approval notes; no runtime
  source, exports, build output, or registry publication changes.

## 11. Architecture and Design

Use Release Please manifest mode with package path `.` and `release-type:
node`. A release PR is opened/updated from protected `main` using Conventional
Commit history; the release PR updates `package.json` and
`.release-please-manifest.json` but skips `CHANGELOG.md` (`skip-changelog:
true`). Merging the release PR — subject to existing branch protection and
required status checks — causes Release Please in the same workflow to create
the version tag/GitHub Release. A conditional publish job verifies checkout of
that tag, runs quality/package verification, and publishes to GitHub Packages
with `GITHUB_TOKEN` and `packages: write`. Release notes are generated into the
GitHub Release/PR body by Release Please and are not written back into
`CHANGELOG.md`. A local `release:dry-run` script calls Release Please CLI
`--dry-run`; workflow dispatch exposes `dry_run` without publication side
effects.

## 12. Alternatives Considered

- Semantic Release direct commit/publish flow: rejected because its standard
  version commit/tag push conflicts with the PR-only protected `main` ruleset
  and `GITHUB_TOKEN`-created release events do not trigger downstream
  workflows; bypassing protections would violate repository policy.
- Manually maintaining version/tag changes: rejected; no automated next-version
  derivation or dry-run strategy.
- Letting Release Please rewrite `CHANGELOG.md`: rejected; would replace the
  implementation-record governance and duplicate release notes.
- Publishing on `release: published` only: rejected because a `GITHUB_TOKEN`
  Release Please release would not trigger a second workflow; duplicate trigger
  paths also risk duplicate publication.
- Using a PAT for publishing: rejected; native `GITHUB_TOKEN` has the required
  package write permission once the release PR flow is used. A PAT is limited
  to release PR creation only if GitHub repository settings require it.

## 13. Technical Decisions

- Use Release Please 17.13.1 (established, Node >=22 compatible) and document
  the release policy in `release-please-config.json` plus release documentation.
- Establish baseline at `0.1.0` with `bootstrap-sha:
1f88e20e47448b3045dba7bf1aea18c3c9dca6ba`; do not use unverified `0.12.0`.
- Publish from the release tag in the same workflow run as Release Please using
  job outputs and `needs`, avoiding event recursion and duplicate pathways.
- Keep `skip-changelog: true`; generate release notes through Release Please's
  GitHub release PR/body; keep `CHANGELOG.md` implementation-only.
- Use explicit job-level permissions: release-please job requires contents,
  issues, pull-requests write for PR/release lifecycle; publish job requires
  contents read and packages write; workflow-level permissions empty.
- Configure workflow dispatch `dry_run` and local `pnpm release:dry-run`.
- Document optional `RELEASE_PLEASE_TOKEN` PAT only where GitHub requires PR
  creation/check triggering; default to native `GITHUB_TOKEN`.

## 14. Implementation Strategy

1. Create and validate this record and linked changelog entry.
2. Add Release Please config/manifest and baseline/package release automation
   scripts; add compatible dev dependency and lockfile update if required.
3. Restructure release workflow for Release Please PR/release creation plus
   conditional tag checkout verification and package publication; remove
   recursive/duplicate release paths.
4. Add release policy/config/workflow tests and dry-run support.
5. Update release documentation, AGENTS/skill guidance, and implementation
   traceability for automated release commits if repository checks require a
   narrow release commit policy.
6. Run dry-run validation, focused tests, governance/format/lint/typecheck/
   package checks, and `pnpm quality`; record exact results and manual GitHub
   approvals. Do not publish a package or create tags/releases.

## 15. Atomic Commit Plan

- Baseline evidence and Release Please configuration/manifest.
- Release workflow restructure and dry-run/test support.
- Documentation, governance adjustments, and traceability results.

No real release, tag, registry publish, or remote settings change is performed.

## 16. Detailed Implementation

Implementation has not started. Verified baseline commands, Release Please
dry-run results, workflow validation, and quality outcomes will be recorded
after execution.

## 17. Affected Files and Modules

- `release-please-config.json`, `.release-please-manifest.json`, and release
  policy test(s).
- `.github/workflows/release.yml` and release dry-run support.
- `package.json`, lockfile, and release scripts/dependencies if required.
- Release/distribution docs, AGENTS/skill guidance, implementation traceability
  if release commit policy needs a narrow exception.
- `CHANGELOG.md` and this implementation record.

## 18. Public API and Contract Changes

No package runtime or public export changes. Release automation contracts
(version baseline, release PR, tag, release notes, dry-run command) are added;
published package metadata remains compatible.

## 19. Dependencies

Release Please 17.13.1 may be added as a development dependency if required for
local dry-run validation. No runtime dependencies are added; no dependency is
added to the published tarball.

## 20. Data and State Changes

Release manifest tracks the last released baseline version (`0.1.0`); release
PR updates manifest and package version; no application persistence or runtime
state changes.

## 21. Security Considerations

Use native `GITHUB_TOKEN` for tag/release/package publication with minimum
job-level permissions; never commit tokens. If repository settings require a
PAT for release PRs, document a fine-grained PAT secret with only required
repository contents/PR/issues permissions and prefer GITHUB_TOKEN whenever
possible. Never force-push or bypass required checks; release PR goes through
the protected branch workflow.

## 22. Performance Considerations

Release automation runs only on protected main pushes/manual dispatch;
dry-run is explicit. No runtime package or consumer performance impact.

## 23. Accessibility Considerations

No UI or accessibility impact.

## 24. Internationalization Considerations

No locale or translation impact.

## 25. Theme and UI/UX Considerations

No visual or theme impact.

## 26. Error Handling

Release automation fails closed on missing baseline/tag/version mismatch,
missing permissions, failed quality/package verification, existing tags, or
protected-branch push attempts. Dry-run reports computed version/PR without
mutating GitHub. Duplicate releases are prevented by Release Please state,
conditional publish job, and concurrency controls.

## 27. Edge Cases

- No existing tags/releases/registry versions: baseline is explicitly set from
  remote main and legacy changelog with evidence; first automated release will
  be computed from commits after bootstrap baseline.
- Release PR merge must pass required checks; no bypass actor or direct push.
- `GITHUB_TOKEN`-created release does not trigger another workflow; publishing
  is chained in the same workflow job graph.
- Existing protected rules and required checks remain required; workflow
  permissions are minimal per job.
- Pre-existing unrelated working-tree changes remain untouched.

## 28. Unit Testing Strategy

Add focused tests for release config/manifest baseline, Conventional Commit
release policy sections, workflow triggers/permissions/conditional publish,
absence of recursive release-event trigger, preserved `CHANGELOG.md`
governance, dry-run command, and tag/package version synchronization checks.
Use existing Node/Vitest/YAML tooling; no network/release publication tests.
Run `pnpm release:dry-run` as a documented manual/dry-run validation with
authentication excluded from committed data.

## 29. Actual Unit Test Results

To be recorded after execution.

## 30. Quality Gate Results

To be recorded after execution, including baseline commands, Release Please
dry-run outcome, and GitHub permission/manual-approval findings.

## 31. Migration and Compatibility

Existing package version/publishing behavior remains compatible; release PRs
update package version and tag consistently. Existing manual release workflow
becomes a single automated PR-based release workflow with conditional publish.
Local integration/vendor tarballs remain unaffected until a coordinated release
adoption.

## 32. Rollback Strategy

Remove Release Please config/manifest/scripts/tests, restore previous release
workflow, docs, package metadata/dev dependency, and traceability entries. No
published artifact or persisted data rollback is needed because no release is
published.

## 33. Risks and Mitigations

- Risk of using unverified 0.12.0 baseline: explicitly validate tags/releases/
  registry and establish 0.1.0 from remote main/legacy changelog evidence.
- Risk of direct pushes/forced history against protected main: use Release
  Please PR flow only; no force-push or bypass actors; publish after PR merge.
- Risk of duplicate/recursive workflows: remove `release: published` trigger
  from the automated path, chain publish by outputs/needs, add concurrency.
- Risk of CHANGELOG governance regression: keep `skip-changelog: true` and test
  that automated release notes do not overwrite implementation changelog.
- Risk of release PR checks not triggering: document repository
  allow-Actions-PR setting or optional fine-grained PAT secret; report manual
  approval.

## 34. Known Limitations

Actual Release Please PR creation may require an owner to enable GitHub Actions
PR creation (`can_approve_pull_request_reviews` is currently false) or provide
an appropriately scoped release-please PAT secret; remote settings are not
changed in this implementation. No actual tag, release, or package publish is
performed. Registry version baseline cannot be confirmed because current
package access is unavailable.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-26: Read applicable AGENTS/skills and release/traceability policies;
  inspected Git tags/commits, GitHub releases, registry endpoints, protected
  branch ruleset, workflow permissions, and package baseline evidence; created
  this record and planned changelog entry. Implementation has not started.

## 37. Related Resources

- [CHANGELOG](../../CHANGELOG.md)
- [Release process](../distribution/RELEASE_PROCESS.md)
- [Local development](../distribution/LOCAL_DEVELOPMENT.md)
- [Implementation traceability](../engineering/IMPLEMENTATION_TRACEABILITY.md)
- [Quality gates](../engineering/QUALITY_GATES.md)
- [Package release validation skill](../../.github/skills/package-release-validation/SKILL.md)
- [IMP-0052 package metadata](./0052-github-packages-registry-configuration.md)
- [IMP-0053 authentication and permissions](./0053-github-packages-authentication-and-permissions.md)

## 38. Final Outcome

Pending implementation and validation.

## 39. Validation Plan

Before implementation, validate this record and changelog with
`pnpm implementation:validate` and targeted Prettier checks.

During implementation verify:

- Baseline commands and evidence: `git ls-remote --tags origin`, `git tag
--list`, `gh release list`, registry/package probes, `git show origin/main`
  package version, and documented baseline `0.1.0`.
- Release Please config/manifest parses, uses node release, package name,
  `skip-changelog: true`, `v` tag format without component prefix, bootstrap
  baseline, and documented commit-type release policy.
- Release workflow has no recursive release event trigger, uses Release Please
  PR flow with explicit job permissions, conditionally publishes from matching
  tag with `GITHUB_TOKEN`, preserves quality gates, and prevents duplicate
  versions/concurrency.
- `CHANGELOG.md` remains untouched by release automation and governance
  validation passes.
- Dry-run command/config runs without publishing or creating tags/PRs/releases;
  tests cover policy, baseline, workflow permissions/triggers, and
  synchronization.
- `pnpm implementation:validate`, targeted Prettier, `pnpm lint`, `pnpm
typecheck`, `pnpm docs:check`, `pnpm package:verify`, and `pnpm quality` pass
  or exact blockers are recorded.

Commands:
`pnpm implementation:validate`, `pnpm exec prettier --check` on changed files,
`pnpm exec vitest run tests/release-automation.test.ts`,
`pnpm release:dry-run` (with required read-only env token, no mutation),
`pnpm lint`, `pnpm typecheck`, `pnpm docs:check`, `pnpm package:verify`, and
`pnpm quality`.
