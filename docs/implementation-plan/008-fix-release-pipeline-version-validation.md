---
id: IMP-008
title: "Fix automated release pipeline and version-sensitive validation"
repository: nex-ui
area: "release"
type: "fix"
status: AWAITING_DELIVERY
created: 2026-12-29
updated: 2026-12-29
completed: null
related_implementations: []
related_issues: []
related_pull_requests:
  - "https://github.com/NexGlobalOrg/nex-ui/pull/47"
related_decisions: []
depends_on: []
remediation_of: [IMP-001, IMP-002, IMP-003, IMP-004, IMP-005, IMP-006, IMP-007]
remediation_reason: "IMP-001 through IMP-007 remain active awaiting-delivery records; this release-pipeline fix repairs the automated release validation blocker independently without replacing those implementations."
breaking_change: false
affected_versions: []
---

# IMP-008 — Fix automated release pipeline and version-sensitive validation

## 1. Executive Summary

Remove hardcoded package-version assumptions from README validation and release
tests, make release metadata validation the canonical source of truth for
package/manifest agreement and minimum accepted baseline, strengthen automated
release commit validation, and correct stale installation/release documentation.
The change lets Release Please produce valid patch, minor, and major version
increments without manual README or test edits while preserving release
governance, protected-main delivery, and existing publication/consumer checks.

## 2. Background and Context

Release PR https://github.com/NexGlobalOrg/nex-ui/pull/42 proposes version
`0.13.1` by changing only `package.json` and
`.release-please-manifest.json`. Failed runs `52574905985` (pull_request) and
`52574902668` (workflow_dispatch) both fail in `pnpm quality` with two test
failures:

- `tests/readme.test.ts` requires the current `package.json` version and a
  hardcoded `0.1.0` install pin in `README.md`, which still says `0.13.0` and
  installs `0.1.0`.
- `scripts/release/release-workflow.test.mjs` asserts the manifest is exactly
  `{ ".": "0.13.0" }`, rejecting `{ ".": "0.13.1" }`.

The canonical version pair currently is `0.13.0` in `package.json` and
`.release-please-manifest.json`; `acceptedReleaseBaseline` is `0.13.0`.
Release Please configuration has `always-update: true`, `skip-changelog: true`,
`node` release type, `v` tags, and title pattern
`chore(release): release ${version}`. Automated release commits are accepted
only when they change exactly `package.json` and
`.release-please-manifest.json` with matching versions.

## 3. Problem Statement

Version-sensitive README and release tests encode specific package versions
that automated release PRs cannot update because automated release commits are
restricted to package and manifest files. A valid release increment therefore
breaks required CI, blocking publication and every subsequent release.

## 4. Motivation

Release automation must be able to advance patch, minor, and major versions
through the protected release PR without manual repair or weakening checks.
Canonical metadata must drive validation, README install guidance must remain
timeless and valid, and release governance must continue rejecting invalid,
inconsistent, downgraded, or overly broad automated release changes.

## 5. Objectives

- Replace hardcoded README version/pin assertions with lifecycle-compatible
  install-placeholder validation.
- Replace hardcoded manifest assertions in release tests with canonical
  package/manifest agreement, exact SemVer, and minimum-baseline checks.
- Extend release metadata and governance tests for patch, minor, and major
  versions, inconsistent metadata, invalid versions, and forbidden automated
  release changes.
- Ensure automated release commits assert exact SemVer validity in addition to
  matching package/manifest versions and restricted file paths.
- Correct README and stale release documentation referencing `0.1.0` and the
  outdated claim that the accepted baseline equals the current package version.
- Preserve Release Please configuration, publication authorization, tags,
  GitHub Releases, isolated consumer verification, and branch protection.
- Validate the corrective PR and prepare the existing release PR #42 for owner
  merge and subsequent publication verification.

## 6. Non-Objectives

- Do not manually publish, create tags/releases, or bypass the release workflow.
- Do not modify NexSignVault dependency configuration or vendor artifacts.
- Do not alter product components, public API, styles, showcase, or dependencies.
- Do not weaken branch protection, required checks, permissions, or release
  governance.
