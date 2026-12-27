---
id: IMP-0063
title: "GitHub Packages migration to the nex organization namespace"
repository: nex-ui
area: "package-distribution"
type: "dependency"
status: BLOCKED
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations:
  ["IMP-0061", "IMP-0062", "IMP-0054", "IMP-0055", "IMP-0056", "IMP-0059"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: true
affected_versions: []
---

# IMP-0063 — GitHub Packages migration to the nex organization namespace

## 1. Executive Summary

Migrate Nex UI's GitHub Packages distribution from the personal namespace to
the requested `@nex/nex-ui` package under the `nex` organization, updating
package metadata, scoped registry/auth, Release Please and release workflow
configuration, package validators/tests, documentation, and NexSignVault's
consumer dependency. The work is blocked because the `nex` organization does
not exist (the name is an existing user), the repository transfer has not
occurred, the old package has no accessible published versions, and the
authenticated token lacks required package/org scopes.

## 2. Background and Context

Nex UI currently declares `name: "@gabrielalmeidaflores/nex-ui"`, publication
to GitHub Packages, repository URLs under `GabrielAlmeidaFlores/nex-ui`, and
Release Please package name `@gabrielalmeidaflores/nex-ui`. The workflow scopes
`setup-node` to `@gabrielalmeidaflores`.

Audit evidence: `GET /orgs/nex` returns 404; `users/nex` is an existing user
(ID 17336); the personal repository is still owned by
`GabrielAlmeidaFlores/nex-ui`; an authenticated `npm.pkg.github.com` probe for
`@gabrielalmeidaflores/nex-ui` returns 404; no Git tags or GitHub Releases were
found. GitHub documentation for granular npm package permissions states that
package ownership is scoped to a personal account or organization and does not
change when a repository is transferred; a package linked to a transferred
repository loses that link and workflow access. A new package name under the
new namespace must therefore be published; the old package name cannot be
renamed/transferred by repository transfer.

## 3. Problem Statement

The target package name `@nex/nex-ui` cannot be published or authenticated
because the `nex` organization does not exist and the repository has not been
transferred. Changing package metadata/workflows/consumer manifests now would
produce an unresolvable package and misleading documentation. Published
versions, if any existed, must not be deleted or overwritten.

## 4. Motivation

Organization-scoped distribution requires a coordinated package identity,
registry authentication, release automation, and consumer migration while
preserving repository history, release records, and compatibility guidance for
the old namespace.

## 5. Objectives

- Inspect current package identity, publication state, repository association,
  and release/versioning history.
- Confirm GitHub behavior for transferring versus republishing scoped npm
  packages.
- Migrate package metadata, registry/auth scope, release automation, package
  verification, and tests to `@nex/nex-ui` after org/ownership is available.
- Keep public visibility and appropriate repository access.
- Preserve versioning history/tags/releases wherever technically possible.
- Update NexSignVault to consume exact published `@nex/nex-ui` versions with
  new imports, lockfile, docs, and isolated GitHub Packages validation.
- Never delete old package/versions or expose credentials.

## 6. Non-Objectives

- Do not create/choose the `nex` organization in this task.
- Do not transfer repositories or package ownership here.
- Do not delete the previous package or versions, tags, or releases.
- Do not publish an unpublished package or manually bypass release automation.
- Do not rename package scope in only one repo or rewrite historical records.
- Do not commit credentials or authenticated `.npmrc` files.

## 7. Requirements

- Verify `nex` organization, owner membership, repository transfer, and new
  repository URL before package migration.
- Verify existence/status of old package versions before migration; never
  delete/overwrite them.
- Update package name to `@nex/nex-ui`, repository/homepage/bugs to `nex/nex-ui`,
  `publishConfig` GitHub Packages/public access, and author attribution kept
  personal.
- Update `@nex` scoped registry config/auth in local docs, workflow, Release
  Please config, release orchestrator metadata URL, package verifier/governance
  validators and tests.
- Update README badges, install/auth commands, examples, exports/tests, and
  documentation links that refer to the package scope/repository owner.
- Update NexSignVault dependency, imports, style/theme-token subpaths, lockfile,
  docs/skills/validators, and remove legacy vendor exceptions only after
  published exact package verification.
- Validate isolated consumer installation with GitHub Packages auth in both
  repositories and run full quality pipelines.
- Do not delete old package/versions; document migration/compatibility strategy.

## 8. Acceptance Criteria

1. Organization/ownership/package/repository state verified with actual
   GitHub evidence.
2. Package transfer vs republish behavior documented; no unauthorized package
   deletion or overwrite.
3. Nex UI publishes and verifies `@nex/nex-ui` through protected release
   automation with updated metadata, scope/auth, release config, validators,
   tests, and docs; personal author attribution preserved.
4. NexSignVault consumes exact published `@nex/nex-ui`, with updated imports,
   lockfile, tooling/docs, and no sibling/vendor dependency.
5. Isolated GitHub Packages authenticated consumer install succeeds.
6. Complete quality pipelines pass independently in both repositories.

## 9. Existing Implementation Analysis

- `package.json`: `name: "@gabrielalmeidaflores/nex-ui"`, repository/homepage/
  bugs under `GabrielAlmeidaFlores/nex-ui`, author URL personal, publishConfig
  GitHub Packages/public, version `0.13.0`, local version not published.
- `release-please-config.json`: `package-name:
"@gabrielalmeidaflores/nex-ui"`, baseline `0.1.0`; manifest has `.` `0.1.0`.
- `.github/workflows/release.yml`: `setup-node` `scope:
"@gabrielalmeidaflores"`; publish uses `GITHUB_TOKEN` and
  `pnpm release:publish`.
- `scripts/release/orchestrate-release.mjs`: default repository personal,
  `PACKAGE_NAME` personal, registry metadata URL personal-encoded.
- `scripts/package/validate-package-distribution.mjs`, `scripts/governance/validate-repository-governance.mjs`, README/package
  tests: expected package name/repository URLs/scopes personal.
- README/distribution docs: personal scope/auth install commands, badges,
  repository/consumer URLs, package examples.
- NexSignVault: currently legacy `@nex-ui/react` vendor tarball dependency;
  target canonical package references are `@gabrielalmeidaflores/nex-ui`.
- Audit: personal package registry probe 404; no tags/releases; no org `nex`.
- GitHub docs: granular npm packages are owner/org scoped; repository transfer
  does not change package owner, removes repo link, and can break workflow
  access; a new package under the new namespace must be published.

## 10. Impact Analysis

Future changes affect package identity/metadata, package name and all imports,
registry/auth scopes, Release Please config, release workflow, package
validators/tests, README/distribution docs, NexSignVault dependency/lockfile and
imports, and published package lifecycle. This is a breaking package-name
migration for consumers; old package name cannot be renamed in place.

## 11. Architecture and Design

Publish a new `@nex/nex-ui` package from the transferred `nex/nex-ui` repository
using the existing immutable Release Please workflow, keeping GitHub Packages
as the sole registry and public visibility. Keep any old `@gabrielalmeidaflores`
package untouched (no deletion); document old-name compatibility/redirect
guidance if an old package exists. Preserve repository tags/releases and
version history semantics; package name change does not rewrite old history.
Update NexSignVault only after the new package version is verified, using exact
pin and scoped auth.

## 12. Alternatives Considered

- Assume repository transfer renames npm package: rejected; GitHub docs state
  granular package owner does not change on repo transfer and link is removed.
- Delete/recreate old package: rejected; must not delete old package/versions.
- Blindly change package scope before org exists: rejected; package cannot
  resolve/publish and metadata would be wrong.
- Keep old package name indefinitely: rejected for org distribution goal; must
  document compatibility and migrate consumer.

## 13. Technical Decisions

- Treat package migration as a new-name publication, not package rename.
- Do not delete or overwrite old package/versions/tags/releases.
- Preserve author attribution (`Gabriel Almeida Flores`/personal author URL) and
  historical implementation records.
- Use exact scoped registry `@nex:registry=https://npm.pkg.github.com` and
  least-privilege auth after org exists.
- Keep migration blocked until org/repository ownership and package state are
  verified.

## 14. Implementation Strategy

1. Create/validate this blocked record and changelog entry.
2. Wait for `nex` organization creation and native repository transfer; verify
   old package state and GitHub package transfer/republish strategy.
3. Update Nex UI metadata, scopes/auth, release workflow/config, validators,
   tests, docs; publish new `@nex/nex-ui` through protected automation.
4. Update NexSignVault dependency/imports/lockfile/tooling/docs to `@nex/nex-ui`;
   remove legacy vendor baseline only after verification.
5. Verify isolated GitHub Packages consumer and run complete quality in both.

## 15. Atomic Commit Plan

No staging/commits allowed in this runtime. Future changes split into Nex UI
package identity/config, docs/validators/tests, published release verification,
and NexSignVault consumer migration.

## 16. Detailed Implementation

No package, scope, workflow, manifest, lockfile, or consumer change was applied
because organization/package prerequisites are missing.

## 17. Affected Files and Modules

Nex UI: `package.json`, `release-please-config.json`, `.release-please-manifest.json`,
`.github/workflows/release.yml`, `scripts/release/orchestrate-release.mjs`,
`scripts/package/validate-package-distribution.mjs`/tests, `scripts/governance/validate-repository-governance.mjs`/tests,
`tests/readme.test.ts`, README/distribution docs, package release skill, and
active showcase/package examples. NexSignVault: `frontend/package.json`,
`frontend/pnpm-lock.yaml`, source/script imports, semantic-color Stylelint
plugin, `frontend/.npmrc`, AGENTS/docs/skills, quality-integrity validators and
tests, and README/install docs.

## 18. Public API and Contract Changes

Breaking distribution contract: package coordinate changes from
`@gabrielalmeidaflores/nex-ui` to `@nex/nex-ui`. Component API/exports remain
compatible; consumers must update dependency name, imports, styles/theme-token
subpaths, registry scope/auth, lockfile, and docs. Old package is not deleted.

## 19. Dependencies

No dependency change yet. Publishing uses existing Release Please/pnpm
workflow; consumer migration requires published exact `@nex/nex-ui` version.
No new runtime dependency is needed.

## 20. Data and State Changes

No state changed. Future package metadata/registry scope and consumer lockfile
update; no old package deletion or package history rewrite.

## 21. Security Considerations

Never commit tokens or auth `.npmrc`; use user-level `read:packages`/CI
`GITHUB_TOKEN` least privilege. Verify public visibility; keep private/repo
access controls appropriate; do not expose credentials or delete package
history. Validate registry scope/auth in isolated consumer.

## 22. Performance Considerations

No runtime/build performance changes expected; verify packed artifact size and
consumer build after rename.

## 23. Accessibility Considerations

No UI changes expected; preserve component behavior and theme APIs.

## 24. Internationalization Considerations

No locale changes expected.

## 25. Theme and UI/UX Considerations

No visual changes expected; styles/theme-tokens subpaths must remain valid under
new package name and be verified in isolated consumer.

## 26. Error Handling

Fail closed on missing org/ownership, unresolved package name, registry/auth
failure, unpublished version, package deletion attempt, metadata mismatch,
lockfile mismatch, or quality failure. Never bypass release automation.

## 27. Edge Cases

- `nex` name remains an existing user; org cannot be assumed.
- Old package probe returns 404 currently; verify again after org/transfer and
  preserve any existing versions if found.
- Repository transfer removes package linkage for granular npm packages; verify
  workflow access/package links after transfer.
- Preserve personal author metadata/historical records while updating repo/scope
  URLs.
- NexSignVault still uses legacy vendor alias; migrate only after new package is
  published and exact version verified.

## 28. Unit Testing Strategy

Future changes update package/governance/README/release tests for `@nex` scope
and `nex/nex-ui` URLs, verify metadata/registry/immutable publish/quality order,
update NexSignVault import/validator tests, and run isolated consumer install
with GitHub Packages auth. For blocked state, governance validation only.

## 29. Actual Unit Test Results

No migration code/tests changed or run; package/org unavailable. Governance
validation is recorded in section 30.

## 30. Quality Gate Results

- `GET /orgs/nex` 404; `users/nex` existing user ID 17336; repo remains personal.
- Package registry probe for `@gabrielalmeidaflores/nex-ui` returned HTTP 404.
- No Git tags/GitHub Releases observed in current remote state.
- No package/workflow/scope changes executed.
- `pnpm implementation:validate` and targeted Prettier check validated this
  record/changelog.

## 31. Migration and Compatibility

Future migration publishes a new package name, so consumers using
`@gabrielalmeidaflores/nex-ui` keep existing old package versions untouched and
must update imports/metadata to `@nex/nex-ui` for new releases. Repository
history/tags/releases and author attribution are preserved; package versions
cannot be re-owned/renamed. Because old package has no accessible published
version currently, verify state before migration and retain any old versions
without deletion.

## 32. Rollback Strategy

No rollback needed because no changes. If future publication under new name
fails, stop before deleting old package/versions; restore previous manifests
only with explicit packaging decision and keep published immutable versions
auditable.

## 33. Risks and Mitigations

- Risk of assuming package transfer is automatic: documented GitHub behavior;
  publish new package name and keep old untouched.
- Risk of breaking consumers: document breaking package-name migration and
  exact version pin process; update NexSignVault after verified publication.
- Risk of credential exposure: use scoped registry + secret stores only.
- Risk of losing release history: preserve repo history/tags/releases and don't
  delete old package versions.
- Risk of scope/auth mismatch: update workflow/package/validators/tests together
  and run isolated consumer validation.

## 34. Known Limitations

`nex` organization does not exist; repository transfer and package publication
are blocked; current token lacks `admin:org`/`read:packages`; old package
published-state verification incomplete; NexSignVault still on legacy vendor
alias.

## 35. Implementation Deviations

None; work stopped at organization/ownership blocker.

## 36. Implementation Progress

- 2026-12-26: Audited package identity/version/publication state, repository
  ownership, metadata, release config/workflow, README/validators/tests,
  NexSignVault consumer state, and GitHub docs on package transfers. Created
  blocked plan/changelog entry.

## 37. Related Resources

- [IMP-0061 repository transfer block](./0061-github-personal-repository-transfer.md)
- [IMP-0062 repository references](./0062-repository-references-nex-organization.md)
- [Release process](../distribution/RELEASE_PROCESS.md)
- [Package build](../distribution/PACKAGE_BUILD.md)
- [Package release governance skill](../../.github/skills/package-release-validation/SKILL.md)
- [CHANGELOG](../../CHANGELOG.md)

## 38. Final Outcome

Blocked. No package metadata, namespace, registry/auth, release workflow,
consumer dependency, lockfile, or documentation reference was changed. The
package cannot be migrated until `nex` organization and repository ownership are
real and verified; GitHub npm package ownership cannot be renamed by repository
transfer, so the migration will publish `@nex/nex-ui` as a new package while
keeping the prior package and versions untouched.

## 39. Validation Plan

Before future migration: verify org/ownership/repo transfer, old/new package
registry state, GitHub package transfer/republish limitation, token scopes, and
that no credential is committed. After migration: run focused package/release/
governance/consumer tests, complete quality in Nex UI and NexSignVault, isolated
GitHub Packages authenticated install, metadata/URL/scope checks, and verify old
package/versions are untouched. Record exact results and explicit compatibility
notes. Blocked-state validation: `pnpm implementation:validate` and targeted
Prettier checks.
