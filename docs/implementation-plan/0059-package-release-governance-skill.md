---
id: IMP-0059
title: "Package release governance skill and enforceable release hygiene"
repository: nex-ui
area: "release-governance"
type: "governance"
status: PLANNED
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations:
  [
    "IMP-0052",
    "IMP-0053",
    "IMP-0054",
    "IMP-0055",
    "IMP-0056",
    "IMP-0057",
    "IMP-0058",
  ]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0059 — Package release governance skill and enforceable release hygiene

## 1. Executive Summary

Improve the existing Nex UI `package-release-validation` skill into the
dedicated package-release governance skill for publishing Nex UI and its
consumption by NexSignVault, document the permanent registry, immutability,
semantic-versioning, quality-gate, metadata/documentation, consumer dependency,
credential, and branch-protection rules, update the relevant AGENTS and skill
indexes without duplicating canonical policies, and add unit-tested credential
hygiene validation to the existing governance checker.

## 2. Background and Context

Nex UI already has `.github/skills/package-release-validation/SKILL.md`,
GitHub Packages registry/metadata checks in `scripts/governance/validate-repository-governance.mjs`,
strict package tarball/metadata validation in `scripts/package/validate-package-distribution.mjs`,
Release Please configuration, and release workflow/ordering tests in
`scripts/release-workflow.test.mjs`. The current skill covers artifact
validation, authentication, and pipeline ordering but does not state every
permanent governance rule explicitly, including immutability, consumer exact
pinning, vendor-tarball prohibition, credential hygiene, and branch-protection/
implementation-governance constraints.

`check-governance.mjs` validates package metadata, skills, agents, and
documentation structure but does not scan project files for committed
credentials. Existing quality and release checks remain authoritative.

## 3. Problem Statement

Release governance is distributed across a skill, docs, workflows, and
validators without a single discoverable governance skill that states all
permanent producer and consumer rules. Credentials could be committed in an
unguarded project file unless a focused automated check catches them. Rules
that are objectively enforceable should be enforced by existing checks with
unit tests rather than relying only on prose.

## 4. Motivation

Nex UI and NexSignVault are independently maintained repositories that must
stay synchronized through published, immutable GitHub Packages releases. A
dedicated governance skill and enforceable checks reduce accidental vendor
dependencies, manual publication bypasses, credential leaks, metadata drift,
and release-process regressions.

## 5. Objectives

- Improve the existing package-release skill as the dedicated package-release
  governance workflow for Nex UI and NexSignVault consumption.
- Document all permanent rules with links to canonical release, build,
  security, traceability, and consumer docs without duplicating long procedures.
- Update root/related AGENTS and skill catalogs/activation entries to point to
  the governance skill and existing canonical documents.
- Add automated credential hygiene validation to the existing governance check
  and unit tests for objectively enforceable cases.
- Preserve and rely on existing release workflow, package verification,
  implementation-governance, and quality tests for immutable publication,
  semantic versioning, quality gates, metadata/docs, and branch protection.

## 6. Non-Objectives

- Do not publish a package, create tags/releases, or modify remote settings.
- Do not rename/delete the existing skill directory and break historical links.
- Do not duplicate full release procedures inside AGENTS or the skill.
- Do not weaken, suppress, or bypass existing quality, lint, or governance gates.
- Do not add runtime dependencies or change public package contracts.
- Do not claim NexSignVault migration is complete while it remains blocked.

## 7. Requirements

- GitHub Packages remains the official package registry; no competing npmjs
  publication configuration.
- Published versions are immutable; publication/retry paths never overwrite or
  delete an existing version/tag/release.
- Releases follow Semantic Versioning and Conventional Commits through Release
  Please; release notes stay in GitHub Releases while `CHANGELOG.md` remains
  implementation-governed.
- Publication requires all quality gates plus package/consumer verification.
- Package metadata, README, LICENSE, exports, and distribution documentation
  remain accurate and verified from the packed artifact.
- NexSignVault consumes only published, explicitly versioned Nex UI package
  dependencies from GitHub Packages; vendored tarballs must not be reintroduced.
- Credentials are never committed; project registry config is credential-free
  and secrets live in user/CI secret stores.
- Release automation respects protected `main`, required checks, and documented
  implementation-governance commit policies.
- Automated validations and tests cover objectively enforceable rules without
  suppressions.

## 8. Acceptance Criteria

1. `package-release-validation/SKILL.md` is a concise, complete package-release
   governance skill with required sections and all permanent rules, linking to
   canonical docs.
2. Relevant `AGENTS.md`, skill catalogs, activation matrix, and agent guidance
   reference the governance skill without duplicating release procedure text.