- Do not broaden automated release file permissions or workflow token scopes.
- Do not use FlowGraph or enable auto-merge.

## 7. Requirements

- README validation must pass for any consistent valid release version without
  requiring README edits in automated release commits.
- README installation guidance must instruct users to install an explicitly
  pinned published version using a clear placeholder (`X.Y.Z`), with corrected
  text and no stale `0.1.0` reference.
- Package metadata and Release Please manifest must be valid exact SemVer,
  equal, and at or above `acceptedReleaseBaseline`; this floor remains enforced.
- Release configuration assertions must preserve `always-update`, node release
  type, `v` tag, no component prefix, `skip-changelog`, title pattern, and no
  `bootstrap-sha`.
- Automated release commits must continue changing only `package.json` and
  `.release-please-manifest.json`, update both, match the subject version, and
  reject invalid SemVer subjects or mismatched metadata.
- Focused tests must cover valid patch, minor, and major releases, inconsistent
  metadata, invalid versions, and forbidden release-commit changes.
- Keep GitHub Packages publication authorization and release workflow permissions
  unchanged; authenticated `GITHUB_TOKEN` publishing and isolated exact-version
  consumer verification remain required.

## 8. Acceptance Criteria

1. `tests/readme.test.ts` validates timeless install guidance instead of the
   current package version or `0.1.0`, and rejects hardcoded install pins.
2. `scripts/release/release-workflow.test.mjs` derives/verifies canonical
   package and manifest versions dynamically rather than asserting `0.13.0`.
3. `validateReleaseMetadata` tests accept patch, minor, and major versions
   above the floor and reject invalid versions, package/manifest disagreement,
   and below-baseline metadata.
4. Automated release commit tests accept patch/minor/major release commits and
   reject invalid versions, missing required files, mismatched versions, and
   forbidden files.
5. README and release documentation no longer contain stale `0.1.0` guidance or
   claims that the accepted floor equals the current package version.
6. Focused release/governance/README tests, `pnpm check:release`,
   `pnpm implementation:validate`, `pnpm graphify:check`, `pnpm format:check`,
   and full `pnpm quality` pass; after local validation the record sections
   29/30 and changelog entry reflect actual evidence, status advances to
   `AWAITING_DELIVERY` with remediation metadata preserved, and
   `pnpm implementation:validate` is rerun.
7. Independent plan and implementation reviews approve the change.
8. Corrective PR is open with required CI verified; after owner merge, Release
   Please refreshes PR #42 and its required CI is verified before requesting
   release PR merge authorization. After release PR merge, publication/tag/
   release/registry/consumer evidence is verified or remaining limitations are
   reported honestly.

## 9. Existing Implementation Analysis

Inspected on branch `fix/release-pipeline-version-validation` from `main`
`5a9c1f1244b8388256518d5843a5c8b1d79614b2`:

- `README.md` lines 161-192 state package version `0.13.0`, Release Please
  baseline `0.1.0`, and install commands `@0.1.0`.
- `tests/readme.test.ts` requires `packageJson.version` in README content and
  asserts `\b0\.1\.0\b` presence.
- `scripts/release/release-workflow.test.mjs` line 266 asserts manifest equals
  `{ ".": "0.13.0" }`; other tests already cover invalid versions, baseline
  floor, plan/pub/finalize guards, workflow permissions, and dry-run behavior.
- `scripts/release/validate-release-metadata.mjs` exports
  `acceptedReleaseBaseline = "0.13.0"`, validates exact SemVer package/manifest
  equality and baseline floor, Release Please configuration, and changelog
  headings.
- `scripts/governance/validate-implementation-records.mjs` accepts automated
  release subjects matching `chore(release): release X.Y.Z`, checks package and
  manifest versions equal the subject, and restricts changed paths to
  `package.json` and `.release-please-manifest.json`; it does not independently
  reject non-SemVer numeric strings such as leading-zero versions.
- PR #42 changes only package.json and .release-please-manifest.json to
  `0.13.1`; both failed runs are caused by the two hardcoded assertions.
- Live ruleset `Protect main` (ID `30344704`) requires strict `quality`,
  `Analyze JavaScript and TypeScript`, and `CodeQL` checks with no bypass
  actors; org/repo workflow permissions report
  `can_approve_pull_request_reviews: true` and default permissions `read`.
