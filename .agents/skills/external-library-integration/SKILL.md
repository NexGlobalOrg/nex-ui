---
name: external-library-integration
description: Evaluate, approve, isolate, license-check, and validate external packages used by Nex UI.
---

# External library integration

## Activation

Use before adding, replacing, or materially updating any direct dependency.

## Scope and ownership

Owns evaluation, approval, license review, encapsulation, and validation of runtime or development dependencies. Does not own product behavior or release publication decisions.

## Prerequisites

Read `docs/engineering/dependency-registry.md`, `docs/engineering/quality-gates.md`, `docs/architecture/dependency-rules.md`, `docs/distribution/package-build.md`, `package.json`, and lockfile state.

## Implementation

1. Read `docs/architecture/dependency-rules.md` and
   `docs/engineering/dependency-registry.md`; inspect package ownership,
   current lockfile, bundle, and actual consumer needs.
2. Prefer native platform or existing Nex UI capabilities. Compare alternatives
   for accessibility, SSR behavior, maintenance, React peer compatibility,
   tree-shaking, bundle cost, API stability, transitive risk, and overlap.
3. Verify exact direct and transitive licenses from package metadata and
   authoritative package sources. Do not infer the package's own license or
   ownership from dependency licenses.
4. Add only a necessary package; pin consistently with the repository and
   update the frozen lockfile. Runtime UI dependencies must be routed through a
   Nex UI-owned adapter and must not leak vendor types.
5. Add architecture rules and tests for the allowed import boundary. Record
   version, purpose, license, exact allowed import path, and replacement
   implications in the dependency registry.

## Prohibited patterns

Do not add unreviewed packages, vendor types in public APIs, duplicate existing capabilities, hide transitive dependencies, commit credentials, weaken dependency-cruiser or audit gates, or introduce vendored tarballs.

## Related skills

`frontend-architecture`, `package-release-validation`, `quality-gate-integrity`, `source-code-documentation`.

## Validation

Run install with a frozen lockfile, architecture and lint checks, unit tests,
production build, package verification, bundle inspection, and the isolated
packed consumer. Do not add or run browser/E2E test suites.

Run `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm lint:architecture`, `pnpm test`, `pnpm typecheck`, `pnpm build`, `pnpm package:verify`, `pnpm verify:consumer`, and `pnpm quality`.

Validation scripts: `scripts/package/validate-package-distribution.mjs`, `scripts/governance/validate-repository-governance.mjs`.
Configuration files: `package.json`, `pnpm-lock.yaml`, `dependency-cruiser.cjs`.
Regression tests: `scripts/package/verify-isolated-package-consumer.test.mjs`, `scripts/governance/validate-repository-governance.test.mjs`.

## Remediation

If licensing is unclear or incompatible, stop integration and report the
verified uncertainty. Do not invent ownership, change project licensing,
misstate metadata, or hide transitive dependencies. If the dependency breaks
quality, resolve the underlying incompatibility or select a suitable
alternative without weakening gates.

## Definition of done

The package is justified, license-reviewed, narrowly isolated, documented,
tested, and absent from disallowed import sites; the lockfile and full quality
checks pass.

## Evidence

Record package purpose, license and registry evidence, approval location, import isolation diff, lockfile update, `pnpm install --frozen-lockfile`, `pnpm quality`, `pnpm package:verify`, and `pnpm verify:consumer` results.
