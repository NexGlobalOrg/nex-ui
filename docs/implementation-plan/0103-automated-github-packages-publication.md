---
id: IMP-0103
title: "Automated GitHub Packages publication"
repository: nex-ui
area: "release-automation"
type: "release"
status: IN_PROGRESS
created: 2026-12-27
updated: 2026-12-27
completed: null
related_implementations: ["IMP-0055"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0103 — Automated GitHub Packages publication

## 1. Executive Summary

Complete the production release lifecycle for `@nexglobalorg/nex-ui` on GitHub
Packages: deterministic runners for the quality gates, verified publication,
post-publication consumer verification of the exact published version, and
documented idempotent recovery. This record also carries the evidence from the
first real publication run.

## 2. Background and Context

`release.yml` runs `quality`, `plan`, `publish`, and `finalize` jobs.
`publish` verifies `package.json`, builds, runs `package:verify` and
`verify:consumer`, and publishes idempotently with `GITHUB_TOKEN`
(`packages: write`). `finalize` creates the `vX.Y.Z` tag and GitHub Release.

## 3. Problem Statement

The quality job requested a hosted macOS runner that repeatedly stayed queued
and failed with "The job was not acquired by Runner of type hosted", blocking
every pull request and the release pipeline. Publication was also verified only
from a locally packed artifact, so the registered package version itself was
never installed and checked.

## 4. Motivation

A release pipeline must be reliable and must prove that the published package,
not merely a local tarball, installs and works for a consumer.

## 5. Objectives

Move the quality gates to a deterministic runner; verify the published version
in an isolated consumer after publication; keep duplicate publication and
recovery idempotent; document verification requirements in the release skill
and `AGENTS.md`; publish and verify the real package version.

## 6. Non-Objectives

Do not change public package contents, exports, or versioning policy, and do not
introduce a new registry or credential type.

## 7. Requirements

Quality gates keep the same commands on the new runner; the publish job
verifies the version through the registry after publication; duplicate
publication is skipped; the tag and GitHub Release reconcile with the published
version; credentials stay out of the repository.

## 8. Acceptance Criteria

Quality and release workflows run on `ubuntu-latest`; the release workflow
installs `@nexglobalorg/nex-ui@<version>` from GitHub Packages in an isolated
consumer after publishing; the published version, tag, and GitHub Release agree;
`pnpm quality` passes with the new contract tested.

## 9. Existing Implementation Analysis

`quality.yml` and `release.yml` both used `runs-on: macos-latest`; nothing in
the pipeline is macOS-specific. `verify-consumer.mjs` packs the local package
and installs that archive in a temporary Vite consumer. `publishRelease` skips a
version already present in GitHub Packages and `finalizeRelease` reconciles a
duplicate release.

## 10. Impact Analysis

`.github/workflows/quality.yml`, `.github/workflows/release.yml`,
`scripts/package/verify-isolated-package-consumer.mjs`, its tests, `package.json` scripts,
`docs/distribution/RELEASE_PROCESS.md`,
`.github/skills/package-release-validation/SKILL.md`, `AGENTS.md`,
`CHANGELOG.md`, and this record.

## 11. Architecture and Design

The release workflow keeps one ordered pipeline; the publish job gains a
post-publication consumer verification that installs the exact published
version from GitHub Packages using the job `GITHUB_TOKEN`.

## 12. Alternatives Considered

A self-hosted runner was rejected as new infrastructure; verifying only the
packed tarball was rejected because it cannot prove the registry artifact;
publishing manually was rejected because the pipeline must remain the only
publication path.

## 13. Technical Decisions

Use `ubuntu-latest` for deterministic, available hosted runners; extend
`verify-consumer.mjs` with a registry mode that pins the exact published
version; keep the packed-artifact mode for `pnpm quality`.

## 14. Implementation Strategy

Switch runners, add registry-mode consumer verification and its tests, wire the
post-publication step into the publish job, update documentation and skills,
run the canonical quality pipeline, then publish and verify the real version.

## 15. Atomic Commit Plan

Commit one: `ci(quality): run quality gates on ubuntu runners`. Commit two:
`feat(release): verify the published package in an isolated consumer`. The
publication evidence is recorded in a follow-up commit once verified.

## 16. Detailed Implementation

`verify-consumer.mjs` accepts `--registry <version>`; the consumer installs
`@nexglobalorg/nex-ui@<version>` from `https://npm.pkg.github.com` with the
`GITHUB_TOKEN` and runs the same type check, Vite build, stylesheet, and runtime
assertions.

## 17. Affected Files and Modules

See section 10.

## 18. Public API and Contract Changes

`pnpm verify:consumer -- --registry <version>` verifies a published version.

## 19. Dependencies

None added.

## 20. Data and State Changes

None.

## 21. Security Considerations

The registry verification uses the existing job-scoped `GITHUB_TOKEN`; no new
secret or credential is stored.

## 22. Performance Considerations

The post-publication consumer check adds a few minutes to a release only.

## 23. Accessibility Considerations

Not applicable.

## 24. Internationalization Considerations

None.

## 25. Theme and UI/UX Considerations

None.

## 26. Error Handling

Registry mode fails loudly when installation, type checking, bundling, styles,
or runtime exports differ from the packed artifact contract.

## 27. Edge Cases

An already published version is skipped and verified; a missing registry token
fails explicitly; a version mismatch between plan output and registry fails.

## 28. Unit Testing Strategy

Vitest tests cover the consumer mode argument contract and the workflow steps.

## 29. Actual Unit Test Results

`pnpm exec vitest run scripts/verify-consumer.test.mjs
scripts/release-workflow.test.mjs` → 2 files, 13 tests passed (registry mode
argument contract and the publish-job verification step).

## 30. Quality Gate Results

`pnpm quality` exited 0 with 73 test files and 430 tests, coverage 94.84%
statements, 88.33% branches, 97.89% functions, and 94.89% lines before the
publication run; publication evidence is recorded in section 36.

## 31. Migration and Compatibility

No consumer-facing change.

## 32. Rollback Strategy

Revert the workflow and verifier commits; published versions stay immutable.

## 33. Risks and Mitigations

Risk: registry mode depends on network access in CI — mitigated by using the
existing authenticated setup and failing loudly instead of skipping.

## 34. Known Limitations

Record remaining limitations after publication.

## 35. Implementation Deviations

Record deviations.

## 36. Implementation Progress

2026-12-27: Quality and release workflows moved to `ubuntu-latest`;
`verify-consumer.mjs` gained `--registry <version>` mode and the publish job
runs it after publication; the release skill, `AGENTS.md`, and the release
process guide require verified publication; focused tests and `pnpm quality`
passed.

2026-12-27: a force-pushed branch reports the previous remote tip as
`github.event.before`, which is no longer present in a fresh checkout, so the
push range validation failed with an invalid revision range. The quality
workflow now falls back to the merge base with the default branch when the
recorded base commit is absent. Registry publication evidence pending.

## 37. Related Resources

`.github/workflows/release.yml`, `scripts/package/verify-isolated-package-consumer.mjs`,
`docs/distribution/RELEASE_PROCESS.md`, IMP-0055, IMP-0102.

## 38. Final Outcome

Pending publication and verification evidence.

## 39. Validation Plan

Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:coverage`,
`pnpm lint:architecture`, `pnpm format:check`, `pnpm build`,
`pnpm package:verify`, `pnpm verify:consumer`, `pnpm implementation:validate`,
and `pnpm quality`; execute the release workflow, confirm the published version
in GitHub Packages, install that exact version in an isolated consumer, and
record the package URL, version, release URL, tag, and workflow URL.

## 40. Mandatory Implementation Workflow

1. Read AGENTS and skills. 2. Registry and release state verified. 3. Record
   and changelog created. 4. Runner and verification changes implemented. 5. Tests
   written. 6. Canonical pipeline run. 7. Pull request merged. 8. Release workflow
   executed. 9. Registry and consumer verification recorded. 10. Record completed.
