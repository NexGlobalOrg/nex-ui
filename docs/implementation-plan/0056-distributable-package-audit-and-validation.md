---
id: IMP-0056
title: "Distributable package audit and production artifact validation"
repository: nex-ui
area: "package-distribution"
type: "tooling"
status: COMPLETED
created: 2026-12-26
updated: 2026-12-26
completed: 2026-12-26
related_implementations: ["IMP-0052", "IMP-0053", "IMP-0055"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0056 — Distributable package audit and production artifact validation

## 1. Executive Summary

Audit the packed Nex UI tarball and harden the existing package and consumer
verification scripts so only intended production artifacts ship: compiled ESM,
declaration files, public CSS, theme-token entry points, `README.md`, `LICENSE`,
and required package metadata. Extend `scripts/package/validate-package-distribution.mjs` and
`scripts/package/verify-isolated-package-consumer.mjs` rather than adding duplicate validators, and keep
the checks in the existing quality and release publish order.

## 2. Background and Context

`pnpm pack` currently produces `dist/index.js`, `dist/styles.css`,
`dist/theme-tokens.js`, the shared theme-token chunk,
`dist/types/**/*.d.ts`, `package.json`, and `README.md`. The generated `dist`
contains no tests, source maps, or development source. The manifest currently
sets `files: ["dist"]`, `license: "UNLICENSED"`, and exports the root API,
`./theme-tokens`, and `./styles.css`.

`scripts/package/validate-package-distribution.mjs` checks three required files, validates exports and
peers, and allows any `package/dist/**` entry plus optional `CHANGELOG.md`,
`README.md`, and `package.json`. It does not require `LICENSE`, validate
packed metadata, require the theme-token entry, or reject source maps, tests,
credentials, implementation plans, development configurations, or other
unnecessary files outside the broad `dist` prefix.

`scripts/package/verify-isolated-package-consumer.mjs` packs the artifact, installs it in a temporary
Vite/TypeScript React consumer, and runs `tsc --noEmit` and `vite build`. The
consumer imports the root entry and `styles.css`, but does not import
`./theme-tokens`, apply custom theme configuration, or assert the built CSS.

`pnpm quality` already runs `pnpm build`, `pnpm package:verify`, and
`pnpm verify:consumer`. The release workflow publish job runs the same checks
before `pnpm release:publish`.

## 3. Problem Statement

The distributable contract is weaker than the required production artifact
allowlist. A future build could silently emit a source map, test declaration,
source file, credential-shaped file, or development configuration under
`dist/`, and `package:verify` would accept it. The tarball is missing a
`LICENSE` file, and the isolated consumer does not prove that the public
theme-tokens export and theme configuration API work from the installed
artifact.

## 4. Motivation

Consumers should receive a minimal, verifiable package whose contents match the
public contract. Strict tarball verification and an isolated consumer that
exercises public imports, styles, themes, and declarations prevent accidental
distribution of internal files and make publishing fail closed when the
artifact is incomplete or contaminated.

## 5. Objectives

- Ensure the packed package contains compiled JS, TypeScript declarations,
  public CSS and theme tokens, `README.md`, `LICENSE`, and required metadata.
- Reject tests, source artifacts, source maps, credentials, implementation
  plans, development configurations, and other unnecessary files.
- Add an explicit `LICENSE` file consistent with the existing `UNLICENSED`
  package status without assigning an open-source license.
- Extend `verify-package.mjs` with exact tarball allowlisting, required
  artifact checks, metadata validation, and public export target checks.
- Extend `verify-consumer.mjs` to validate `./theme-tokens`, custom theme
  configuration, stylesheet bundling, and TypeScript compatibility from the
  packed artifact.
- Add focused unit coverage for the extended verifier helpers and keep the
  validations in quality and release publication gates.

## 6. Non-Objectives

- Do not publish a package, create a tag/release, or modify remote settings.
- Do not assign an open-source license or change the package from `UNLICENSED`.
- Do not change public component APIs, exports, runtime dependencies, build
  output paths, or package version.
- Do not create a second package verification or consumer validation script.
- Do not weaken quality, governance, documentation, or release gates.

## 7. Requirements

- The tarball allowlist must permit only `package/package.json`,
  `package/README.md`, `package/LICENSE`, compiled JS directly under
  `package/dist/`, public CSS directly under `package/dist/`, and declaration
  files under `package/dist/types/`.
- Required packed artifacts must include `dist/index.js`, `dist/styles.css`,
  `dist/theme-tokens.js`, `dist/types/index.d.ts`, and
  `dist/types/themes/theme-tokens.d.ts`, plus `package.json`, `README.md`, and
  `LICENSE`.
- The verifier must reject source maps, tests, source files, credentials,
  implementation plans, development configurations, and unrecognized files.
- Required package metadata must be present and valid in the packed manifest,
  including identity, description, license, repository, homepage, bugs, author,
  keywords, module type, GitHub Packages publishing config, exports,
  peer dependencies, dependencies, files, and side effects.
- The consumer must install only the packed tarball, compile TypeScript public
  imports including `./theme-tokens`, bundle public styles, and verify the
  built package output exposes theme styles and token exports.
- Keep `pnpm package:verify` and `pnpm verify:consumer` as the existing
  validation entry points in `pnpm quality` and release publication order.

## 8. Acceptance Criteria

1. `package.json` explicitly allows only the production artifact set and the
   repository contains a non-empty `LICENSE` consistent with `UNLICENSED`.
2. `pnpm package:verify` verifies the actual tarball listing, required files,
   metadata, exports, and rejects every forbidden artifact category.
3. `pnpm verify:consumer` succeeds from the packed artifact while exercising
   root imports, `./theme-tokens`, custom theme configuration, styles, and
   TypeScript compilation.
4. Focused verifier tests cover accepted packed files, rejected forbidden
   files, required artifacts, metadata, and export targets.
5. Quality and release workflows continue to run the same validation scripts
   before any publish, and no package is published during this implementation.
6. Governance, documentation, formatting, tests, build, package, and consumer
   checks pass; results are recorded in this record and changelog.

## 9. Existing Implementation Analysis

- `package.json` declares `files: ["dist"]`, `license: "UNLICENSED"`,
  `exports` for `.`, `./theme-tokens`, and `./styles.css`, React peers, and
  runtime dependencies on `@floating-ui/react` and `lucide-react`.
- `scripts/package/validate-package-distribution.mjs` currently requires only `dist/index.js`,
  `dist/styles.css`, and `dist/types/index.d.ts`; `allowedPackedFiles` is
  `package/CHANGELOG.md`, `package/README.md`, and `package/package.json`, and
  every `package/dist/` path is accepted.
- `scripts/package/verify-isolated-package-consumer.mjs` creates a temp consumer with root imports,
  `styles.css`, `ThemeProvider`, and `ThemeSwitcher`, runs `tsc --noEmit`, then
  `vite build`, but does not import `./theme-tokens` or inspect built CSS.
- `dist/theme-tokens.js` re-exports from the shared hashed chunk
  `dist/theme-tokens-*.js`; `exports["./theme-tokens"]` points to that entry.
- `tests/readme.test.ts` requires README references to the package name,
  version, styles export, `UNLICENSED`, and the no-license statement. Those
  statements remain valid with an `UNLICENSED` LICENSE notice.
- `scripts/governance/validate-repository-governance.mjs` already enforces package identity, registry,
  public access, and `UNLICENSED`; package verification should validate the
  packed manifest rather than replacing that governance check.

## 10. Impact Analysis

- Package contents: adds `LICENSE`; no intended change to compiled JS, CSS,
  declarations, or public API.
- Manifest: explicit artifact allowlist and license file inclusion.
- Verification tooling: stricter package and consumer scripts plus focused
  tests; existing script names remain authoritative.
- Documentation and skills: update package build, repository hygiene, release
  process, and package-release-validation skill guidance.
- Quality and release pipelines: existing commands remain in place and inherit
  the stricter checks; no separate validator is introduced.

## 11. Architecture and Design

`verify-package.mjs` will build a required-artifact list and a deterministic
classifier for tar entries. It will inspect the real `pnpm pack` tarball,
extract the packed `package.json` with `tar`, validate metadata and export
targets against the packed file set, and inspect required README/LICENSE
content. The classifier will allow only exact metadata files and extension-
bounded production paths, with explicit diagnostics for forbidden files.

`verify-consumer.mjs` will continue to create one isolated temporary consumer.
Its TypeScript source will import root components and theme APIs, import
`themeColorTokens` from the public `./theme-tokens` entry, apply a typed custom
theme, and import `styles.css`. After `tsc --noEmit` and `vite build`, it will
inspect the generated CSS bundle for public theme tokens and execute a small
installed-package runtime check for the theme-token export. No additional
validator script is added.

## 12. Alternatives Considered

- Rely on `package.json.files` alone: rejected because npm includes some
  implicit files and does not validate tarball content categories or metadata.
- Add a separate package validation script: rejected by requirement and because
  `package:verify` already owns tarball verification.
- Add an open-source license file: rejected because repository policy requires
  owner license selection; an `UNLICENSED` notice meets the artifact
  requirement without granting rights.
- Replace existing consumer checks with a new fixture: rejected; extending the
  existing isolated consumer preserves established pipeline integration.

## 13. Technical Decisions

- Keep `license: "UNLICENSED"` and create `LICENSE` with an explicit proprietary
  no-license notice. If the owner later chooses an open-source license, both
  files and governance checks must change together.
- Allow production JS/CSS only directly under `package/dist/` and declarations
  only under `package/dist/types/`; reject all other extensions and paths.
- Require `theme-tokens` in exports and packed files; allow hashed JS chunks
  only under `dist/`.
- Validate packed `package.json` metadata, not only the workspace source
  manifest, to prove what consumers receive.
- Keep `package:verify` and `verify:consumer` as the only validation entry
  points and verify workflow ordering with existing release workflow tests.

## 14. Implementation Strategy

1. Create and validate this implementation record and linked changelog entry.
2. Add `LICENSE` and explicit production file allowlisting in `package.json`.
3. Extend `scripts/package/validate-package-distribution.mjs` with required artifacts, tar-path
   classification, packed metadata, LICENSE/README checks, and export targets.
4. Extend `scripts/package/verify-isolated-package-consumer.mjs` with theme-token import, custom theme
   usage, styles bundle assertion, and installed package runtime check.
5. Add focused unit tests for verifier helpers and update package/workflow
   tests if needed.
6. Update distribution, repository hygiene, release, and skill documentation.
7. Run focused tests, package and consumer verification, formatting, governance,
   and full `pnpm quality`; record actual results and mark the record complete.
   Do not publish or create tags/releases.

## 15. Atomic Commit Plan

- Package production artifact contract: `LICENSE`, manifest allowlist, and
  package verifier/tests.
- Consumer verification extension and tests.
- Documentation, skills, implementation record, and changelog completion.

Git staging and commits are prohibited in this runtime, so changes remain
unstaged for human review.

## 16. Detailed Implementation

Implemented the production artifact contract and verification extension.

- Added `LICENSE` with an explicit `UNLICENSED` proprietary no-license notice
  consistent with the existing manifest license and owner approval boundary.
- Changed `package.json` `files` to the explicit allowlist `dist`, `README.md`,
  and `LICENSE`; left public exports, metadata, dependencies, and version
  unchanged.
- Extended `scripts/package/validate-package-distribution.mjs` with required packed root, CSS,
  theme-token, declaration, README, license, and manifest checks; exact
  production file classification; forbidden artifact categories; packed
  metadata validation; export target resolution against the tarball; and
  packed documentation/content checks. Exported pure helpers for unit testing.
- Added `scripts/verify-package.test.mjs` with seven focused tests covering
  accepted production files, missing/unexpected/forbidden entries, metadata,
  exports, and packed documentation.
- Extended `scripts/package/verify-isolated-package-consumer.mjs` to import the public `./theme-tokens`
  entry, apply a typed custom theme through `ThemeProvider`, verify generated
  theme variables, import public styles, assert Vite-emitted CSS contains
  public theme tokens, and execute a runtime check of installed public exports.
- Updated package build, repository hygiene, release process, package release
  validation skill, README, and implementation governance records. Formatted
  the pre-existing `pnpm-lock.yaml` state so the existing quality formatting
  gate could run.

## 17. Affected Files and Modules

- `LICENSE` - new explicit `UNLICENSED` proprietary notice.
- `package.json` - explicit file allowlist and existing metadata preserved.
- `scripts/package/validate-package-distribution.mjs` - stricter tarball, metadata, and export checks.
- `scripts/package/verify-isolated-package-consumer.mjs` - theme-tokens, custom theme, and CSS checks.
- `scripts/verify-package.test.mjs` and optional consumer helper tests - focused
  unit coverage.
- `docs/distribution/PACKAGE_BUILD.md`,
  `docs/engineering/REPOSITORY_HYGIENE.md`,
  `docs/distribution/RELEASE_PROCESS.md`, and
  `.github/skills/package-release-validation/SKILL.md` - artifact contract docs.
- `docs/implementation-plan/0056-distributable-package-audit-and-validation.md`
  and `CHANGELOG.md` - governance records.

## 18. Public API and Contract Changes

No component API or public export map shape changes. The distribution contract
becomes stricter: required production files are verified in the tarball and the
existing public `./theme-tokens` and `./styles.css` exports are exercised from
an isolated consumer.

## 19. Dependencies

No new runtime or development dependency is required. Existing `pnpm`, `tar`,
Vite, TypeScript, and React consumer dependencies are reused.

## 20. Data and State Changes

No persistence or application state changes. The package tarball gains
`LICENSE`; `package.json` files allowlist becomes explicit.

## 21. Security Considerations

Package verification must reject credential-shaped files, environment files,
private keys, tests, source maps, internal plans, and development configs even
if a future build or packing change emits them. No tokens or credentials are
introduced. Existing GitHub Packages permissions and publish workflow remain
unchanged.

## 22. Performance Considerations

Tarball verification remains a single pack plus tar inspection. Consumer
verification remains one temporary install, type check, and Vite build, with a
small additional CSS inspection and Node import check.

## 23. Accessibility Considerations

No component behavior changes. Existing accessibility tests and component
contracts remain untouched.

## 24. Internationalization Considerations

No translatable UI strings change. Existing consumer labels remain localized
fixture text.

## 25. Theme and UI/UX Considerations

Consumer verification will exercise public theme tokens, custom theme variable
generation, `ThemeProvider`, and `ThemeSwitcher` from the packed artifact. No
theme visuals or tokens change.

## 26. Error Handling

Verification fails nonzero with actionable messages naming missing required
files, unexpected or forbidden files, invalid metadata, missing export targets,
failed TypeScript compilation, failed Vite build, missing CSS tokens, or failed
installed runtime import. Temporary pack and consumer directories are removed
in `finally` blocks.

## 27. Edge Cases

- Hashed Vite chunks under `dist/` are allowed only as direct `.js` entries.
- Declaration files are allowed only under `dist/types/`.
- `CHANGELOG.md`, tests, source files, source maps, docs, plans, credentials,
  environment files, lockfiles, and development configs are rejected.
- Existing implicit npm package metadata files are explicitly required rather
  than silently accepted.
- Consumer install failure, missing CSS bundle, or missing theme-token export
  stops verification before any publish.

## 28. Unit Testing Strategy

Export pure verifier helpers from `scripts/package/validate-package-distribution.mjs` while guarding
CLI execution, and add `scripts/verify-package.test.mjs` covering accepted
production files, rejected forbidden categories, required artifact checks,
packed metadata validation, export map validation, and LICENSE/README content.
Extend consumer fixture tests if helper extraction is needed. Keep all tests
unit-only; no browser automation.

## 29. Actual Unit Test Results

- `pnpm exec vitest run scripts/verify-package.test.mjs` passed: 7 tests passed.
- Focused package, release workflow, and README validation run passed: 3 test
  files, 28 tests passed.
- Full `pnpm test:coverage` in `pnpm quality` passed: 67 test files, 381 tests
  passed. Coverage remained above thresholds: statements 92.61%, branches
  85.66%, functions 91.11%, lines 92.79%.
- ESLint passed for the changed verifier scripts; `pnpm typecheck` and the full
  `pnpm lint` chain passed.

## 30. Quality Gate Results

- `pnpm implementation:validate` passed.
- `pnpm docs:check` passed, including governance, design, component
  documentation, and README validation.
- `pnpm exec prettier --check .` passed.
- `pnpm build` passed and emitted the production dist artifacts.
- `pnpm package:verify` passed: `Verified @gabrielalmeidaflores/nex-ui@0.13.0:
58 production files, 102773 compressed bytes.`
- `pnpm verify:consumer` passed from the packed artifact, including TypeScript,
  Vite stylesheet/theme token assertions, and installed runtime export check.
- Full `pnpm quality` exited 0 with all gates passing. No package was
  published, no tag or release was created, and no remote state changed.

## 31. Migration and Compatibility

Existing consumers continue importing the same root, `./theme-tokens`, and
`./styles.css` exports. No package API or build output path changes. The only
distribution additions are `LICENSE` and stricter artifact verification.

## 32. Rollback Strategy

Remove the new `LICENSE`, restore the previous `files` allowlist and verifier
script logic, remove added verifier tests and documentation updates, and revert
this record and changelog entry. No published artifact or persisted data
requires rollback.

## 33. Risks and Mitigations

- Risk of rejecting a legitimate build chunk: allow direct `dist/*.js` while
  rejecting maps, tests, source, and nested development paths.
- Risk of accepting unverified metadata: inspect the packed `package.json`
  rather than only the workspace manifest.
- Risk of consumer fixture passing without theme entry: add explicit
  `./theme-tokens` import, TypeScript compilation, runtime export check, and CSS
  token assertion.
- Risk of license policy conflict: preserve `UNLICENSED` and use a no-license
  notice, recording that an open-source license requires owner approval.
- Risk of pipeline drift: keep existing `package:verify` and `verify:consumer`
  commands in quality and release publish jobs and verify workflow tests.

## 34. Known Limitations

The consumer verifies installation, TypeScript, bundling, CSS emission, and
runtime theme-token export, but does not run visual browser testing. No real
package publication is performed. The package remains `UNLICENSED`; selecting
an open-source license requires a separate owner decision and coordinated
manifest, LICENSE, and governance updates.

## 35. Implementation Deviations

Formatted the pre-existing `pnpm-lock.yaml` state from the prior release
automation work so the repository's existing Prettier quality gate could pass;
no dependency versions or package runtime content changed. No other scope
deviation was required.

## 36. Implementation Progress

- 2026-12-26: Audited current packed tarball, package manifest, verifier
  scripts, consumer fixture, docs, and quality/release integration; created
  this record and planned changelog entry.
- 2026-12-26: Added `LICENSE`, explicit package file allowlist, strict package
  verifier and unit tests, extended isolated consumer verification, and
  updated distribution documentation and skills.
- 2026-12-26: Ran focused tests, package/consumer verification, formatting,
  governance, documentation, and full `pnpm quality` successfully; no publish
  or remote mutation occurred.

## 37. Related Resources

- [PACKAGE_BUILD](../distribution/PACKAGE_BUILD.md)
- [RELEASE_PROCESS](../distribution/RELEASE_PROCESS.md)
- [REPOSITORY_HYGIENE](../engineering/REPOSITORY_HYGIENE.md)
- [Package release validation skill](../../.github/skills/package-release-validation/SKILL.md)
- [IMP-0052 GitHub Packages configuration](./0052-github-packages-registry-configuration.md)
- [IMP-0055 release pipeline](./0055-production-release-pipeline.md)
- [CHANGELOG](../../CHANGELOG.md)

## 38. Final Outcome

Completed. Nex UI now packs only the allowed production artifact set plus
explicit `README.md`, `LICENSE`, and `package.json` metadata; the strict
package verifier rejects missing, unexpected, forbidden, or metadata-invalid
files, and the isolated consumer verifies public imports, theme tokens, custom
themes, styles, TypeScript, and runtime exports. The validations remain in the
existing quality and release publish order. No package was published.

## 39. Validation Plan

Before implementation, validate this record and changelog with
`pnpm implementation:validate` and targeted Prettier checks.

During implementation verify:

- `pnpm package:verify` accepts the actual tarball with compiled JS, type
  declarations, public CSS, theme-token entry/chunk, README, LICENSE, and
  package metadata, and rejects forbidden files.
- `pnpm verify:consumer` installs the packed tarball in a fresh temporary
  consumer, compiles public root and theme-token imports with TypeScript, builds
  Vite with the public stylesheet, locates theme tokens in emitted CSS, and
  confirms the installed theme-token export at runtime.
- Package metadata and public export targets match the packed artifact and
  expected production artifact contract.
- Focused verifier tests pass, existing quality/test suites pass, and release
  workflow tests still require build, package verification, and consumer
  verification before publish.
- Documentation, governance, and formatting checks pass; no package is
  published.

Commands:
`pnpm implementation:validate`, `pnpm exec prettier --check` on changed files,
`pnpm exec vitest run scripts/verify-package.test.mjs`, `pnpm build`,
`pnpm package:verify`, `pnpm verify:consumer`, `pnpm test:docs`, `pnpm lint`,
`pnpm typecheck`, and full `pnpm quality`. Record exact results and any
environmental blockers.
