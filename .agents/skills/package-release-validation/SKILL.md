---
name: package-release-validation
description: Govern immutable Nex UI GitHub Packages releases, secure registry authentication, package verification, and NexSignVault consumption.
---

# Package release governance

## Activation

Use for package metadata, exports, build or tarball changes, release
configuration or workflow changes, GitHub Packages authentication, release
readiness, or NexSignVault dependency/vendor decisions.

## Scope and ownership

Owns immutable package distribution, exports, tarball verification, GitHub Packages authentication and release workflow validation, and consumer pinning. Does not own feature implementation or remote release execution without authorization.

## Prerequisites

Read `docs/distribution/package-build.md`, `docs/distribution/release-process.md`, `docs/distribution/local-development.md`, `release-please-config.json`, `.github/workflows/release.yml`, `scripts/package`, and `scripts/release`.

## Implementation

1. Read the canonical contracts before changing release behavior:
   [release process](../../../docs/distribution/release-process.md),
   [package build](../../../docs/distribution/package-build.md),
   [local development](../../../docs/distribution/local-development.md),
   [implementation traceability](../../../docs/engineering/implementation-traceability.md),
   and `.agents/skills/implementation-traceability/SKILL.md`.
2. Treat GitHub Packages (`https://npm.pkg.github.com`) as the only official
   registry. Keep `publishConfig.registry`, public access, scoped resolution, and
   repository metadata accurate; do not add npmjs or competing registry
   configuration.
3. Treat published versions as immutable. Never overwrite, rebuild, delete, or
   republish an existing package version, Git tag, or GitHub Release. Retries
   must detect an existing version and only complete missing release state.
4. Derive releases from Semantic Versioning and Conventional Commits through
   Release Please using the committed manifest/config and protected-main release
   pull-request flow. Keep GitHub Release notes separate from the
   implementation-governed `CHANGELOG.md`.
   `package.json` and `.release-please-manifest.json` must declare the same
   version at or above `acceptedReleaseBaseline` in
   `scripts/release/validate-release-metadata.mjs`; `pnpm check:release` enforces
   this contract, and the plan job passes that accepted release floor to the
   plan, publish, and finalize guards so automation can never propose or publish
   a lower version while a merged candidate at the new package version remains
   publishable. `release-please-config.json` must set `always-update: true` so
   the release PR branch stays current with `main`; `pnpm check:release` rejects
   its absence. A version already present in GitHub Packages is detected and
   skipped, never republished; duplicate tags or releases are reconciled instead
   of created.
   Documentation-only and development-only changes do not trigger a release
   unless the documented policy explicitly requires one.
5. Require all quality gates before any publication mutation: pinned setup,
   frozen install, centralized commit-range resolution and implementation
   governance (raw `BASE_SHA`, `HEAD_SHA`, and `DEFAULT_BRANCH` inputs), complete
   `pnpm quality`, build, strict `pnpm package:verify`, and
   `pnpm verify:consumer`. A failed gate stops publication; do not use manual
   publishing to bypass the pipeline. A publish exit code is not proof: the job
   then installs the exact published version from GitHub Packages in an
   isolated consumer (`pnpm verify:consumer -- --registry <version>`), and a
   release is reported complete only when the registry version, the `vX.Y.Z`
   tag, and the GitHub Release agree. A published version is skipped and an
   existing release is reconciled, so retrying a failed run is safe.
6. Verify the packed artifact contains only compiled ESM, declarations, public
   CSS, theme-token files, `package.json`, `README.md`, and `LICENSE`, with
   accurate exports, metadata, documentation, and no tests, source maps,
   credentials, implementation plans, or development configuration.