- No Git tags, GitHub Releases, or published `@nexglobalorg/nex-ui` package
  metadata exist yet; GitHub Packages metadata lookup returns HTTP 404 for the
  package. Isolated consumer verification supports `--registry <version>` and
  verifies exact installed version, types, Vite build, styles, and runtime
  exports.
- `release-please-config.json` already has `always-update: true` and matching
  node/tag/title policy; `package.json` and manifest agree on `0.13.0`.

## 10. Impact Analysis

Affected: `README.md`, `tests/readme.test.ts`,
`scripts/release/validate-release-metadata.test.mjs`,
`scripts/release/release-workflow.test.mjs`,
`scripts/governance/validate-implementation-records.mjs` and its test,
`docs/distribution/release-process.md`, possibly `docs/distribution/local-development.md`,
implementation record 008, `CHANGELOG.md`, and Graphify outputs if relationships
change. Unaffected: runtime source, package exports, dependencies, lockfile,
release workflow, Release Please config, accepted baseline value, workflow
permissions, rulesets, and NexSignVault.

## 11. Architecture and Design

Use canonical release metadata as the single source of truth:

- `package.json` and `.release-please-manifest.json` must be valid exact SemVer,
  equal, and >= `acceptedReleaseBaseline` (`validateReleaseMetadata` remains
  authoritative; `resolveReleaseBaseline`/`resolvePlanBaseline` guard plan,
  publish, and finalize).
- README documents an explicit verified-version placeholder (`X.Y.Z`) instead of
  the repository's current version, because automated release PRs may only
  change package/manifest files. README validation enforces placeholder install
  commands and rejects hardcoded pin versions.
- Release tests read actual metadata and validate invariants rather than fixed
  version literals; version-specific positive/negative fixtures exercise patch,
  minor, major, invalid, mismatched, and baseline-floor cases.
- Automated release commit validation asserts exact SemVer subject and metadata
  equality while retaining the strict two-file allowlist.

## 12. Alternatives Considered

- Updating README inside the release PR: rejected because automated release
  commit governance restricts changed files to package and manifest and
  broadening that allowlist weakens governance.
- Removing README/release assertions: rejected; replace them with stronger
  lifecycle-compatible invariants and negative tests.
- Bumping hardcoded test versions each release: rejected as repeated manual
  maintenance that recreates the defect.

## 13. Technical Decisions

- Use `X.Y.Z` placeholder in README install commands and documentation text.
- Keep `acceptedReleaseBaseline = "0.13.0"` as the minimum accepted floor.
- Do not change Release Please config or workflow permissions; they already
  satisfy policy (`always-update`, dispatch, least privilege).
- Strengthen automated release validation with exact SemVer validation in the
  governance validator without changing file allowlist or commit shape.

## 14. Implementation Strategy

1. Create dedicated branch from updated main and register plan/changelog.
2. Run `pnpm implementation:validate` and obtain independent plan review.
3. Update README install guidance and README validator.
4. Update release metadata tests (patch/minor/major, mismatch, invalid, floor).
5. Update release workflow policy test to derive canonical metadata invariants.
6. Strengthen automated release commit SemVer validation and tests for forbidden
   changes.
7. Update release documentation and Graphify if needed.
8. Run focused tests, implementation validation, formatting, and full
   `pnpm quality`; record actual evidence and status.
9. Independently review implementation diff; correct findings.
10. Commit atomically with hooks/trailers, push, open corrective PR, verify
    required CI and review, leave for owner merge.

## 15. Atomic Commit Plan

- Commit 1: register IMP-008 plan and linked changelog entry only.
- Commit 2: README guidance/validation, release metadata/workflow tests,
  governance automated release validation/tests, docs updates, and record 008
  implementation/validation evidence.

## 16. Detailed Implementation