3. Existing registry/metadata/quality/release/immutability/semver/package
   checks remain intact and pass.
4. New credential hygiene validation rejects literal tokens, authenticated
   project `.npmrc` values, private-key material, and credential files while
   allowing documented placeholders and secret references; focused unit tests
   cover valid and invalid cases.
5. Implementation governance, docs/check, formatting, focused tests, package
   and consumer verification, and full `pnpm quality` pass.

## 9. Existing Implementation Analysis

- `.github/skills/package-release-validation/SKILL.md` documents build, pack,
  metadata, authentication, ordered release pipeline, and consumer validation
  but lacks explicit permanent-rule statements for all governance concerns.
- `.github/skills/README.md`, `.github/skills/SKILL_ACTIVATION.md`, and agent
  profiles reference `package-release-validation`; the skill name must remain
  stable to preserve links.
- `scripts/governance/validate-repository-governance.mjs` validates package identity, GitHub Packages
  registry/access, metadata, skill structure/catalogs, agent profiles, docs,
  and quality command inclusion; it does not scan repository content for
  committed credentials.
- `scripts/package/validate-package-distribution.mjs` validates the exact production tarball,
  metadata, exports, README, and LICENSE.
- `scripts/release-workflow.test.mjs` covers main-only triggers, pinned setup,
  frozen install, complete quality before publish, package/consumer ordering,
  least-privilege permissions, Release Please baseline/policy, idempotent
  publish, and duplicate finalization.
- `scripts/governance/validate-implementation-records.mjs` enforces commits/records/changelog
  including the narrow automated Release Please commit policy.

## 10. Impact Analysis

Affected files are Nex UI skill, skills catalog/activation, AGENTS instructions,
governance checker and tests, and canonical release documentation links. No
runtime source, package exports, build output, or dependency changes are
required. Existing release and package validators remain the enforcement owners.

## 11. Architecture and Design

The improved skill becomes the operational entry point for release governance:
it states permanent rules and delegates detailed procedures to canonical docs.
`check-governance.mjs` gains a credential-hygiene inspector over project entries
and exposes actionable findings; unit tests use the existing in-memory
filesystem fixture. Existing package/release/implementation validators remain
unchanged except for documentation links and any assertions needed to keep the
governance skill aligned.

## 12. Alternatives Considered

- Create a second skill alongside package-release-validation: rejected to avoid
  duplicated instructions and broken agent references; improve the existing
  skill in place.
- Duplicate every release rule in AGENTS: rejected; AGENTS should point to the
  skill and canonical docs, not repeat mutable procedures.
- Scan only documentation for credentials: rejected; project config and source
  could leak credentials; inspect applicable text files and credential-shaped
  paths.
- Rely only on prose for immutability/registry rules: rejected where existing
  automated checks/tests can enforce them; keep prose authoritative and tests
  concrete.

## 13. Technical Decisions

- Keep skill directory/name `package-release-validation` for link stability and
  update its title/description/catalog labels to governance.
- Add content-based credential hygiene validation to `check-governance.mjs`
  with allowed placeholders (`${...}` and `${{ secrets.* }}`) and explicit
  findings for token prefixes, literal npm auth tokens, private key headers,
  and credential file extensions.
- Leave existing registry, package, release pipeline, and implementation
  validations authoritative; add tests only for new or previously uncovered
  objectively enforceable behavior.

## 14. Implementation Strategy

1. Create and validate this record and linked changelog entry.
2. Improve the package-release governance skill and update skill catalog, matrix,
   agent guidance, and AGENTS references.
3. Add credential hygiene validation and unit tests in `check-governance`.
4. Update release/package documentation links if needed and run focused tests,
   implementation governance, docs checks, formatting, package/consumer checks,
   and full `pnpm quality`.

## 15. Atomic Commit Plan

Git staging/commits are prohibited in this runtime. Changes remain unstaged for
human review in coherent units: skill/docs updates, governance validation and
tests, and final record/changelog completion.

## 16. Detailed Implementation

Implementation has not started. Actual edits and validation evidence will be
recorded after execution.

## 17. Affected Files and Modules

- `.github/skills/package-release-validation/SKILL.md`
- `.github/skills/README.md`, `.github/skills/SKILL_ACTIVATION.md`
- `AGENTS.md` and relevant agent profile wording if required
- `scripts/governance/validate-repository-governance.mjs`, `scripts/check-governance.test.mjs`
- `docs/distribution/RELEASE_PROCESS.md`, `docs/distribution/PACKAGE_BUILD.md`,
  `docs/engineering/IMPLEMENTATION_TRACEABILITY.md` only for concise governance
  links/consumer rules if needed
- this implementation record and `CHANGELOG.md`

## 18. Public API and Contract Changes