7. Keep authentication least-privilege and credential-free in the repository:
   local installs use user-level `read:packages` credentials; CI uses
   `GITHUB_TOKEN` (`contents: read`, publish `packages: write`) or the documented
   optional release-PR token. Never commit tokens, literal `.npmrc` auth values,
   private keys, or environment secrets; placeholders such as
   `${GH_PACKAGES_READ_TOKEN}` and `${{ secrets.* }}` are allowed.
   Release pull requests need the organization and repository Actions workflow
   permission `can_approve_pull_request_reviews`; the built-in per-run
   `GITHUB_TOKEN` stays the default credential, the narrower
   `RELEASE_PLEASE_TOKEN` secret (fine-grained token or GitHub App installation
   token) remains supported, and no workflow approves pull requests. Because
   `GITHUB_TOKEN`-created pull requests do not trigger `pull_request` workflows,
   the plan job dispatches `quality.yml` and `codeql.yml` on the release PR
   branch with `actions: write`; Quality and CodeQL accept `workflow_dispatch`,
   and the dispatch never approves or merges the pull request.
8. Enforce the NexSignVault consumer contract: consume only the canonical
   `@nexglobalorg/nex-ui` package from GitHub Packages at an explicitly
   pinned published version (no sibling source, deep imports, ranges, `latest`,
   `file:`, or `link:` dependencies). Vendored tarballs must not be reintroduced;
   any legacy transitional artifacts must be documented as migration-blocked
   and frozen until removed.
9. Keep release automation subject to protected-branch rules and required
   checks: no direct pushes to protected `main`, force-pushes, bypass actors, or
   weakened checks. Release and automated commits must satisfy the narrow
   documented implementation-governance policies and remain reviewable.

## Prohibited patterns

Do not publish without authorization, overwrite versions, delete releases, bypass required checks, commit tokens, reintroduce vendored tarballs, publish mutable artifacts, or claim registry/consumer validation without evidence.

## Related skills

`external-library-integration`, `quality-gate-integrity`, `implementation-traceability`, `project-compliance-audit`.

## Validation

Run `pnpm implementation:validate`, `pnpm quality`, `pnpm build`,
`pnpm package:verify`, and `pnpm verify:consumer`; use the focused
release/governance tests (`pnpm exec vitest run
scripts/release/release-workflow.test.mjs scripts/release/validate-release-metadata.test.mjs scripts/governance/validate-repository-governance.test.mjs`) when
changing release policy or validators. Verify `always-update: true` in
`release-please-config.json`, `workflow_dispatch` support in Quality and CodeQL,
and the plan job's required-check dispatch step. Before diagnosing a release
pull-request failure, read
`gh api orgs/NexGlobalOrg/actions/permissions/workflow` and
`gh api repos/NexGlobalOrg/nex-ui/actions/permissions/workflow`; both must
report `can_approve_pull_request_reviews: true` with
`default_workflow_permissions: read`. Verify `pnpm release:dry-run` performs no
PR, tag, release, or publish mutation when an authorized read-only token and
clean context are available. Do not claim publication or consumer validation
without actual evidence.

Validation scripts: `scripts/package/validate-package-distribution.mjs`, `scripts/package/verify-isolated-package-consumer.mjs`, `scripts/release/validate-release-metadata.mjs`.
Configuration files: `release-please-config.json`, `package.json`, `.github/workflows/release.yml`.
Regression tests: `scripts/release/release-workflow.test.mjs`, `scripts/release/validate-release-metadata.test.mjs`.

## Remediation

Fix registry, metadata, export, artifact, authentication, workflow, or
governance defects at their source. Never manually overwrite a version, delete a
release, bypass required checks, commit credentials, reintroduce vendored
tarballs, or silence package/release validation.

## Definition of done

The release contract is immutable and reproducible through GitHub Packages and
protected-main automation; package metadata, documentation, and artifacts match
the verified packed result; authentication is credential-free; NexSignVault
consumes an explicitly pinned published version; and applicable unit-only and
implementation-governance gates pass.

## Delivery-state evidence

Keep implementation status non-completed until the release PR is merged and registry/consumer/tag/release evidence is observed. Record `AWAITING_DELIVERY` when local validation passed but remote commit, PR, CI, merge, or publication is pending; record a precise blocker and required action when blocked by permissions or external services. Never treat local build or lint success as publication.

## Evidence

Record `pnpm quality`, `pnpm package:verify`, `pnpm verify:consumer`, release workflow/metadata tests, registry/permission checks when needed, and explicit delivery-state limitations.