Update README Installation to describe canonical release metadata and immutable
published versions, replace version-specific install commands with `X.Y.Z`
placeholder, and remove stale `0.1.0`/`0.13.0` statements. Update README test to
require placeholder install commands and reject concrete version pins. Update
release metadata tests with valid version increment matrix. Update
release-workflow policy test to read package/manifest/config/changelog and
assert dynamic SemVer/equality/floor/config invariants. Update governance
automated release validation so `getAutomatedReleaseVersion` continues
matching numeric release subjects and `validateAutomatedReleaseCommit` reports
explicit invalid-SemVer findings for malformed numeric subjects (such as
`01.2.3`), with positive/negative tests. Update release-process docs to
distinguish minimum accepted baseline from current package version.

## 17. Affected Files and Modules

- `README.md` — installation/version guidance.
- `tests/readme.test.ts` — README install-placeholder policy tests.
- `scripts/release/validate-release-metadata.test.mjs` — version/ metadata
  matrix tests.
- `scripts/release/release-workflow.test.mjs` — canonical metadata and workflow
  policy tests.
- `scripts/governance/validate-implementation-records.mjs` — exact SemVer guard
  for automated release commits.
- `scripts/governance/validate-implementation-records.test.mjs` — release
  commit positive/negative tests.
- `docs/distribution/release-process.md` — accurate release baseline/install
  wording. `docs/distribution/local-development.md` already uses a timeless
  placeholder and needs no change unless verification finds stale wording.
- `docs/implementation-plan/008-fix-release-pipeline-version-validation.md`,
  `CHANGELOG.md` — plan and evidence.
- `graphify-out/*` only if Graphify reports changed structural relationships.

## 18. Public API and Contract Changes

No package public API changes. Release validation contracts now enforce timeless
README install placeholders and exact SemVer automated release commits.

## 19. Dependencies

No dependency changes; `semver` is already a repository dependency used by
release scripts.

## 20. Data and State Changes

No persisted data. Release metadata remains canonical in package.json and
manifest; automated release integration remains through Release Please.

## 21. Security Considerations

No credential or permission changes. GitHub Packages publication authorization
remains native GITHUB_TOKEN with minimal job permissions; no manual publish or
bypass is introduced.

## 22. Performance Considerations

Not applicable; test/validator/documentation changes only.

## 23. Accessibility Considerations

Not applicable; no UI changes.

## 24. Internationalization Considerations

Not applicable; English documentation/governance only.

## 25. Theme and UI/UX Considerations

Not applicable; no visual changes.

## 26. Error Handling

Release metadata validator reports actionable findings for invalid exact SemVer,
package/manifest mismatch, baseline floor violations, config drift, and invalid
changelog headings. Automated release commit validation keeps recognizing
numeric release subjects and reports explicit invalid SemVer, mismatched
metadata, missing required files, and forbidden changed paths.

## 27. Edge Cases

- Pre-release SemVer above the floor remains valid for metadata.
- Major versions (e.g. `1.0.0`) are above `0.13.0` and accepted when package and
  manifest agree.
- Leading-zero or malformed SemVer values such as `01.2.3`/`0.13` are rejected.
- Release PR updates only package and manifest; README remains valid across all
  future version increments.
- Release Please branch refresh and required check dispatch already configured;
  no workflow change needed unless validation reveals a defect.

## 28. Unit Testing Strategy

Extend existing Vitest suites: README policy test (placeholder accepted,
hardcoded pin rejected), release metadata tests (patch/minor/major accepted,
mismatch, invalid, below floor, config), release workflow policy test (dynamic
metadata invariants), and governance tests (automated release patch/minor/major
accepted; invalid/mismatch/missing/extra-file rejected).

## 29. Actual Unit Test Results

2026-12-29: Focused validation passed:
`pnpm exec vitest run tests/readme.test.ts scripts/release/validate-release-metadata.test.mjs scripts/release/release-workflow.test.mjs scripts/governance/validate-implementation-records.test.mjs` — 4 test files passed / 82 tests passed. `pnpm check:release`, `pnpm graphify:check`, and `pnpm implementation:validate` exited 0.

2026-12-29: Simulated the failing release PR version pair (`package.json` and `.release-please-manifest.json` both `0.13.1`) and ran `pnpm exec vitest run tests/readme.test.ts scripts/release/validate-release-metadata.test.mjs scripts/release/release-workflow.test.mjs` — 3 test files passed / 35 tests passed, followed by `pnpm check:release` exit 0; restored the worktree metadata to `0.13.0` afterward.

