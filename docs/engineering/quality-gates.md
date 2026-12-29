# Quality gates

Every change follows the [mandatory implementation workflow](./implementation-workflow.md).

## Canonical commands

- `pnpm lint` — governance validation plus full ESLint with the loaded custom plugin.
- `pnpm lint:affected` — graph-backed affected lint via `scripts/shared/affected-module-validation.mjs lint`.
- `pnpm test` — full unit test suite with the module cache.
- `pnpm test:affected` — affected unit tests via `scripts/shared/affected-module-validation.mjs test`.
- `pnpm typecheck` — incremental strict TypeScript checking.
- `pnpm quality` — comprehensive validation sequence below; mandatory before closure, merge, or release.
- `pnpm quality:affected` — affected lint, typecheck, tests, and architecture via `scripts/shared/affected-module-validation.mjs quality`.

`pnpm validate:affected` and the `*:incremental` scripts remain compatibility helpers and reuse the same validation cache and affected script. Comprehensive `pnpm quality` is the canonical package validation sequence:

1. Check CSS, HTML, and shell comments independently of ESLint.
2. Run ESLint, including the directly loaded custom plugin, with zero tolerated
   warnings, and check strict TypeScript. `pnpm test:lint` runs focused custom
   RuleTester and integrity tests; the unit test gate also includes them.
3. Run Stylelint, semantic token checks, and dependency-cruiser.
4. Run all unit tests with coverage over every TypeScript and TSX source file;
   enforce 90% statements, lines, and functions plus 85% branches. Documentation
   design checks (`pnpm design:check`) validate canonical documentation design
   standards plus measurable route-based documentation, navigation/outline,
   typography/spacing, content separation, completeness, theme, responsive,
   alignment/padding, and minimalist source invariants; subjective visual quality
   remains a recorded manual visual review.
5. Keep browser automation prohibited; use the manual gallery for visual
   inspection.
6. Validate agent/skill and design-governance documentation (`pnpm design:check`),
   component documentation coverage and generated TypeScript property reference
   freshness (`pnpm docs:components`), README and local Markdown/screenshot
   integrity (`pnpm test:docs` through `pnpm docs:check`), and formatting.
   `pnpm docs:components:write` regenerates the reference after a public props
   change; the checked-in module must match the current contracts.
7. Build the production showcase into `showcase/dist/` with `pnpm build:showcase`
   under the `/nex-ui/` GitHub Pages base path, including the `404.html`
   deep-link fallback; generated output stays ignored by Git.
8. Build ESM, declarations, and CSS; inspect packed package contents.
9. Install the packed artifact into a temporary consumer and build/render it.

Pre-commit runs staged governance validation plus `pnpm lint:affected` and `pnpm test:affected` for fast feedback. Pre-push and CI run the full canonical `pnpm quality` command. No check may be bypassed or weakened; see the mandatory workflow for required evidence and change-type applicability. Failures are not suppressed or treated as
success. To remediate, reproduce the smallest failing check, fix the root
cause, run its focused test, and then rerun the canonical suite.

`pnpm lint` begins with `pnpm lint:governance`, which validates implementation
records and their linked `[Unreleased]` changelog entries, then runs ESLint.
`pnpm docs:check` owns the documentation, testing-infrastructure inventory,
canonical design-governance requirements/example checks (`pnpm design:check`),
and component documentation coverage (`pnpm docs:components`: every exported
public UI component must have a showcase documentation entry with required
fields, synchronized generated properties, and unique slugs). Both commands run
in `pnpm quality`; the pre-commit hook validates the staged Git-index snapshot and
runs affected lint and tests instead of the full pipeline; `commit-msg` runs Commitlint and
verifies the `Implementation` trailer against staged records. Pre-push retains
the full quality command and validates outgoing commit ranges. The existing
required `quality` CI job fetches full history and validates incoming commit
ranges before the quality pipeline. The `quality`, `pages`, and `release`
workflows pass raw base, head, and default-branch event values to
`pnpm lint:commits`; range resolution stays centralized in
`resolveCommitRange` inside the governance validator (all-zero full history,
exact resolvable range, merge-base fallback for missing bases, and
fail-loud errors) instead of workflow shell logic. The `Deploy Showcase`
workflow runs the same `pnpm quality` gate and `pnpm build:showcase` on
validated `main` pushes before publishing `showcase/dist` to GitHub Pages; see
[showcase deployment](../distribution/showcase-deployment.md). The release
workflow validates the incoming commit range and the complete package quality
pipeline before version planning, build, package verification, consumer
verification, publication, and final tag/release creation. See
[implementation traceability](./implementation-traceability.md) for thecanonical lifecycle and message policy.

