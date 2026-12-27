---
id: IMP-0072
title: "Publish under NexGlobalOrg and migrate the Nex UI package namespace"
repository: nex-ui
area: "publication-package-integration"
type: "governance"
status: BLOCKED
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations: []
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: true
affected_versions: ["0.13.0"]
---

# IMP-0072 — Publish under NexGlobalOrg and migrate the Nex UI package namespace

## 1. Executive Summary

Publish the existing repository under the authorized organization login `NexGlobalOrg` (user clarified target instead of non-existent `NexGlobal`) while preserving history, PRs, protections, and release behavior; this implementation is blocked before remote/package migration.

## 2. Background and Context

The requested `NexGlobal` owner does not exist (404). The user-created organization is `NexGlobalOrg` (id 373985122), currently with zero repositories, null display name/description, and the default avatar. Local branding plans remain incomplete (see related implementation).

## 3. Problem Statement

Publication and package integration cannot proceed until previous branding work is complete, the target `NexGlobalOrg` namespace is prepared, GitHub access has the required scopes, and the runtime's no-commit policy is handled by a human commit/push boundary.

## 4. Motivation

Publish ready repositories and a canonical GitHub Packages package while preserving repository history, public-safety, and independent consumer installation.

## 5. Objectives

Transfer existing `nex-ui` and publish `NexSignVault` under `NexGlobalOrg`; migrate Nex UI package namespace to `@nexglobalorg/nex-ui`; consume the published package in NexSignVault; configure metadata/topics/protection; validate public access and clean installs.

## 6. Non-Objectives

Do not migrate or publish NexLightChain; do not deploy AWS infrastructure; do not fabricate package publication or clean-install validation; do not weaken quality gates or unit-test-only policy; do not invent a license.

## 7. Requirements

Both repositories public under `NexGlobalOrg`; preserve history, branches, tags, releases, issues/PRs, protections/workflows; complete public-disclosure audit; remove vendor tarballs; use GitHub Packages; preserve existing automated release strategy; verify independent clones; human commits/pushes required.

## 8. Acceptance Criteria

Repositories accessible at `https://github.com/NexGlobalOrg/nex-ui` and `https://github.com/NexGlobalOrg/NexSignVault`; metadata/topics set; protections confirmed; Nex UI publishes `@nexglobalorg/nex-ui`; NexSignVault cleanly installs from published package; no secrets/vendor copies; quality gates pass.

## 9. Existing Implementation Analysis

Nex UI is public at `GabrielAlmeidaFlores/nex-ui` with active Protect main ruleset, branches, PRs, and remote history. NexSignVault remote `GabrielAlmeidaFlores/nexsignvault` is public but empty; local history has not been pushed. Local plans IMP-0071/IMP-0063 are IN_PROGRESS; Nex UI format check fails on five files; NexSignVault mock-backend build blockers were locally fixed but branding/screenshots/quality finalization remains. `@nexglobalorg/nex-ui` does not exist; 64 references use `@nexglobalorg/nex-ui`; NexSignVault tracks 35 vendor tarballs and depends on `@nex-ui/react` file tarball.

## 10. Impact Analysis

Affects both repositories, package metadata/imports/lockfiles, release workflow scope, README/package docs, repository metadata/topics/rulesets, and GitHub Packages. NexLightChain is untouched.

## 11. Architecture and Design

Use GitHub repository transfer for existing Nex UI to preserve PRs/issues/history; create or transfer NexSignVault without overwriting unrelated repositories; publish Nex UI from its release workflow to GitHub Packages; replace NexSignVault vendor/file dependency with exact `@nexglobalorg/nex-ui` version after publication.

## 12. Alternatives Considered

Creating new repositories would lose existing PRs/history; publishing under `@gabrielalmeidaflores` would violate target scope; migrating NexSignVault to an unpublished package would break independent installs; renaming org without authorization was rejected.

## 13. Technical Decisions

Target owner is `NexGlobalOrg`; package scope is `@nexglobalorg/nex-ui`; package registry is GitHub Packages; remote mutation and validation are blocked until scopes and human commits/pushes are supplied.

## 14. Implementation Strategy

Finish prior branding plans and local quality gates; update metadata/package namespace in Nex UI; publish package through existing release automation; migrate NexSignVault dependency/imports; create/transfer repositories; configure metadata/topics/protection; verify public rendering, Actions, packages, and clean consumer install.

## 15. Atomic Commit Plan

Human-created atomic Conventional Commits are required because this runtime prohibits `git add`/`git commit`: (1) complete prior branding/docs and screenshots; (2) package namespace and release metadata; (3) consumer dependency migration and vendor removal; (4) final records. Do not push before review.