## 30. Quality Gate Results

2026-12-29: Full `pnpm quality` exited 0 in the isolated issue worktree: lint (implementation/release/traceability governance, quality integrity, workflow policy, script organization, source comments, Stylelint, theme tokens, dependency-cruiser 188 modules/478 dependencies, repository/design/component documentation, ESLint zero warnings), typecheck, coverage tests (77 test files / 498 tests passed; coverage 94.84% statements, 88.33% branches, 97.89% functions, 94.89% lines), docs checks (README 1 file / 12 tests), Prettier, showcase build and artifact verification, library build, package verification (`@nexglobalorg/nex-ui@0.13.0`, 58 production files, 80,809 compressed bytes), and isolated packed consumer verification all passed. `pnpm format:check`, `pnpm check:release`, `pnpm graphify:check`, and `pnpm implementation:validate` passed.

## 31. Migration and Compatibility

No consumer migration. Existing release metadata and config remain compatible;
future release PRs no longer require manual README or test version updates.

## 32. Rollback Strategy

Revert the corrective PR/commits; no history rewrite, tag, release, or package
publication changes are performed by this implementation.

## 33. Risks and Mitigations

- Risk of still coupling tests to current version: derive assertions from
  canonical metadata and add future-version fixtures.
- Risk of weakening assertions: replace hardcoded checks with placeholder,
  SemVer, equality, floor, and forbidden-change checks plus negative tests.
- Risk of stale docs: update README/release documentation and scan for `0.1.0`.
- Risk of publication failure: verify workflow permissions, ruleset required
  checks, release PR refresh, and exact registry consumer verification after
  owner merge; report blockers honestly.

## 34. Known Limitations

The corrective PR and release PR #42 require owner-controlled merge; this
implementation cannot publish manually or bypass required CI. Actual tag,
GitHub Release, GitHub Packages version, and registry consumer verification are
pending owner merge of the release PR and subsequent workflow completion.
NexSignVault dependency configuration remains intentionally unchanged.
Independent implementation review approved with no blocking findings; advisory
notes retain the pre-existing narrow X.Y.Z automated-release subject pattern
(pre-release release automation is not enabled) and note that README
validation now protects install-command pins rather than arbitrary prose
mentions.

## 35. Implementation Deviations

None yet; record verified deviations.

## 36. Implementation Progress

2026-12-29: Investigated PR #42 and failed runs 52574905985/52574902668,
release metadata, README/release tests, governance automated release policy,
workflow permissions, ruleset, tags/releases, and registry state. Created
branch/worktree `fix/release-pipeline-version-validation` from main and
registered plan/changelog.

2026-12-29: Independent plan review requested remediation metadata for active
earlier records and explicit governance/validation details; revised plan added
`remediation_of` for IMP-001 through IMP-007, status/evidence transition steps,
`pnpm graphify:check`, local-development clarification, and numeric-release
subject SemVer diagnostics; independent re-review approved.

2026-12-29: Implemented README install placeholders and validation, dynamic
release metadata/workflow assertions, expanded patch/minor/major and negative
release tests, exact SemVer automated release commit validation, and corrected
release documentation. Focused tests, simulated 0.13.1 release metadata checks,
`pnpm check:release`, `pnpm graphify:check`, `pnpm implementation:validate`,
and full `pnpm quality` passed. Status advanced to `AWAITING_DELIVERY` with
remediation metadata preserved. Independent implementation review approved with
no blocking findings after reproducing focused checks, implementation
validation, formatting, Graphify, and full quality; PR delivery remains
pending.

## 37. Related Resources

- Failed runs: https://github.com/NexGlobalOrg/nex-ui/actions/runs/52574905985,
  https://github.com/NexGlobalOrg/nex-ui/actions/runs/52574902668
- Release PR: https://github.com/NexGlobalOrg/nex-ui/pull/42
- [Release process](../distribution/release-process.md)
- [Package release skill](../../.agents/skills/package-release-validation/SKILL.md)

## 38. Final Outcome