No package public API or runtime contract changes. Skill guidance and
governance validation become more explicit and stricter for credentials and
consumer dependency rules.

## 19. Dependencies

No new dependencies. Existing YAML, filesystem, and Vitest tooling is reused.

## 20. Data and State Changes

No application or release state changes. No registry, tag, release, or package
metadata is mutated.

## 21. Security Considerations

Credential hygiene validation must reject likely secrets while allowing
documented environment placeholders and GitHub Actions secret expressions.
No token values are read/logged. Existing `.gitignore`, credential-free `.npmrc`,
and least-privilege workflow rules remain authoritative.

## 22. Performance Considerations

The scan reads only non-generated text project entries and uses simple regexes;
overhead is small relative to existing full quality checks.

## 23. Accessibility Considerations

Not applicable; no UI changes.

## 24. Internationalization Considerations

Not applicable; documentation remains English.

## 25. Theme and UI/UX Considerations

Not applicable; no visual changes.

## 26. Error Handling

Credential findings are actionable and include relative path/line context.
Existing governance checks report all findings and exit nonzero. No secrets are
echoed; token matches are described by category/path, not value.

## 27. Edge Cases

- Allow `${GH_PACKAGES_READ_TOKEN}` and `${{ secrets.GITHUB_TOKEN }}` in docs
  and configs.
- Skip generated directories, dependencies, build outputs, and binary files.
- Credential file extensions and committed `.env` files fail even when content
  is not readable as text.
- Existing release checks remain authoritative for GitHub Packages registry,
  immutable publication, quality gates, and branch-protected workflow behavior.
- NexSignVault migration remains blocked until official package publication;
  governance skill states the consumer contract without claiming migration.

## 28. Unit Testing Strategy

Add focused tests in `scripts/check-governance.test.mjs` for credential-hygiene
acceptance/rejection, placeholder allowance, secret-file detection, and no
false positives in existing fixtures. Keep existing release/package tests
passing; no browser or integration tests.

## 29. Actual Unit Test Results

To be recorded after execution.

## 30. Quality Gate Results

To be recorded after execution.

## 31. Migration and Compatibility

Skill name and existing links remain compatible. Nex UI consumers and package
API are unaffected. The stricter credential check should pass existing
credential-free project configuration.

## 32. Rollback Strategy

Restore prior skill/AGENTS/catalog wording, remove credential validation and
tests, and revert record/changelog entries. No release or data rollback needed.

## 33. Risks and Mitigations

- Risk of false positive credential findings in docs/tests: only high-confidence
  token formats/literal auth assignments and explicit secret file names fail;
  allow documented placeholders; run full suite.
- Risk of duplicate instructions: link to canonical release/build/traceability
  docs and keep skill procedural.
- Risk of breaking skill links: retain existing skill directory/name and update
  catalog/matrix descriptions only.
- Risk of weakening gates: no suppressions; add validation to existing
  governance check and tests.

## 34. Known Limitations

Checks cannot prove absence of every possible secret format or prove remote
branch protection settings; GitHub secret scanning and remote rules remain
complementary. NexSignVault dependency migration/publication remains blocked by
the missing published package.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-26: Audited existing package-release skill, AGENTS, skill catalogs,
  governance checker/tests, release workflow tests, package verifier, and
  implementation governance; created this record and planned changelog entry.
  Implementation has not started.

## 37. Related Resources

- [Release process](../distribution/RELEASE_PROCESS.md)
- [Package build](../distribution/PACKAGE_BUILD.md)
- [Implementation traceability](../engineering/IMPLEMENTATION_TRACEABILITY.md)
- [Package release validation skill](../../.github/skills/package-release-validation/SKILL.md)
- [IMP-0055 release pipeline](./0055-production-release-pipeline.md)
- [IMP-0056 package artifacts](./0056-distributable-package-audit-and-validation.md)
- [CHANGELOG](../../CHANGELOG.md)

## 38. Final Outcome

Pending implementation and validation.

## 39. Validation Plan

Before implementation validate this record and changelog with
`pnpm implementation:validate` and targeted Prettier checks.

During implementation verify:

- Skill and index changes keep required skill sections, catalog/matrix parity,
  link integrity, and 200-line limits.
- Existing package/release tests continue proving registry, immutable publish,
  semantic versioning, quality-gate ordering, metadata/docs, and package
  verification behavior.
- Credential-hygiene unit tests cover allowed placeholders, literal npm auth
  tokens, GitHub token prefixes, private-key headers, and committed secret
  files.
- Run `pnpm implementation:validate`, focused governance/release/package tests,
  `pnpm docs:check`, `pnpm format:check`, and full `pnpm quality`; record exact
  results.
