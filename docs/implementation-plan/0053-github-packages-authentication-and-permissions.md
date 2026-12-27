---
id: IMP-0053
title: "GitHub Packages authentication, workflow permissions, and consumer access"
repository: nex-ui
area: "distribution"
type: "governance"
status: COMPLETED
created: 2026-12-26
updated: 2026-12-26
completed: 2026-12-26
related_implementations: ["IMP-0052"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0053 — GitHub Packages authentication, workflow permissions, and consumer access

## 1. Executive Summary

Harden Nex UI's GitHub Packages publication authentication and permission
configuration without publishing a package. Use the native GitHub Actions
`GITHUB_TOKEN`, grant only the minimum `contents` and `packages` permissions to
the release jobs, keep scoped registry resolution isolated to
`@gabrielalmeidaflores`, document local developer authentication and
cross-repository installation for NexSignVault, and verify the actual GitHub
repository and package permission state with the authenticated `gh` tooling.
Any package access setting that requires owner approval or package permissions
not available to the current token is reported explicitly.

## 2. Background and Context

Nex UI is published from `GabrielAlmeidaFlores/nex-ui` to GitHub Packages as
`@gabrielalmeidaflores/nex-ui`. The manifest already configures the verified
scope, GitHub Packages registry, and public access, and the project `.npmrc`
scopes only `@gabrielalmeidaflores` to GitHub Packages. The existing release
workflow uses `GITHUB_TOKEN` through `NODE_AUTH_TOKEN`, but workflow permission
declarations and consumer access guidance need a security and operational
review before any authorized publication.

## 3. Problem Statement

Publication permissions should be explicit and minimal, authentication must
remain environment-variable based, and the NexSignVault repository access
contract must be unambiguous. The current authenticated GitHub token lacks
`read:packages` and the package API reports the package as not found, so remote
package access settings cannot be inspected or changed through the available
API; this limitation must be tracked as a manual approval/configuration step.

## 4. Motivation

Explicit workflow permissions and scoped registry configuration reduce token
privilege and prevent unrelated packages from being redirected to GitHub
Packages. Clear local and cross-repository authentication guidance avoids
committed credentials and enables NexSignVault to consume published packages
with its own `GITHUB_TOKEN` once access is granted.

## 5. Objectives

- Keep `GITHUB_TOKEN` as the native publisher credential for GitHub Actions.
- Declare explicit, minimum job-level `contents` and `packages` permissions in
  the release workflow.
- Keep registry authentication in environment variables and out of committed
  project files.
- Preserve scoped `@gabrielalmeidaflores` registry resolution without a global
  npm registry redirect.
- Verify the package/repository association, repository workflow defaults,
  workflow files, and available remote package permission state with `gh`.
- Document local developer authentication and cross-repository NexSignVault
  installation/access requirements, including manual package access approval.
- Do not publish a package or create release automation.

## 6. Non-Objectives

- Do not publish, stage a release, create tags, or run the publish job.
- Do not change package version, package metadata scope, exported API, build
  output, dependencies, or registry destination.
- Do not commit credentials, tokens, `.npmrc` authentication entries, or
  personal access tokens.
- Do not change NexSignVault source/dependencies or require its vendor tarball
  workflow to move to registry installation in this implementation.
- Do not attempt remote settings changes that the available token cannot
  authorize; report them for manual owner action.

## 7. Requirements

- Release publishing uses `secrets.GITHUB_TOKEN`, never a PAT secret.
- Workflow permissions default to no extra access and grant only `contents:
read` for verification/checkout and `contents: read` plus `packages: write`
  for the publish job.
- Project `.npmrc` configures only the scoped `@gabrielalmeidaflores` registry
  and contains no global registry redirect, npmjs publication target, or auth
  token.
- Package metadata keeps repository association with
  `GabrielAlmeidaFlores/nex-ui` and public package configuration.
- Documentation covers local classic-PAT `read:packages` authentication at user
  level, CI `GITHUB_TOKEN` authentication, scoped registry configuration, and
  cross-repository installation from `GabrielAlmeidaFlores/nexsignvault`.
- Package access for NexSignVault is documented as a manual package-settings
  action when the package exists; no package is published here.
- Actual remote permission checks are reported with exact available evidence
  and blockers.

## 8. Acceptance Criteria

1. Release workflow uses `GITHUB_TOKEN`, has explicit minimal job permissions
   (`contents: read`; publish `contents: read` and `packages: write`), and
   retains scoped setup-node GitHub Packages configuration.
2. Project `.npmrc` remains credential-free with only scoped
   `@gabrielalmeidaflores:registry=https://npm.pkg.github.com` plus existing
   package-manager settings; no unscoped registry redirect exists.
3. Package metadata still associates `@gabrielalmeidaflores/nex-ui` with
   `GabrielAlmeidaFlores/nex-ui` and public GitHub Packages access.
4. Documentation clearly covers local developer authentication, cross-repository
   installation for NexSignVault, manual package access grants, and manual
   approval/verification requirements.
5. Authenticated GitHub checks record repository/admin state, workflow default
   permissions, workflow presence, absence of PAT secrets, package lookup
   limitations, and required manual actions.
6. Governance validation, formatting, lint, typecheck, and applicable package
   checks pass or pre-existing unrelated blockers are recorded; no publication
   occurs.

## 9. Existing Implementation Analysis

- `.github/workflows/release.yml` triggers on `release: published`, has
  workflow-level `contents: read`, a verification job, and a publish job with
  `contents: read`, `packages: write`, and
  `NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}`. Setup-node uses
  `registry-url: https://npm.pkg.github.com` and
  `scope: "@gabrielalmeidaflores"`.
- `gh auth status` authenticated as `GabrielAlmeidaFlores`; token scopes are
  repository/organization/workflow scopes but do not include `read:packages`
  or `write:packages`.
- `gh api repos/GabrielAlmeidaFlores/nex-ui` reports a public repository with
  admin permission, `main` default branch, and Actions enabled.
- Workflow default permission is `read`; release, quality, and CodeQL workflows
  are active. Repository Actions secrets list is empty.
- `gh api` package lookup for the npm package returns 404 and listing packages
  without `read:packages` returns 403. No remote package access settings can be
  read or changed with the current token, and no package publication has
  occurred.
- NexSignVault remote is `GabrielAlmeidaFlores/nexsignvault` (public, Actions
  enabled, default workflow permissions read). Its current frontend consumes
  `@nex-ui/react` from an unpublished local vendor tarball; registry-based
  cross-repository installation is documented as a future/coordinated path.
- `README.md`, `docs/distribution/RELEASE_PROCESS.md`, and
  `docs/distribution/LOCAL_DEVELOPMENT.md` document GitHub Packages
  authentication and the existing NexSignVault access requirement, but not the
  complete manual approval and CI/local permission matrix.

## 10. Impact Analysis

- `.github/workflows/release.yml` permissions only; no publish command change.
- `.npmrc` verified/preserved or tightened without adding credentials.
- `docs/distribution/RELEASE_PROCESS.md`, `docs/distribution/LOCAL_DEVELOPMENT.md`,
  `README.md`, and the package release validation skill.
- `CHANGELOG.md` and this implementation record.
- No package export, runtime, dependency, version, or consumer source changes.

## 11. Architecture and Design

Use GitHub Actions' repository-scoped `GITHUB_TOKEN` with explicit job-level
least privilege: the verify job receives `contents: read`; the publish job
receives `contents: read` and `packages: write`; workflow-level permissions are
empty so no unlisted job inherits extra access. Keep `NODE_AUTH_TOKEN` supplied
from `secrets.GITHUB_TOKEN` only in the publish job, and let `setup-node`
generate the temporary runner `.npmrc` for the scoped package registry. Keep
the committed project `.npmrc` limited to scope routing so unrelated npm
dependencies still resolve from their default registry. Document the manual
package-settings grant for `GabrielAlmeidaFlores/nexsignvault` alongside
consumer CI permissions and local user-level token setup.

## 12. Alternatives Considered

- Adding a repository PAT secret for publishing: rejected; GitHub Actions
  `GITHUB_TOKEN` with `packages: write` is native and avoids long-lived
  credentials.
- Putting an auth token or environment expansion in committed `.npmrc`:
  rejected; project config must remain credential-free and setup-node/user-level
  config owns authentication.
- Setting a global `registry=https://npm.pkg.github.com`: rejected; it would
  redirect unrelated npm dependencies.
- Trying to modify remote package access through the current token: rejected
  because the token lacks package permission and the package is not found; the
  action is recorded as requiring manual owner approval after publication.
- Publishing a package to test access: prohibited by the task.

## 13. Technical Decisions

- Use workflow-level `permissions: {}` and job-level minimum grants:
  `verify: contents: read`; `publish: contents: read, packages: write`.
- Keep `NODE_AUTH_TOKEN` sourced from `secrets.GITHUB_TOKEN` and scoped to the
  publish job.
- Preserve `@gabrielalmeidaflores:registry=https://npm.pkg.github.com` in
  `.npmrc` without an unscoped registry directive or auth entries.
- Document user-level classic PAT with `read:packages` for local installation
  and `write:packages` only for explicitly authorized manual publish scenarios;
  CI uses `GITHUB_TOKEN` after package access is granted.
- Document NexSignVault package access as a manual package-settings grant to
  the `GabrielAlmeidaFlores/nexsignvault` repository with read role.

## 14. Implementation Strategy

1. Create and validate this record and linked changelog entry.
2. Tighten release workflow permissions to explicit job-level minimums while
   preserving `GITHUB_TOKEN` and scoped setup-node behavior.
3. Verify `.npmrc` scoping and package metadata; avoid credential storage.
4. Update README and distribution documentation for local authentication,
   cross-repository installation, package access, and manual approval.
5. Update relevant skill guidance.
6. Run authenticated read-only `gh` permission checks and record exact results
   and manual blockers.
7. Run implementation validation, formatting, lint, typecheck, and package
   checks; finalize record/changelog.

## 15. Atomic Commit Plan

- Workflow permission hardening and scoped registry verification.
- Authentication/consumer-access documentation and skill updates.
- Final traceability and validation evidence.

Do not publish, create release artifacts, tag, push, or change remote package
settings.

## 16. Detailed Implementation

Hardened `.github/workflows/release.yml` so workflow-level permissions are
empty (`permissions: {}`); the `verify` job receives only `contents: read` and
the `publish` job receives only `contents: read` plus `packages: write`. The
publish job continues to use the native `NODE_AUTH_TOKEN:
${{ secrets.GITHUB_TOKEN }}` environment variable and `setup-node` scoped
configuration for `https://npm.pkg.github.com` and
`@gabrielalmeidaflores`. The publish command remains
`pnpm publish --no-git-checks --access public`; no repository PAT secret is
configured.

Verified `.npmrc` remains credential-free and contains only
`@gabrielalmeidaflores:registry=https://npm.pkg.github.com` and
`save-exact=true`; no global registry redirect or npmjs publication target is
present. Verified package metadata remains associated with
`GabrielAlmeidaFlores/nex-ui` with GitHub Packages public publish configuration.

Expanded README, `docs/distribution/RELEASE_PROCESS.md`,
`docs/distribution/LOCAL_DEVELOPMENT.md`, and the package release validation
skill with local `read:packages` user-level authentication, CI `GITHUB_TOKEN`
permissions, scoped registry resolution, cross-repository NexSignVault package
access, and manual package-settings approval steps. No package publication or
release pipeline expansion was performed.

## 17. Affected Files and Modules

- `.github/workflows/release.yml` — explicit minimum job permissions and
  existing `GITHUB_TOKEN` publishing authentication.
- `.npmrc` — verified scoped registry configuration; no credential changes.
- `docs/distribution/RELEASE_PROCESS.md` — publishing permissions, package
  access, and manual approval process.
- `docs/distribution/LOCAL_DEVELOPMENT.md` — local authentication and
  cross-repository install guidance.
- `README.md` — installation/authentication summary and security boundaries.
- `.github/skills/package-release-validation/SKILL.md` — verification guidance.
- `CHANGELOG.md` and this record.

## 18. Public API and Contract Changes

No public API or package export changes. Release workflow permission contract
and operator documentation change; package distribution and consumer behavior
remain unchanged.

## 19. Dependencies

No new dependencies. Existing GitHub Actions, `gh` CLI, pnpm, Node.js, and
governance YAML tooling are reused.

## 20. Data and State Changes

No package, runtime, persistence, or version changes. Only workflow permission
configuration and documentation/test evidence change.

## 21. Security Considerations

Workflow-level permissions default to none; the publish job receives only
`contents: read` and `packages: write`; verify receives only `contents: read`.
Authentication remains environment-variable based through `GITHUB_TOKEN`.
Committed `.npmrc` contains no auth values and keeps unscoped dependencies on
the default registry. Local token guidance requires user-level configuration
with minimal `read:packages` scope and prohibits committing credentials.

## 22. Performance Considerations

No runtime or package performance impact. GitHub Actions setup-node temporary
registry configuration and scoped resolution add no measurable package cost.

## 23. Accessibility Considerations

No UI or accessibility impact.

## 24. Internationalization Considerations

No locale or translation impact.

## 25. Theme and UI/UX Considerations

No visual or theme impact.

## 26. Error Handling

Missing package permissions, authentication failures, or absent NexSignVault
package access are reported as explicit operator findings. Documentation
distinguishes automatic CI failures from manual GitHub package-settings actions
and requires verification before release.

## 27. Edge Cases

- Workflow-level permissions being absent or overly broad are corrected to
  explicit job-level minimums.
- An unscoped registry entry or committed credential in `.npmrc` is rejected by
  documentation and configuration review.
- The current token cannot read package settings; the implementation records
  this as a blocker for manual owner action rather than guessing or publishing.
- NexSignVault's existing vendor-tarball workflow remains unchanged; registry
  installation is documented as the coordinated release path.
- Package access grants must be made after the package exists and before the
  consumer workflow relies on `GITHUB_TOKEN`.

## 28. Unit Testing Strategy

Validate YAML syntax and workflow permission statements, `.npmrc` scope-only
registry content, package metadata association, and documentation references
with existing governance/lint/format commands. Record authenticated read-only
`gh` checks; do not add network tests or publication steps to unit testing.

## 29. Actual Unit Test Results

- Local workflow/auth script validation passed: workflow permissions are `{}`
  at workflow level, `verify` is `contents: read` only, `publish` is
  `contents: read` + `packages: write` only, `NODE_AUTH_TOKEN` uses
  `secrets.GITHUB_TOKEN`, and setup-node uses
  `registry-url: https://npm.pkg.github.com` with
  `scope: @gabrielalmeidaflores`.
- Local `.npmrc` script validation passed with only the scoped GitHub Packages
  registry and `save-exact=true`; no global registry redirect, credentials, or
  npmjs target.
- `pnpm quality` passed: 66 test files and 363 tests, coverage thresholds met
  (statements 92.61%, branches 85.66%, functions 91.11%, lines 92.79%), lint,
  typecheck, docs/design/governance checks, build, package verification, and
  isolated consumer verification. `pnpm implementation:validate` and Prettier
  checks passed.

## 30. Quality Gate Results

`pnpm quality` passed in full. Authenticated read-only GitHub checks using `gh`
showed:

- Authenticated account `GabrielAlmeidaFlores`; token scopes exclude
  `read:packages`/`write:packages`.
- `GabrielAlmeidaFlores/nex-ui` is public, Actions-enabled, default workflow
  permission `read`, with active CodeQL, Quality, and Release workflows.
  Repository Actions secrets are empty, so no PAT secret is configured.
- `GabrielAlmeidaFlores/nexsignvault` is public and Actions-enabled; package
  access cannot be granted by the available repository-scoped token.
- Package REST lookup returns 404 and package listing returns 403 because the
  token lacks `read:packages` and the package is not currently available.
- The remote release workflow currently reflects the pre-change committed
  workflow; local permission hardening requires a future authorized commit and
  push before remote validation. No publication occurred.

Manual approval/configuration required:

1. Push the authorized workflow change before expecting the hardened
   job-level permission layout to run remotely.
2. After the package exists and is publicly visible, a package owner must add
   `GabrielAlmeidaFlores/nexsignvault` with `Read` access under the package's
   **Manage Actions access** settings for NexSignVault CI `GITHUB_TOKEN`
   installation.
3. If package settings must be inspected or changed through API automation, a
   token with appropriate `packages` permission is required; the current token
   lacks it.

Visual gate: not applicable; no visible UI changes.

## 31. Migration and Compatibility

Existing package identity, exports, build, consumer tarball, and release
trigger behavior remain compatible. Workflow permissions remain sufficient for
checkout/verification and publication through `GITHUB_TOKEN`. NexSignVault must
be granted read access manually before its CI can install from GitHub Packages.

## 32. Rollback Strategy

Restore the previous workflow permissions and documentation text, remove the
traceability record/changelog entry if reverted, and leave package metadata and
remote settings untouched. No data or package migration is required.

## 33. Risks and Mitigations

- Risk of insufficient publish permissions: retain explicit publish job
  `packages: write` and verify setup-node scope/registry.
- Risk of over-privileged workflows: use workflow-level empty permissions and
  job-level minimum grants.
- Risk of credential leakage: keep tokens out of project `.npmrc` and use
  user-level configuration or runner-generated environment credentials.
- Risk of unrelated dependencies resolving from GitHub Packages: retain only
  the scoped `@gabrielalmeidaflores` registry entry.
- Risk of assuming NexSignVault access is configured: record the manual
  package-settings action and verify after publication.

## 34. Known Limitations

The current `gh` token lacks `read:packages`, the package API returns 404, and
no package has been published by this implementation. Remote package visibility
and NexSignVault package access cannot be changed through the available token;
they require manual owner approval in GitHub package settings after publication.
No release pipeline change beyond permission hardening is implemented.

## 35. Implementation Deviations

The implementation followed the plan. Remote package access could not be
configured because the current authenticated token lacks package permissions
and package lookup returned 404; this is recorded as manual approval rather
than bypassed. The existing release workflow was only permission-hardened; no
new release pipeline or publication was implemented. The remote workflow file
remains pre-change until an authorized commit and push.

## 36. Implementation Progress

- 2026-12-26: Read applicable AGENTS/skills and distribution/security guidance;
  inspected `release.yml`, `.npmrc`, package metadata, README/distribution docs,
  and authenticated GitHub repository/workflow/secret state; created this
  record and planned changelog entry.
- 2026-12-26: Hardened release workflow job permissions, verified scoped
  registry configuration and environment-based `GITHUB_TOKEN` auth, expanded
  local/cross-repository documentation and release skill guidance, ran full
  `pnpm quality` plus authenticated read-only GitHub checks, recorded manual
  approval requirements, and marked the record COMPLETED.

## 37. Related Resources

- [CHANGELOG](../../CHANGELOG.md)
- [Implementation record IMP-0052](./0052-github-packages-registry-configuration.md)
- [Release process](../distribution/RELEASE_PROCESS.md)
- [Local development](../distribution/LOCAL_DEVELOPMENT.md)
- [Repository hygiene](../engineering/REPOSITORY_HYGIENE.md)
- [Quality gates](../engineering/QUALITY_GATES.md)
- [Package release validation skill](../../.github/skills/package-release-validation/SKILL.md)

## 38. Final Outcome

Completed. The local release workflow grants only minimum job-level permissions
(`verify`: `contents: read`; `publish`: `contents: read` + `packages: write`)
and uses native `GITHUB_TOKEN` authentication through `NODE_AUTH_TOKEN`;
`.npmrc` remains credential-free and scoped to `@gabrielalmeidaflores`; package
metadata remains associated with `GabrielAlmeidaFlores/nex-ui`; documentation
covers local developer authentication, cross-repository NexSignVault
installation, and manual package access approval. Full Nex UI quality gates
pass. No package was published. Remote workflow permission hardening requires
an authorized commit/push, and package access for NexSignVault requires manual
owner configuration after publication because the current token lacks package
permissions.

## 39. Validation Plan

Before implementation, validate this record and changelog with
`pnpm implementation:validate` and targeted Prettier checks.

During implementation verify:

- Release workflow YAML parses and grants only:
  workflow-level no extra permissions, verify `contents: read`, publish
  `contents: read` + `packages: write`; publishing uses
  `NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}`.
- `.npmrc` contains only scoped `@gabrielalmeidaflores` GitHub Packages
  resolution and existing non-auth settings; no global registry redirect or
  credential.
- Package metadata associates the package with the correct repository and
  publishes public to GitHub Packages.
- Documentation covers local developer authentication, cross-repository
  NexSignVault installation/CI access, manual approval, and credential hygiene.
- Authenticated `gh` checks record repository permissions, Actions defaults,
  workflow presence, secrets absence, and package API limitations.

Commands:
`pnpm implementation:validate`, `pnpm exec prettier --check` on changed files,
`node scripts/governance/validate-repository-governance.mjs`, `pnpm lint`, `pnpm typecheck`, `pnpm
docs:check`, `pnpm package:verify`, and `pnpm quality`; authenticated read-only
checks via `gh auth status`, `gh api repos/GabrielAlmeidaFlores/nex-ui`,
`gh api repos/GabrielAlmeidaFlores/nex-ui/actions/permissions`,
`gh api repos/GabrielAlmeidaFlores/nex-ui/actions/permissions/workflow`,
`gh api repos/GabrielAlmeidaFlores/nex-ui/actions/workflows`,
`gh api repos/GabrielAlmeidaFlores/nex-ui/actions/secrets`, and package API
probes. Record exact outcomes and manual blockers.
