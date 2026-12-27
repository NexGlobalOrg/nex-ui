---
name: quality-gate-integrity
description: Diagnose failures and maintain Nex UI lint, type, style, test, architecture, and CI quality gates without bypasses.
---

# Quality gate integrity

## Activation

Use for any quality failure or when changing ESLint, TypeScript, Stylelint,
custom validators, scripts, hooks, CI, or coverage.

## Implementation

1. Read `AGENTS.md`, the
   [mandatory implementation workflow](../../../docs/engineering/IMPLEMENTATION_WORKFLOW.md),
   the exact failing command output, the corresponding config, custom rule,
   test, and `docs/engineering/QUALITY_GATES.md`.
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
7. For `.flowgraph` definitions, never parse workflow YAML in repository code.
   Keep the `pnpm lint` wrapper calling the official FlowGraph CLI from the
   pinned dependency and add fixture tests for every supported diagnostic.
8. For implementation records, changelog links, commit messages, hooks, CI
   ranges, or release checks, follow
   [implementation traceability](../implementation-traceability/SKILL.md) and
   distinguish worktree, staged-index, and committed snapshots.

## Validation

Inspect exit status and full output. Verify the previously failing command
passes and that dependent gates still execute. CI, hooks, and local scripts
must propagate failures.
When changing ignore rules, verify representative paths with
`git check-ignore -v --no-index` and inspect tracked ignored files.

## Remediation

Never add suppressions, skip tests, ignore dependencies, weaken severity,
reduce thresholds, drop targets, swallow failures, or replace a validator with
a success-shaped fallback. For a genuine technical incompatibility, record
evidence and request approval before changing the centralized contract.

## Definition of done

Root cause is fixed, regression is covered, no validation requirement was
weakened, and canonical checks pass.