## 16. Detailed Implementation

No remote or package migration executed because blockers remain. Local audit completed; see Implementation Progress.

## 17. Affected Files and Modules

Potential: package.json, release config/workflow, README/docs, tests/constants, pnpm-lock, package manifests and imports; NexSignVault package manifest/lock/imports/vendor; remote repository metadata/rulesets. No files changed for publication yet.

## 18. Public API and Contract Changes

Planned package import namespace changes from `@nexglobalorg/nex-ui` to `@nexglobalorg/nex-ui`; this is a compatibility migration and requires coordinated consumer updates.

## 19. Dependencies

NexSignVault must replace `@nex-ui/react`/vendor archive with the published `@nexglobalorg/nex-ui` exact version after publication. Nex UI has no new runtime dependency.

## 20. Data and State Changes

None. Persistent keys and protocol identifiers remain unchanged.

## 21. Security Considerations

No secret patterns found in tracked files or full local Git history for common token/private-key signatures; `.npmrc` files contain only registry/save-exact configuration; tracked env files contain mock-only non-secret VITE values. Token lacks admin:org/write:packages/read:packages. Public GitHub Packages still requires authentication for consumers.

## 22. Performance Considerations

No runtime change; package replacement only.

## 23. Accessibility Considerations

Preserve existing accessible application/components and README/screenshot presentation.

## 24. Internationalization Considerations

Preserve English README/product docs and pt-BR/en application locales.

## 25. Theme and UI/UX Considerations

Previous branding redesigns must be completed/visually verified before public publication; preserve light/dark logo assets and screenshots.

## 26. Error Handling

Do not hide missing scopes, empty remote refs, unpublished packages, or failed validation; record actionable blockers and require human intervention.

## 27. Edge Cases

Existing Nex UI PRs/branches/protection must survive transfer; empty NexSignVault remote has no branches/releases; avoid overwriting unrelated org repos; package publication cannot be assumed from local pack.

## 28. Unit Testing Strategy

Run existing unit-only gates after local completion; no browser/E2E suites added. Final package/consumer verification must use published package and independently cloned repositories.

## 29. Actual Unit Test Results

Not yet executed for this publication plan; prior local branding work passed focused tests but is not complete.

## 30. Quality Gate Results

Blocked. Nex UI `pnpm format:check` previously failed on five files; NexSignVault full quality not yet rerun after prior incomplete branding work. Remote Actions/package verification unavailable without scopes/commits.

## 31. Migration and Compatibility

Package namespace change requires downstream consumer updates; preserve repository history via transfer; keep legacy compatibility identifiers documented during transition.

## 32. Rollback Strategy

Abort before remote transfer/publication or revert package namespace commits and restore previous dependency baseline; do not delete released package versions.

## 33. Risks and Mitigations

Risk of wrong owner/scope: confirmed with user to use `NexGlobalOrg`/`@nexglobalorg/nex-ui`. Risk of losing PRs: transfer existing repo. Risk of broken consumer install: publish/verify package before migrating NexSignVault. Risk of accidental disclosure: audit findings resolved/reviewed before push.

## 34. Known Limitations

`NexGlobal` does not exist; target is `NexGlobalOrg`. Scopes still missing at time of writing. Runtime cannot create commits. Previous branding implementations remain incomplete. Licensing remains unresolved (Nex UI UNLICENSED; NexSignVault no license).

## 35. Implementation Deviations

None beyond target owner clarification from `NexGlobal` to user-created `NexGlobalOrg` and scope `@nexglobalorg/nex-ui`.

## 36. Implementation Progress

2026-12-26: Verified org/repo state, token scopes, remotes/history, package metadata, and public-disclosure audit (no secret patterns; 35 vendor tarballs tracked in NexSignVault; env/.npmrc non-secret; no tracked build/coverage artifacts). No transfer/push/package publication performed.

## 37. Related Resources

[IMP-0071 branding record](0071-professional-branding-and-readme-redesign.md), [implementation traceability](../engineering/IMPLEMENTATION_TRACEABILITY.md), [release process](../distribution/RELEASE_PROCESS.md).

## 38. Final Outcome

BLOCKED pending completion of prior branding work, token scope refresh (`admin:org`, `write:packages`, `read:packages`), human commits/pushes, repository transfer/creation, package publication, consumer migration, and remote metadata/protection configuration.

## 39. Validation Plan

After blockers clear: verify `NexGlobalOrg` repositories public and non-empty; confirm history/branches/tags/PRs/protections preserved; verify metadata/topics; verify `@nexglobalorg/nex-ui` package publication; verify NexSignVault clean clone install from published package; run both canonical quality gates; inspect README/branding screenshots light/dark; record exact commands/results.
