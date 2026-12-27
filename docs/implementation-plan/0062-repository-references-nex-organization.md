---
id: IMP-0062
title: "Repository references migration to the nex organization"
repository: nex-ui
area: "repository-identity"
type: "governance"
status: BLOCKED
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations: ["IMP-0061"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0062 — Repository references migration to the nex organization

## 1. Executive Summary

Update Nex UI's local remote, repository URLs, package metadata repository URLs,
README/workflow badges, documentation cross-repository references, release
automation defaults, governance validators, and tests after the personal
repository is transferred to the `nex` GitHub organization. The work is blocked
because the `nex` organization does not exist (the name belongs to an existing
user), the repository transfer has not occurred, and the personal account still
owns the repository. No references, remotes, metadata, or automation were
changed.

## 2. Background and Context

The authenticated account remains `GabrielAlmeidaFlores`; `GET /orgs/nex`
returns 404 while `https://github.com/nex` is an existing user account. The
transfer task IMP-0061 is blocked and no repositories have moved. Nex UI's
local `origin` is `git@github.com:GabrielAlmeidaFlores/nex-ui.git`, and active
repository URL references point to `https://github.com/GabrielAlmeidaFlores/nex-ui`.

## 3. Problem Statement

References cannot be switched to `https://github.com/nex/nex-ui` until that
organization owns the repository; changing them now would create broken links,
wrong package public metadata, and mismatched release automation. Historical
implementation records and personal authorship attribution must also remain
untouched.

## 4. Motivation

After the real organization transfer, every active repository reference must
point to the verified organization while preserving personal authorship and
historical evidence. A blocked, auditable plan avoids blind replacement or
premature URL changes.

## 5. Objectives

- Inventory active repository owner references and classify what should change.
- Update local Git remote, README badges, package repository/homepage/bugs
  URLs, release automation defaults, validators, tests, and cross-repo docs
  once the organization transfer is verified.
- Preserve package name scope decisions, personal author metadata, copyright
  attribution, and historical implementation records.
- Validate Nex UI independently through implementation governance, docs,
  package, and quality checks.

## 6. Non-Objectives

- Do not create or choose an organization name.
- Do not transfer repositories or change remote ownership in this task.
- Do not rewrite historical implementation records, personal authorship, or
  copyright attribution.
- Do not change the npm package name or registry scope without an explicit
  package identity decision.
- Do not do blind global replacements or update unrelated external owner URLs.

## 7. Requirements

- Verify the target organization owns `nex-ui` before updating references.
- Update active repository URLs, local remote, badges, package metadata
  repository/homepage/bugs, release automation, tests, validators, and
  cross-repository links only where appropriate.
- Preserve personal author URL/name and historical records.
- Distinguish repository URLs from npm package scope and registry auth scope.
- Validate independently and follow Nex UI implementation governance.

## 8. Acceptance Criteria

1. Organization ownership and new repository URL are verified.
2. Active repository references are updated without blind replacement.
3. Personal authorship/copyright and historical records remain unchanged.
4. Package scope decision is explicit and documented.
5. Independent governance/docs/package/quality validation passes and changes
   are recorded.

## 9. Existing Implementation Analysis

Active Nex UI references requiring review after transfer:

- Local remote: `git@github.com:GabrielAlmeidaFlores/nex-ui.git`.
- `README.md`: workflow badge links and badge image URLs under
  `https://github.com/GabrielAlmeidaFlores/nex-ui/`; package scope examples
  remain `@gabrielalmeidaflores/nex-ui`.
- `package.json`: repository/homepage/bugs URLs use `GabrielAlmeidaFlores/nex-ui`;
  author URL `https://github.com/GabrielAlmeidaFlores` must remain personal.
- `scripts/governance/validate-repository-governance.mjs`, `scripts/package/validate-package-distribution.mjs`,
  `scripts/release/orchestrate-release.mjs`: repository/homepage/bugs defaults and
  tests reference the personal owner path; author URL is personal.
- `docs/distribution/RELEASE_PROCESS.md` and `LOCAL_DEVELOPMENT.md`:
  repository/consumer links (`GabrielAlmeidaFlores/nex-ui`,
  `GabrielAlmeidaFlores/nexsignvault`) need organization URLs; package scope
  and auth instructions require separate decision.
- `tests/readme.test.ts` and related script tests enforce the old repository URL
  prefix and must be updated with the active source constants.
- Historical implementation records contain old URLs and must be preserved
  unchanged.
- No project `.gitmodules` or Git submodules exist in Nex UI.

## 10. Impact Analysis

Future edits affect local Git config, README, package.json repository metadata,
docs distribution links, release automation defaults, governance/package
validators/tests, and README test fixtures. No public component API or runtime
behavior changes.

## 11. Architecture and Design

Use a verified old-to-new mapping only after ownership confirmation:
`GabrielAlmeidaFlores/nex-ui` -> `nex/nex-ui` for repository URLs and remotes;
keep personal author identity; evaluate package scope `@gabrielalmeidaflores`
separately from repository owner. Update constants in validators/release
automation and tests together, then run the full standards independently.

## 12. Alternatives Considered

- Blind global replace: rejected; would alter author/history/package scope.
- Update URLs before transfer: rejected; links would 404 and metadata would be
  wrong.
- Recreate repository under new owner: rejected; native transfer only.

## 13. Technical Decisions

- Keep task blocked until organization exists and repository transfer is
  verified.
- Preserve historical records and personal author attribution.
- Treat package name/scope as a separate explicit decision from repository URL
  owner changes.

## 14. Implementation Strategy

1. Create/validate this blocked record and changelog entry.
2. Wait for organization and native transfer verification.
3. Update active references and local remote; preserve historical/author fields.
4. Run independent governance, docs, package, and quality validation.

## 15. Atomic Commit Plan

No commit/staging is allowed in this runtime. Changes remain unstaged for review
when unblocked; split into metadata/remotes, docs/badges, and validator/test
updates.

## 16. Detailed Implementation

No active references were changed because the target organization and transfer
are unavailable. This record and changelog entry are the only Nex UI changes.

## 17. Affected Files and Modules

Future affected: local Git remote; README.md; package.json;
scripts/governance/validate-repository-governance.mjs and tests; scripts/package/validate-package-distribution.mjs and tests;
scripts/release/orchestrate-release.mjs and release tests; docs/distribution/*
references; possibly package release skill/examples where repository URLs are
active. Historical implementation records are excluded from rewriting.

## 18. Public API and Contract Changes

None now. Future repository metadata/links change; package name/scope decision
is deferred and must not be silently changed.

## 19. Dependencies

No dependency changes; GitHub organization ownership and native transfer are
required prerequisites.

## 20. Data and State Changes

No state changed. No remote, metadata, or source URL changed.

## 21. Security Considerations

Do not expose private repositories, alter credentials, or commit tokens while
updating URLs. Preserve branch protections and release security checks.

## 22. Performance Considerations

Not applicable.

## 23. Accessibility Considerations

Not applicable.

## 24. Internationalization Considerations

Not applicable.

## 25. Theme and UI/UX Considerations

Not applicable; no visual changes.

## 26. Error Handling

Fail closed until organization and ownership are verified; broken URLs or
mismatched repository constants are release-blocking defects.

## 27. Edge Cases

- `@gabrielalmeidaflores` npm scope may differ from repository owner; require
  explicit decision before changing package name/auth scope.
- Author URL/name must stay personal.
- Historical records retain old URLs by policy.
- No Git submodules were found; external `.gitmodules` under cached tools are
  unrelated third-party content.
- `/orgs/nex` is 404 and `/users/nex` is an existing user, so target is
  unavailable.

## 28. Unit Testing Strategy

After unblocking, update governance/package/README tests to assert `nex` owner
URLs while preserving author metadata/history. For this blocked state, only
implementation-governance validation applies.

## 29. Actual Unit Test Results

No code/reference tests were changed or run; target owner is unavailable.
Implementation governance validation is recorded in section 30.

## 30. Quality Gate Results

- `GET /orgs/nex` 404; `GET /users/nex` existing user ID 17336.
- Authenticated account remains `GabrielAlmeidaFlores`.
- Local remote remains personal; no transfer or URL update executed.
- `pnpm implementation:validate` and targeted Prettier check validated this
  blocked record/changelog.

## 31. Migration and Compatibility

No migration performed. After native transfer, repository URLs update while
historical and personal attribution remain compatible; package scope requires
separate compatibility decision.

## 32. Rollback Strategy

No rollback needed because no references changed. If future changes cause
regressions, restore prior constants/URLs via normal review.

## 33. Risks and Mitigations

- Premature URL updates: blocked on ownership verification.
- Blind replacement damaging history/authorship: explicit mapping and curated
  file inventory.
- Package scope/auth mismatch: require separate decision and validation.
- Broken badges/metadata: update validators/tests together and run checks.

## 34. Known Limitations

Organization `nex` unavailable; native transfer incomplete; package name/scope
decision unresolved; historical files intentionally remain on old URLs.

## 35. Implementation Deviations

None; task stopped at target-organization blocker.

## 36. Implementation Progress

- 2026-12-26: Audited active owner references, package metadata, README badges,
  validators, release automation, docs, local remote, and submodules; verified
  `nex` org unavailable. Created blocked plan and changelog entry.

## 37. Related Resources

- [IMP-0061 personal repository transfer](./0061-github-personal-repository-transfer.md)
- [Release process](../distribution/RELEASE_PROCESS.md)
- [Local development](../distribution/LOCAL_DEVELOPMENT.md)
- [CHANGELOG](../../CHANGELOG.md)

## 38. Final Outcome

Blocked. No repository references changed. Active owner references remain on
the verified personal account until the `nex` organization exists and owns the
repository; historical records and personal attribution are preserved.

## 39. Validation Plan

After target organization/transfer confirmation, verify old/new ownership,
update curated active references and remote, preserve author/history/package
scope, run `pnpm implementation:validate`, focused README/package/release
tests, `pnpm docs:check`, `pnpm format:check`, and `pnpm quality`, and record
exact results. Before transfer: `pnpm implementation:validate` and targeted
Prettier validation only.