Future Nex JavaScript and TypeScript projects should use one directly
integrated project plugin when custom rules are needed. Reuse maintained rules
first; register, enable, document, and test custom rules. Keep repository,
CSS, graph, and package validation stay in their respective tools. Browser,
integration, E2E, and visual-regression automation is prohibited.

## Affected-module validation

Use `pnpm lint:affected`, `pnpm test:affected`, or `pnpm quality:affected` (optionally `pnpm quality:affected -- --base <ref>`) during development to get graph-backed feedback for the current changes. `pnpm validate:affected` is a compatibility alias for the quality mode. The command resolves an explicit base, then `origin/main`, `main`, and `HEAD`; it unions merge-base branch changes, staged changes, unstaged changes, and untracked files.

For supported source changes it builds the existing dependency-cruiser JSON graph for `src` and `showcase`, expands changed files with all transitive dependents, then runs:

- ESLint on the affected file set (using the content-aware validation cache).
- Stylelint on affected CSS files.
- Vitest `related` for affected source files, plus direct runs for changed test files, using the module cache.
- Incremental TypeScript checking (`pnpm typecheck`).
- The full dependency-cruiser architecture check (`pnpm lint:architecture`).

The command intentionally falls back to comprehensive `pnpm quality` when changes touch ESLint/Stylelint/Prettier/Vitest/TypeScript/dependency-cruiser configuration, custom ESLint rules, package manifests, the lockfile, shared tooling/scripts, governance or documentation ownership paths, public API/design-token/shared-platform areas (`src/index.ts`, `src/styles.css`, themes, tokens, adapters, accessibility, providers, motion), or any path not covered reliably by the graph. Graph or baseline failures also fall back rather than skipping validation.

Limitations: static dependency graphs cannot see runtime dynamic imports, reflection, generated code, external package internals, or every semantic public API effect. `vitest related` cannot see tests without a static module edge. The affected command is a development feedback shortcut only; `pnpm quality` remains mandatory before final implementation closure, merge, or release.

## Canonical lint responsibilities

`pnpm lint` is the single static entry point: implementation governance + repository governance and skills,
workflow configuration policy, script organization, source-comment policy,
Stylelint, theme tokens,
dependency-cruiser architecture, `lint:docs` (repository governance, design
governance, component documentation coverage), and ESLint with zero
warnings. `docs:check` adds the documentation test suite on top of
`lint:docs`. `pnpm quality` stays authoritative and no longer repeats those
commands: it runs `lint`, typecheck, coverage, `docs:check`, formatting, the
showcase build and artifact verification, the package build, package
verification, and consumer verification.

Governance validators resolve nested `pnpm` script references, so delegating
mandatory gates through `lint` keeps the gate contract enforced. Use
`pnpm lint:affected` and `pnpm test:affected` while developing and complete
`pnpm quality` before final closure.

## FlowGraph workflow validation

FlowGraph validation is centralized at the workspace/organization level using
the pinned native CLI and canonical runtime parity checks. Nex UI has no local
`.flowgraph` directory or FlowGraph dependency, so its quality gates do not
require OpenCode, FlowGraph, or a sibling workspace. See
[workflow automation](./implementation-traceability.md).

## Code quality policy

- Keep the strict TypeScript options in `tsconfig.json`; do not weaken compiler
  requirements to accommodate an implementation or dependency.
- Use absolute `@/` source imports and public package exports.
- Use meaningful predicate names and braces for control flow.
- Keep external UI libraries behind approved adapters.
- Use semantic tokens for colors and document public contracts.
- Preserve accessible names, keyboard behavior, reduced motion, and form
  semantics.
- Fix the underlying cause of every validation finding.

## Zero suppressions

Inline ESLint directives, inline configuration, TypeScript suppression
directives, test skips, ignored dependencies, failure-swallowing commands, and
reduced coverage thresholds are prohibited. Flat config keeps
`noInlineConfig: true`, reports unused directives as errors, and runs ESLint
with zero tolerated warnings. Independent comment and theme checks cover
files and properties that ESLint cannot establish alone.
