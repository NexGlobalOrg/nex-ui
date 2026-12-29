---
name: quality-gate-integrity
description: Diagnose failures and maintain Nex UI lint, type, style, test, architecture, and CI quality gates without bypasses.
---

# Quality gate integrity

## Activation

Use for any quality failure or when changing ESLint, TypeScript, Stylelint,
custom validators, scripts, hooks, CI, or coverage.

## Scope and ownership

Owns diagnosis and correction of lint, type, style, test, coverage, architecture, documentation, workflow, and governance gate findings without weakening gates. Does not own feature scope or semantic design approval.

## Prerequisites

Read `docs/engineering/quality-gates.md`, `docs/engineering/repository-hygiene.md`, `package.json`, ESLint/Stylelint/TypeScript/Vitest/dependency-cruiser/Graphify configuration, hooks, and CI workflows.

## Implementation

1. Read `AGENTS.md`, the
   [mandatory implementation workflow](../../../docs/engineering/implementation-workflow.md),
   the exact failing command output, the corresponding config, custom rule,
   test, and `docs/engineering/quality-gates.md`.
2. Reproduce the smallest failure. Trace it to a source, configuration, tool
   compatibility, or test-contract cause.
3. Fix the underlying cause while preserving every existing gate. Add a
   focused regression test for behavior or custom validation.
   Never use `.gitignore` to hide source, tests, or quality-gate artifacts.
4. Preserve `noInlineConfig`, unused inline-config errors, `--max-warnings=0`,
   strict TypeScript, coverage thresholds, architecture boundaries, source
   comment checking, design governance, and component documentation coverage.
5. Run focused unit-only checks and related static gates, then record actual
   outcomes and run `pnpm quality`. That canonical pipeline runs unit tests and enforces
   coverage; browser suites are not a prerequisite.
6. For custom ESLint policies, evaluate maintained rules first. Implement
   project-specific rules only in `packages/eslint-plugin-nex-ui`; register,
   enable at error severity, document, and add RuleTester and integrity tests.
   Keep the plugin directly loadable by editor ESLint and do not duplicate
   source-level lint with standalone JavaScript or TypeScript validators.
7. For repository structure changes, keep `pnpm lint` and `pnpm docs:check` as the canonical entry points and reject product-local workflow directories through existing governance validation.
8. For implementation records, changelog links, commit messages, hooks, CI
   ranges, or release checks, follow
   [implementation traceability](../implementation-traceability/SKILL.md) and
   distinguish worktree, staged-index, and committed snapshots. Commit-range
   resolution belongs to the governance validator; workflows pass raw event
   values and the default branch and must not add shell fallback logic.

## Prohibited patterns

Do not add suppressions, skip tests, lower coverage or severities, ignore dependencies, drop targets, swallow errors, replace validators with success-shaped fallbacks, or bypass Husky hooks.

## Related skills

`implementation-traceability`, `component-testing`, `frontend-architecture`, `project-compliance-audit`.

## Validation

Inspect exit status and full output. Verify the previously failing command
passes and that dependent gates still execute. CI, hooks, and local scripts
must propagate failures.
When changing ignore rules, verify representative paths with
`git check-ignore -v --no-index` and inspect tracked ignored files.

Validation scripts: `scripts/governance/validate-workflow-policy.mjs`, `scripts/governance/validate-script-organization.mjs`, `scripts/shared/affected-module-validation.mjs`.
Configuration files: `eslint.config.mjs`, `stylelint.config.mjs`, `vitest.config.ts`, `dependency-cruiser.cjs`.
Regression tests: `scripts/governance/validate-workflow-policy.test.mjs`, `scripts/governance/validate-script-organization.test.mjs`, `scripts/shared/affected-module-validation.test.mjs`.

## Remediation

Never add suppressions, skip tests, ignore dependencies, weaken severity,
reduce thresholds, drop targets, swallow failures, or replace a validator with
a success-shaped fallback. For a genuine technical incompatibility, record
evidence and request approval before changing the centralized contract.

## Definition of done

Root cause is fixed, regression is covered, no validation requirement was
weakened, and canonical checks pass.

## Tooling ownership

Preserve `scripts/{build,design,documentation,governance,package,release,shared}`.
`pnpm lint` is the complete static/governance entry point; `pnpm quality` adds
typecheck, coverage, documentation tests, formatting, builds and package/
consumer verification without repeating lint. Affected/cached commands are
development feedback only and must fall back to full quality when tooling,
configuration or unmapped inputs change.

## Lifecycle quality evidence

A successful lint run is not full quality validation, a successful local quality run is not remote delivery, and a generated file is not a completed implementation. Use the repository lifecycle states and require observed lint, unit-test, quality, review, commit, PR, CI, merge, and post-merge evidence appropriate to the claimed state. Do not weaken validator rules that enforce evidence or sequencing.

## Evidence

Record failing command output, root-cause fix, regression test, original command now passing, dependent gates still executing, and canonical `pnpm quality` result.