AWAITING_DELIVERY: implemented and locally validated the release-pipeline
correction in branch `fix/release-pipeline-version-validation`. README
installation guidance now uses the lifecycle-compatible `X.Y.Z` placeholder and
rejects hardcoded version pins; release tests derive package/manifest agreement,
exact SemVer, configured baseline/floor, and workflow policy from canonical
metadata; automated release commit governance rejects invalid SemVer in addition
to mismatched versions, missing files, and forbidden changes; stale `0.1.0` and
current-version documentation was corrected. Focused tests (4 files / 82 tests),
simulated `0.13.1` release-metadata compatibility (3 files / 35 tests plus
`pnpm check:release`), `pnpm graphify:check`, `pnpm implementation:validate`,
and full `pnpm quality` (77 files / 498 tests, all builds/package/consumer
gates) passed. Independent implementation review, corrective PR CI/review, and
owner-controlled merge remain pending; Release PR #42 refresh, merge, tag,
GitHub Release, GitHub Packages publication, and exact-version consumer
verification remain pending observed remote delivery.

## 39. Validation Plan

1. Record failing run evidence and canonical metadata/PR #42 state.
2. Register plan/changelog; run `pnpm implementation:validate`; obtain
   independent plan review before edits.
3. Implement focused changes; run:
   - `pnpm exec vitest run tests/readme.test.ts scripts/release/validate-release-metadata.test.mjs scripts/release/release-workflow.test.mjs scripts/governance/validate-implementation-records.test.mjs`
   - `pnpm check:release`
   - `pnpm implementation:validate`
   - `pnpm graphify:check` (refresh with `pnpm graphify` only if drift is
     reported)
   - `pnpm format:check`
4. Run full `pnpm quality`; record actual output/counts. Update sections 29/30,
   restore/refresh the changelog summary with actual evidence, advance status
   to `AWAITING_DELIVERY` keeping `remediation_of`/`remediation_reason`, and
   rerun `pnpm implementation:validate`.
5. Simulate a future release PR version pair through tests (patch/minor/major)
   and verify tests no longer depend on README version changes.
6. Obtain independent implementation review; correct findings and rerun gates.
7. Commit atomically via real Husky hooks with `Implementation: IMP-008`, push
   branch, open corrective PR, verify required CI and independent PR review.
8. After owner-authorized merge, verify Release workflow refreshes PR #42 and
   required checks on updated PR head before requesting release PR merge
   authorization. After release PR merge, verify tag, GitHub Release, published
   GitHub Packages version, package integrity, exact-version clean consumer
   install, exports, and declarations; record actual results/limitations.

## 40. Mandatory Implementation Workflow

- [x] 1. Read applicable AGENTS.md files and skills.
- [x] 2. Validate the problem, requirements, scope, impact, dependencies and acceptance criteria.
- [x] 3. Create a dedicated branch from the appropriate updated base; never work on main.
- [x] 4. Create and validate this numbered plan and its CHANGELOG entry before edits.
- [x] 5. Obtain independent plan review before implementation.
- [x] 6. Begin implementation only after successful plan review.
- [x] 7. Implement with appropriate specialists, preventing concurrent writes and preserving unrelated changes.
- [x] 8. Run independent implementation reviews and applicable skills.
- [x] 9. Run full canonical lint, formatting, typecheck, tests, coverage, architecture, security checks, builds and quality gates.
- [x] 10. Correct all findings and rerun affected validations.
- [x] 11. Record actual validation evidence in this plan and CHANGELOG.md.
- [ ] 12. Create atomic Conventional Commits with descriptive scopes, meaningful bodies and Implementation trailers.
- [ ] 13. Execute real Husky hooks; never use --no-verify or validation bypasses.
- [ ] 14. Push the dedicated branch and create a pull request with accurate scope, motivation, changes and validation evidence.
- [ ] 15. Obtain independent PR review of actual diff, traceability, architecture, security, documentation, stale data, reviewed HEAD/base and required CI checks.
- [ ] 16. Correct PR findings and rerun required validations.
- [ ] 17. Leave the pull request open for manual owner merge; never auto-merge.
- [ ] 18. After owner merge, verify actual main CI, synchronize safely and finalize delivery evidence.
