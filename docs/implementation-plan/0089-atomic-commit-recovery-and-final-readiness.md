---
id: IMP-0089
title: Atomic commit recovery and final readiness
repository: nex-ui
area: atomic-commit-recovery
type: governance
status: IN_PROGRESS
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations: [nexsignvault/frontend:IMP-0083]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0089 — Atomic commit recovery and final readiness

## 1. Executive Summary

Audited every staged, unstaged and untracked change in the nex-ui worktree (325 status paths), mapped each path to its original purpose and implementation record, and produced 16 atomic Conventional Commit groups covering all files plus this recovery record. The changes implement the documented Nex UI design system, component, documentation, tooling, publishing and audit records (IMP-0001 through IMP-0088). Runtime policy prohibited `git add` and `git commit`, so no commits were created; exact file lists, staging commands, full commit messages, validation commands and execution order are recorded here for human execution. The canonical quality pipeline (`pnpm quality`) passes now.

## 2. Background and Context

nex-ui is an independent React component package with a protected `main` branch (pull requests, linear history, squash merges, required `quality` status) and Release Please automation. The single worktree accumulated the implementation of dozens of records, from early governance and component work through route-based documentation, package publication, visual audits and bundle/warning optimization. Most changes are already staged; 16 files are untracked (latest audit records plus one regression test); several files are partially staged (`MM`/`AM`/`RM`) and the `CHANGELOG.md` file aggregates entries for all active records.

## 3. Problem Statement

All worktree changes sit in one mixed index, so a single commit would combine unrelated features, tests and documentation. The repository requires atomic commits whose `Implementation: IMP-####` trailer matches a record changed in the same commit, and `CHANGELOG.md` must remain consistent with the committed records at every commit, so naive staging would fail the hooks.

## 4. Motivation

Atomic, traceable commits preserve reviewability, bisectability, Release Please semantics and the repository's implementation traceability contract while protecting the extensive existing work from loss.

## 5. Objectives

Inventory every staged, unstaged and untracked path; determine its purpose; map it to a coherent atomic commit with its record, tests and documentation; provide exact file lists, staging commands, Conventional Commit messages, validation commands and order; execute the canonical quality pipeline; report branch/upstream, plan/changelog, package, visual and merge-workflow readiness honestly.

## 6. Non-Objectives

Do not execute `git add`, `git commit`, `git push`, reset, clean, rebase or any destructive Git operation in this runtime; do not fabricate remote branches or main baselines; do not alter product behavior, tests or validation policy; do not suppress validation; do not assign release versions.

## 7. Requirements

Create and validate this numbered implementation plan and linked CHANGELOG entry before execution; cover every worktree path exactly once; keep each commit coherent with its primary record and staged CHANGELOG entry; preserve staged and unstaged user work; use Conventional Commits with required scope, body, ≤72-character subject, ≤100-character body lines and `Implementation: IMP-####` trailer; run the canonical quality pipeline and report real evidence; do not push without authorization.

## 8. Acceptance Criteria

Plan and CHANGELOG entry exist and validate; every one of the 325 changed status entries (329 pathnames including rename sources) is assigned to exactly one proposed commit; every proposed commit has exact files, staging commands, message, trailer and CHANGELOG entries; order is executable with hooks enabled; quality pipeline runs with recorded results; branch/upstream/plan/changelog/package/visual evidence is verified; unresolved items are explicitly reported and the project is not declared fully ready while commits, clean tree and merge workflow remain pending.

## 9. Existing Implementation Analysis

`git status --porcelain=v1` reports 325 paths: 141 added, 117 modified, 14 staged+modified (MM), 12 added+modified (AM), 7 unstaged modifications, 14 deleted, 3 renamed, 1 renamed+modified and 16 pre-existing untracked files (plus this record). Branch `feat/complete-design-system-experience` is at `62455f4` with no upstream; local `main` and `origin/main` both point to `1f88e20`; `main...HEAD` is 1 behind / 3 ahead; `git ls-remote --heads origin main` confirms `refs/heads/main` at `1f88e20` and no remote feature branch. Latest untracked records are IMP-0083 through IMP-0088 plus `tests/button-label-wrapping.test.ts`. Existing records map the work to components (0017, 0019, 0020, 0021, 0037), design system and tokens (0027-0036, 0038-0047, 0060), tooling/governance (0001, 0024, 0066, 0067, 0068-0070, 0074-0077), publishing/release (0052-0059, 0061-0065, 0071-0073) and audits/optimizations (0078-0088).

## 10. Impact Analysis

No source files are modified by this record beyond documentation. The commit plan partitions all existing work; execution changes only the Git index and history. `CHANGELOG.md` is staged per commit. Shared aggregate files (`package.json`, `pnpm-lock.yaml`, `eslint.config.mjs`, `showcase/vite.config.ts`, `src/index.ts`) are owned by one commit each to avoid partial staging; their changes serve multiple records and this ownership is stated in the commit plan.

## 11. Architecture and Design

Commits follow the repository's ownership model: one primary implementation record per commit, its implementation files, tests and documentation, with the CHANGELOG entry staged in the same commit. Group order moves from foundational tooling and governance to components, showcase, branding, audits, bundle optimization and finally reconciliation/recovery records.

## 12. Alternatives Considered

A single oversized commit was rejected for violating atomicity and traceability. Committing only staged content would lose newer worktree modifications. Interactive hunk splitting of every source file was rejected in favor of explicit per-commit file ownership for shared aggregate files. Creating commits or branches via alternate Git plumbing was rejected because runtime policy prohibits Git mutation.

## 13. Technical Decisions

Use a mixed reset after backing up the index, then `git add -A --` with exact file lists and `git add -p` for CHANGELOG hunks. Rename sources are listed with their destinations so git records renames. Every commit uses the displayed Conventional Commit message and `Implementation: IMP-####` trailer pointing to a record present in that commit's file list.

## 14. Implementation Strategy

Inventory paths; review diffs and records to infer purpose; build and verify a complete path-to-commit assignment (all 325 paths assigned once); validate primary records are staged in each commit; render exact commands; run the canonical pipeline; set status to IN_PROGRESS because commit execution and clean-tree verification are human steps blocked by runtime.

## 15. Atomic Commit Plan

16 atomic commits (NU01-NU17; NU03 merged into NU06) listed in section 16. Execute in listed order. Each commit includes its primary implementation record, related records as needed, source and test changes, documentation and matching CHANGELOG hunks. After each commit verify `pnpm implementation:validate -- --staged`; after the final commit run the post-commit validation in section 39.

## 16. Detailed Implementation

### Shared recovery procedure (manual execution required)

The runtime for this session prohibits `git add` and `git commit`. The worktrees therefore remain dirty; all commit execution is handed to a human reviewer. Before creating any commit, preserve the current index and status:

```sh
# In each repository
git diff --cached --binary > /tmp/$(basename "$PWD")-index-backup.patch
git status --porcelain=v1 > /tmp/$(basename "$PWD")-status-before.txt
git reset
```

`git reset` (mixed) leaves every worktree file untouched and only rebuilds the index, so the current final worktree content is staged per commit. For files with staged-only intermediate content, the backup patch preserves the previous index state.

For each commit below, run the exact `git add -A -- ...` command for its file list, then stage only the matching `CHANGELOG.md` entries with `git add -p` (the entry identifiers are listed per commit; if a listed entry is unchanged relative to HEAD, it produces no hunk and nothing is staged for it; if one `-p` hunk groups several entries, use `git add -e` or split the hunk so that only the listed identifiers are staged). Verify the staged snapshot before committing:

```sh
pnpm implementation:validate -- --staged
git diff --cached --stat
```

Then run the displayed `git commit` command. Husky `pre-commit`, `commit-msg` and `pre-push` hooks (via `.husky/_`) remain enabled: pre-commit runs the repository validation suite, and commit-msg runs Commitlint plus `pnpm implementation:commit -- "$1"`, which requires exactly one `Implementation: IMP-####` trailer and that record to be changed in the same commit. Do not bypass hooks.

After every commit, confirm the remaining unstaged/untracked set matches the following commit's file list. After the final commit, the working tree must be clean and each repository's `git status --short` must print nothing.

### Proposed commits

### NU01 — `build(release): configure package publication and release automation`

- Primary implementation record: `docs/implementation-plan/0056-distributable-package-audit-and-validation.md`
- Trailer: `Implementation: IMP-0056`
- CHANGELOG entries to stage: IMP-0052, IMP-0053, IMP-0054, IMP-0055, IMP-0056, IMP-0057, IMP-0058, IMP-0059, IMP-0061, IMP-0062, IMP-0063, IMP-0064, IMP-0065, IMP-0072
- Files (30):

```text
.github/workflows/release.yml
.npmrc
.release-please-manifest.json
LICENSE
docs/distribution/LOCAL_DEVELOPMENT.md
docs/distribution/PACKAGE_BUILD.md
docs/distribution/RELEASE_PROCESS.md
docs/implementation-plan/0052-github-packages-registry-configuration.md
docs/implementation-plan/0053-github-packages-authentication-and-permissions.md
docs/implementation-plan/0054-automated-semantic-versioning-release-please.md
docs/implementation-plan/0055-production-release-pipeline.md
docs/implementation-plan/0056-distributable-package-audit-and-validation.md
docs/implementation-plan/0057-public-presentation-and-repository-metadata.md
docs/implementation-plan/0058-first-official-release-execution-and-validation.md
docs/implementation-plan/0059-package-release-governance-skill.md
docs/implementation-plan/0061-github-personal-repository-transfer.md
docs/implementation-plan/0062-repository-references-nex-organization.md
docs/implementation-plan/0063-nex-organization-package-migration.md
docs/implementation-plan/0064-post-migration-nex-organization-audit.md
docs/implementation-plan/0065-nex-organization-branding.md
docs/implementation-plan/0072-publish-under-nexglobalorg-and-package-migration.md
package.json
pnpm-lock.yaml
pnpm-workspace.yaml
release-please-config.json
scripts/release/orchestrate-release.mjs
scripts/release-workflow.test.mjs
scripts/package/verify-isolated-package-consumer.mjs
scripts/package/validate-package-distribution.mjs
scripts/verify-package.test.mjs
```

Staging and commit command (run from repository root):

```sh
git add -A -- \
    .github/workflows/release.yml \
    .npmrc \
    .release-please-manifest.json \
    LICENSE \
    docs/distribution/LOCAL_DEVELOPMENT.md \
    docs/distribution/PACKAGE_BUILD.md \
    docs/distribution/RELEASE_PROCESS.md \
    docs/implementation-plan/0052-github-packages-registry-configuration.md \
    docs/implementation-plan/0053-github-packages-authentication-and-permissions.md \
    docs/implementation-plan/0054-automated-semantic-versioning-release-please.md \
    docs/implementation-plan/0055-production-release-pipeline.md \
    docs/implementation-plan/0056-distributable-package-audit-and-validation.md \
    docs/implementation-plan/0057-public-presentation-and-repository-metadata.md \
    docs/implementation-plan/0058-first-official-release-execution-and-validation.md \
    docs/implementation-plan/0059-package-release-governance-skill.md \
    docs/implementation-plan/0061-github-personal-repository-transfer.md \
    docs/implementation-plan/0062-repository-references-nex-organization.md \
    docs/implementation-plan/0063-nex-organization-package-migration.md \
    docs/implementation-plan/0064-post-migration-nex-organization-audit.md \
    docs/implementation-plan/0065-nex-organization-branding.md \
    docs/implementation-plan/0072-publish-under-nexglobalorg-and-package-migration.md \
    package.json \
    pnpm-lock.yaml \
    pnpm-workspace.yaml \
    release-please-config.json \
    scripts/release/orchestrate-release.mjs \
    scripts/release-workflow.test.mjs \
    scripts/package/verify-isolated-package-consumer.mjs \
    scripts/package/validate-package-distribution.mjs \
    scripts/verify-package.test.mjs
# Stage only the CHANGELOG hunks for: IMP-0052, IMP-0053, IMP-0054, IMP-0055, IMP-0056, IMP-0057, IMP-0058, IMP-0059, IMP-0061, IMP-0062, IMP-0063, IMP-0064, IMP-0065, IMP-0072
git add -p -- CHANGELOG.md
pnpm implementation:validate -- --staged
git commit \
  -m "build(release): configure package publication and release automation" \
  -m "Migra metadados, registro e automação de release para @nexglobalorg/nex-ui e
endurece os scripts de verificação de pacote e consumidor." \
  -m "Implementation: IMP-0056"
```

### NU02 — `chore(hygiene): enforce generated artifact retention policy`

- Primary implementation record: `docs/implementation-plan/0066-repository-hygiene-and-artifact-policy.md`
- Trailer: `Implementation: IMP-0066`
- CHANGELOG entries to stage: IMP-0066, IMP-0067
- Files (5):

```text
.gitignore
.prettierignore
docs/engineering/REPOSITORY_HYGIENE.md
docs/implementation-plan/0066-repository-hygiene-and-artifact-policy.md
docs/implementation-plan/0067-standalone-repository-dependency-isolation.md
```

Staging and commit command (run from repository root):

```sh
git add -A -- \
    .gitignore \
    .prettierignore \
    docs/engineering/REPOSITORY_HYGIENE.md \
    docs/implementation-plan/0066-repository-hygiene-and-artifact-policy.md \
    docs/implementation-plan/0067-standalone-repository-dependency-isolation.md
# Stage only the CHANGELOG hunks for: IMP-0066, IMP-0067
git add -p -- CHANGELOG.md
pnpm implementation:validate -- --staged
git commit \
  -m "chore(hygiene): enforce generated artifact retention policy" \
  -m "Consolida regras de ignore e a política de retenção de artefatos gerados, caches e credenciais." \
  -m "Implementation: IMP-0066"
```

### NU04 — `docs(governance): consolidate instructions and traceability tooling`

- Primary implementation record: `docs/implementation-plan/0070-documentation-and-ai-governance-consolidation.md`
- Trailer: `Implementation: IMP-0070`
- CHANGELOG entries to stage: IMP-0001, IMP-0002, IMP-0024, IMP-0069, IMP-0070, IMP-0075
- Files (19):

```text
AGENTS.md
docs/AGENTS.md
docs/engineering/DEPENDENCY_REGISTRY.md
docs/engineering/IMPLEMENTATION_TRACEABILITY.md
docs/engineering/QUALITY_GATES.md
docs/implementation-plan/0001-implementation-traceability-governance.md
docs/implementation-plan/0002-unit-only-testing-governance.md
docs/implementation-plan/0024-validation-plans-and-atomic-commits.md
docs/implementation-plan/0069-quality-pipeline-execution-graph.md
docs/implementation-plan/0070-documentation-and-ai-governance-consolidation.md
docs/implementation-plan/0075-automated-engineering-standards-enforcement.md
docs/implementation-plan/README.md
docs/implementation-plan/TEMPLATE.md
scripts/AGENTS.md
scripts/governance/validate-repository-governance.mjs
scripts/check-governance.test.mjs
scripts/governance/validate-implementation-records.mjs
scripts/implementation-governance.test.mjs
src/components/AGENTS.md
```

Staging and commit command (run from repository root):

```sh
git add -A -- \
    AGENTS.md \
    docs/AGENTS.md \
    docs/engineering/DEPENDENCY_REGISTRY.md \
    docs/engineering/IMPLEMENTATION_TRACEABILITY.md \
    docs/engineering/QUALITY_GATES.md \
    docs/implementation-plan/0001-implementation-traceability-governance.md \
    docs/implementation-plan/0002-unit-only-testing-governance.md \
    docs/implementation-plan/0024-validation-plans-and-atomic-commits.md \
    docs/implementation-plan/0069-quality-pipeline-execution-graph.md \
    docs/implementation-plan/0070-documentation-and-ai-governance-consolidation.md \
    docs/implementation-plan/0075-automated-engineering-standards-enforcement.md \
    docs/implementation-plan/README.md \
    docs/implementation-plan/TEMPLATE.md \
    scripts/AGENTS.md \
    scripts/governance/validate-repository-governance.mjs \
    scripts/check-governance.test.mjs \
    scripts/governance/validate-implementation-records.mjs \
    scripts/implementation-governance.test.mjs \
    src/components/AGENTS.md
# Stage only the CHANGELOG hunks for: IMP-0001, IMP-0002, IMP-0024, IMP-0069, IMP-0070, IMP-0075
git add -p -- CHANGELOG.md
pnpm implementation:validate -- --staged
git commit \
  -m "docs(governance): consolidate instructions and traceability tooling" \
  -m "Consolida instruções duplicadas, atualiza o validador de registros e o fluxo de commit/validação." \
  -m "Implementation: IMP-0070"
```

### NU05 — `docs(skills): strengthen repository skill catalog and activation`

- Primary implementation record: `docs/implementation-plan/0074-skills-ecosystem-audit-and-improvement.md`
- Trailer: `Implementation: IMP-0074`
- CHANGELOG entries to stage: IMP-0074
- Files (12):

```text
.github/skills/README.md
.github/skills/SKILL_ACTIVATION.md
.github/skills/accessibility-visual-quality/SKILL.md
.github/skills/agent-graphify-maintenance/SKILL.md
.github/skills/component-development/SKILL.md
.github/skills/design-system/SKILL.md
.github/skills/frontend-architecture/SKILL.md
.github/skills/implementation-traceability/SKILL.md
.github/skills/package-release-validation/SKILL.md
.github/skills/quality-gate-integrity/SKILL.md
.github/skills/source-code-documentation/SKILL.md
docs/implementation-plan/0074-skills-ecosystem-audit-and-improvement.md
```

Staging and commit command (run from repository root):

```sh
git add -A -- \
    .github/skills/README.md \
    .github/skills/SKILL_ACTIVATION.md \
    .github/skills/accessibility-visual-quality/SKILL.md \
    .github/skills/agent-graphify-maintenance/SKILL.md \
    .github/skills/component-development/SKILL.md \
    .github/skills/design-system/SKILL.md \
    .github/skills/frontend-architecture/SKILL.md \
    .github/skills/implementation-traceability/SKILL.md \
    .github/skills/package-release-validation/SKILL.md \
    .github/skills/quality-gate-integrity/SKILL.md \
    .github/skills/source-code-documentation/SKILL.md \
    docs/implementation-plan/0074-skills-ecosystem-audit-and-improvement.md
# Stage only the CHANGELOG hunks for: IMP-0074
git add -p -- CHANGELOG.md
pnpm implementation:validate -- --staged
git commit \
  -m "docs(skills): strengthen repository skill catalog and activation" \
  -m "Audita e fortalece o catálogo de skills, critérios objetivos e matriz de ativação." \
  -m "Implementation: IMP-0074"
```

### NU06 — `build(architecture): enforce dependency and documentation lint rules`

- Primary implementation record: `docs/implementation-plan/0077-source-code-documentation-enforcement.md`
- Trailer: `Implementation: IMP-0077`
- CHANGELOG entries to stage: IMP-0076, IMP-0077
- Files (21):

```text
dependency-cruiser.cjs
docs/architecture/DEPENDENCY_RULES.md
docs/architecture/PACKAGE_ARCHITECTURE.md
docs/architecture/PUBLIC_API.md
docs/implementation-plan/0076-architecture-and-structural-audit.md
docs/implementation-plan/0077-source-code-documentation-enforcement.md
eslint.config.mjs
graphify-out/.graphify_labels.json.sig
graphify-out/GRAPH_REPORT.md
graphify-out/graph.html
graphify-out/graph.json
graphify-out/manifest.json
packages/eslint-plugin-nex-ui/README.md
packages/eslint-plugin-nex-ui/src/rules/controls/no-unauthorized-native-controls.js
packages/eslint-plugin-nex-ui/src/rules/documentation/meaningful-documentation.js
packages/eslint-plugin-nex-ui/tests/integrity.test.mjs
packages/eslint-plugin-nex-ui/tests/rules/meaningful-documentation.test.mjs
packages/eslint-plugin-nex-ui/tests/rules/no-unauthorized-native-controls.test.mjs
stylelint.config.mjs
tsconfig.json
vitest.config.ts
```

Staging and commit command (run from repository root):

```sh
git add -A -- \
    dependency-cruiser.cjs \
    docs/architecture/DEPENDENCY_RULES.md \
    docs/architecture/PACKAGE_ARCHITECTURE.md \
    docs/architecture/PUBLIC_API.md \
    docs/implementation-plan/0076-architecture-and-structural-audit.md \
    docs/implementation-plan/0077-source-code-documentation-enforcement.md \
    eslint.config.mjs \
    graphify-out/.graphify_labels.json.sig \
    graphify-out/GRAPH_REPORT.md \
    graphify-out/graph.html \
    graphify-out/graph.json \
    graphify-out/manifest.json \
    packages/eslint-plugin-nex-ui/README.md \
    packages/eslint-plugin-nex-ui/src/rules/controls/no-unauthorized-native-controls.js \
    packages/eslint-plugin-nex-ui/src/rules/documentation/meaningful-documentation.js \
    packages/eslint-plugin-nex-ui/tests/integrity.test.mjs \
    packages/eslint-plugin-nex-ui/tests/rules/meaningful-documentation.test.mjs \
    packages/eslint-plugin-nex-ui/tests/rules/no-unauthorized-native-controls.test.mjs \
    stylelint.config.mjs \
    tsconfig.json \
    vitest.config.ts
# Stage only the CHANGELOG hunks for: IMP-0076, IMP-0077
git add -p -- CHANGELOG.md
pnpm implementation:validate -- --staged
git commit \
  -m "build(architecture): enforce dependency and documentation lint rules" \
  -m "Atualiza regras ESLint, arquitetura e grafos gerados para documentação e
fronteiras do pacote/showcase." \
  -m "Implementation: IMP-0077"
```

### NU07 — `docs(design): establish visual identity and design governance`

- Primary implementation record: `docs/implementation-plan/0029-authoritative-visual-identity.md`
- Trailer: `Implementation: IMP-0029`
- CHANGELOG entries to stage: IMP-0018, IMP-0023, IMP-0027, IMP-0028, IMP-0029, IMP-0031, IMP-0032, IMP-0033, IMP-0035, IMP-0036, IMP-0047
- Files (26):

```text
docs/design/ASYNC_FEEDBACK.md
docs/design/BRAND_IDENTITY.md
docs/design/COMPONENT_INVENTORY.md
docs/design/COMPOSITION_PATTERNS.md
docs/design/DESIGN_TOKENS.md
docs/design/README.md
docs/design/RESPONSIVE_COMPONENTS.md
docs/design/THEME_CUSTOMIZATION.md
docs/design/VISUAL_IDENTITY.md
docs/implementation-plan/0018-composition-quality-requirements-and-design-governance.md
docs/implementation-plan/0023-comprehensive-component-documentation.md
docs/implementation-plan/0027-measurable-visual-identity.md
docs/implementation-plan/0028-design-skill-effectiveness.md
docs/implementation-plan/0029-authoritative-visual-identity.md
docs/implementation-plan/0031-typography-hierarchy-alignment.md
docs/implementation-plan/0032-density-whitespace-balance.md
docs/implementation-plan/0033-decorative-styling-restraint.md
docs/implementation-plan/0035-mandatory-visual-quality-gate.md
docs/implementation-plan/0036-component-internal-padding-contract.md
docs/implementation-plan/0047-documentation-design-skills-audit.md
scripts/documentation/validate-component-documentation.mjs
scripts/check-component-documentation.test.mjs
scripts/documentation/validate-design-governance.mjs
scripts/check-design-governance.test.mjs
scripts/documentation/validate-documentation-design.mjs
scripts/check-documentation-design.test.mjs
```

Staging and commit command (run from repository root):

```sh
git add -A -- \
    docs/design/ASYNC_FEEDBACK.md \
    docs/design/BRAND_IDENTITY.md \
    docs/design/COMPONENT_INVENTORY.md \
    docs/design/COMPOSITION_PATTERNS.md \
    docs/design/DESIGN_TOKENS.md \
    docs/design/README.md \
    docs/design/RESPONSIVE_COMPONENTS.md \
    docs/design/THEME_CUSTOMIZATION.md \
    docs/design/VISUAL_IDENTITY.md \
    docs/implementation-plan/0018-composition-quality-requirements-and-design-governance.md \
    docs/implementation-plan/0023-comprehensive-component-documentation.md \
    docs/implementation-plan/0027-measurable-visual-identity.md \
    docs/implementation-plan/0028-design-skill-effectiveness.md \
    docs/implementation-plan/0029-authoritative-visual-identity.md \
    docs/implementation-plan/0031-typography-hierarchy-alignment.md \
    docs/implementation-plan/0032-density-whitespace-balance.md \
    docs/implementation-plan/0033-decorative-styling-restraint.md \
    docs/implementation-plan/0035-mandatory-visual-quality-gate.md \
    docs/implementation-plan/0036-component-internal-padding-contract.md \
    docs/implementation-plan/0047-documentation-design-skills-audit.md \
    scripts/documentation/validate-component-documentation.mjs \
    scripts/check-component-documentation.test.mjs \
    scripts/documentation/validate-design-governance.mjs \
    scripts/check-design-governance.test.mjs \
    scripts/documentation/validate-documentation-design.mjs \
    scripts/check-documentation-design.test.mjs
# Stage only the CHANGELOG hunks for: IMP-0018, IMP-0023, IMP-0027, IMP-0028, IMP-0029, IMP-0031, IMP-0032, IMP-0033, IMP-0035, IMP-0036, IMP-0047
git add -p -- CHANGELOG.md
pnpm implementation:validate -- --staged
git commit \
  -m "docs(design): establish visual identity and design governance" \
  -m "Define identidade visual, padrões de composição e validadores de governança de design." \
  -m "Implementation: IMP-0029"
```

### NU08 — `feat(theme): refine semantic tokens and shared component styling`

- Primary implementation record: `docs/implementation-plan/0030-design-token-architecture.md`
- Trailer: `Implementation: IMP-0030`
- CHANGELOG entries to stage: IMP-0030
- Files (21):

```text
docs/implementation-plan/0030-design-token-architecture.md
src/adapters/floating-ui-adapter.tsx
src/adapters/icon-adapter.tsx
src/components/actions/button.module.css
src/components/actions/icon-button.component.tsx
src/components/actions/icon-button.test.tsx
src/components/actions/icon.test.tsx
src/components/layout/page-header.module.css
src/components/theme/theme-switcher.module.css
src/index.ts
src/motion/motion.css
src/themes/theme-config.test.ts
src/themes/theme-config.ts
src/tokens/primitives.css
src/tokens/semantic.css
tests/button-label-wrapping.test.ts
tests/decorative-standards.test.ts
tests/density-standards.test.ts
tests/padding-standards.test.ts
tests/theme-token-validation.test.ts
tests/typography-standards.test.ts
```

Staging and commit command (run from repository root):

```sh
git add -A -- \
    docs/implementation-plan/0030-design-token-architecture.md \
    src/adapters/floating-ui-adapter.tsx \
    src/adapters/icon-adapter.tsx \
    src/components/actions/button.module.css \
    src/components/actions/icon-button.component.tsx \
    src/components/actions/icon-button.test.tsx \
    src/components/actions/icon.test.tsx \
    src/components/layout/page-header.module.css \
    src/components/theme/theme-switcher.module.css \
    src/index.ts \
    src/motion/motion.css \
    src/themes/theme-config.test.ts \
    src/themes/theme-config.ts \
    src/tokens/primitives.css \
    src/tokens/semantic.css \
    tests/button-label-wrapping.test.ts \
    tests/decorative-standards.test.ts \
    tests/density-standards.test.ts \
    tests/padding-standards.test.ts \
    tests/theme-token-validation.test.ts \
    tests/typography-standards.test.ts
# Stage only the CHANGELOG hunks for: IMP-0030
git add -p -- CHANGELOG.md
pnpm implementation:validate -- --staged
git commit \
  -m "feat(theme): refine semantic tokens and shared component styling" \
  -m "Refina tokens semânticos, temas e estilos compartilhados conforme a identidade visual aprovada." \
  -m "Implementation: IMP-0030"
```

### NU09 — `feat(inputs): add TextArea and AsyncSelect and refine upload controls`

- Primary implementation record: `docs/implementation-plan/0019-text-area-component.md`
- Trailer: `Implementation: IMP-0019`
- CHANGELOG entries to stage: IMP-0006, IMP-0007, IMP-0010, IMP-0015, IMP-0019, IMP-0034, IMP-0037
- Files (28):

```text
docs/implementation-plan/0006-native-control-policy-and-switch.md
docs/implementation-plan/0007-multi-select.md
docs/implementation-plan/0010-file-input.md
docs/implementation-plan/0015-public-file-dropzone-and-upload.md
docs/implementation-plan/0019-text-area-component.md
docs/implementation-plan/0034-refined-file-upload-experience.md
docs/implementation-plan/0037-async-searchable-select.md
src/components/inputs/async-select.component.tsx
src/components/inputs/async-select.module.css
src/components/inputs/async-select.test.tsx
src/components/inputs/checkbox.module.css
src/components/inputs/file-dropzone.component.tsx
src/components/inputs/file-dropzone.module.css
src/components/inputs/file-dropzone.test.tsx
src/components/inputs/file-upload.component.tsx
src/components/inputs/file-upload.module.css
src/components/inputs/file-upload.test.tsx
src/components/inputs/multi-select.module.css
src/components/inputs/radio-group.module.css
src/components/inputs/search-input.module.css
src/components/inputs/select.component.tsx
src/components/inputs/select.module.css
src/components/inputs/select.types.ts
src/components/inputs/switch.module.css
src/components/inputs/text-area.component.tsx
src/components/inputs/text-area.module.css
src/components/inputs/text-area.test.tsx
tests/file-upload-standards.test.ts
```

Staging and commit command (run from repository root):

```sh
git add -A -- \
    docs/implementation-plan/0006-native-control-policy-and-switch.md \
    docs/implementation-plan/0007-multi-select.md \
    docs/implementation-plan/0010-file-input.md \
    docs/implementation-plan/0015-public-file-dropzone-and-upload.md \
    docs/implementation-plan/0019-text-area-component.md \
    docs/implementation-plan/0034-refined-file-upload-experience.md \
    docs/implementation-plan/0037-async-searchable-select.md \
    src/components/inputs/async-select.component.tsx \
    src/components/inputs/async-select.module.css \
    src/components/inputs/async-select.test.tsx \
    src/components/inputs/checkbox.module.css \
    src/components/inputs/file-dropzone.component.tsx \
    src/components/inputs/file-dropzone.module.css \
    src/components/inputs/file-dropzone.test.tsx \
    src/components/inputs/file-upload.component.tsx \
    src/components/inputs/file-upload.module.css \
    src/components/inputs/file-upload.test.tsx \
    src/components/inputs/multi-select.module.css \
    src/components/inputs/radio-group.module.css \
    src/components/inputs/search-input.module.css \
    src/components/inputs/select.component.tsx \
    src/components/inputs/select.module.css \
    src/components/inputs/select.types.ts \
    src/components/inputs/switch.module.css \
    src/components/inputs/text-area.component.tsx \
    src/components/inputs/text-area.module.css \
    src/components/inputs/text-area.test.tsx \
    tests/file-upload-standards.test.ts
# Stage only the CHANGELOG hunks for: IMP-0006, IMP-0007, IMP-0010, IMP-0015, IMP-0019, IMP-0034, IMP-0037
git add -p -- CHANGELOG.md
pnpm implementation:validate -- --staged
git commit \
  -m "feat(inputs): add TextArea and AsyncSelect and refine upload controls" \
  -m "Adiciona TextArea e AsyncSelect e refina os componentes de upload e seleção." \
  -m "Implementation: IMP-0019"
```

### NU10 — `feat(overlays): add DropdownMenu and standardize feedback overlays`

- Primary implementation record: `docs/implementation-plan/0020-dialog-composition-standard.md`
- Trailer: `Implementation: IMP-0020`
- CHANGELOG entries to stage: IMP-0003, IMP-0004, IMP-0016, IMP-0017, IMP-0020, IMP-0021, IMP-0051
- Files (31):

```text
docs/implementation-plan/0003-reusable-skeleton-loading-system.md
docs/implementation-plan/0004-responsive-page-header-and-controls.md
docs/implementation-plan/0016-modal-anchored-popover-layering.md
docs/implementation-plan/0017-application-splash-screen.md
docs/implementation-plan/0020-dialog-composition-standard.md
docs/implementation-plan/0021-dropdown-menu-component.md
docs/implementation-plan/0051-progress-bar-splash-measured-progress.md
src/components/feedback/empty-state.module.css
src/components/feedback/progress-bar.component.tsx
src/components/feedback/progress-bar.module.css
src/components/feedback/progress-bar.module.d.css.ts
src/components/feedback/skeleton-composition.component.tsx
src/components/feedback/skeleton-composition.module.css
src/components/feedback/spinner.module.css
src/components/feedback/splash-screen.component.tsx
src/components/feedback/splash-screen.module.css
src/components/feedback/splash-screen.test.tsx
src/components/feedback/toast.module.css
src/components/overlays/alert-dialog.component.tsx
src/components/overlays/alert-dialog.module.css
src/components/overlays/command-search.component.tsx
src/components/overlays/command-search.module.css
src/components/overlays/dialog.component.tsx
src/components/overlays/dialog.module.css
src/components/overlays/dialog.test.tsx
src/components/overlays/dropdown-menu.component.tsx
src/components/overlays/dropdown-menu.module.css
src/components/overlays/dropdown-menu.test.tsx
src/components/overlays/filter-popover.module.css
src/components/overlays/popover.component.tsx
src/components/overlays/popover.module.css
```

Staging and commit command (run from repository root):

```sh
git add -A -- \
    docs/implementation-plan/0003-reusable-skeleton-loading-system.md \
    docs/implementation-plan/0004-responsive-page-header-and-controls.md \
    docs/implementation-plan/0016-modal-anchored-popover-layering.md \
    docs/implementation-plan/0017-application-splash-screen.md \
    docs/implementation-plan/0020-dialog-composition-standard.md \
    docs/implementation-plan/0021-dropdown-menu-component.md \
    docs/implementation-plan/0051-progress-bar-splash-measured-progress.md \
    src/components/feedback/empty-state.module.css \
    src/components/feedback/progress-bar.component.tsx \
    src/components/feedback/progress-bar.module.css \
    src/components/feedback/progress-bar.module.d.css.ts \
    src/components/feedback/skeleton-composition.component.tsx \
    src/components/feedback/skeleton-composition.module.css \
    src/components/feedback/spinner.module.css \
    src/components/feedback/splash-screen.component.tsx \
    src/components/feedback/splash-screen.module.css \
    src/components/feedback/splash-screen.test.tsx \
    src/components/feedback/toast.module.css \
    src/components/overlays/alert-dialog.component.tsx \
    src/components/overlays/alert-dialog.module.css \
    src/components/overlays/command-search.component.tsx \
    src/components/overlays/command-search.module.css \
    src/components/overlays/dialog.component.tsx \
    src/components/overlays/dialog.module.css \
    src/components/overlays/dialog.test.tsx \
    src/components/overlays/dropdown-menu.component.tsx \
    src/components/overlays/dropdown-menu.module.css \
    src/components/overlays/dropdown-menu.test.tsx \
    src/components/overlays/filter-popover.module.css \
    src/components/overlays/popover.component.tsx \
    src/components/overlays/popover.module.css
# Stage only the CHANGELOG hunks for: IMP-0003, IMP-0004, IMP-0016, IMP-0017, IMP-0020, IMP-0021, IMP-0051
git add -p -- CHANGELOG.md
pnpm implementation:validate -- --staged
git commit \
  -m "feat(overlays): add DropdownMenu and standardize feedback overlays" \
  -m "Padroniza Dialog, Popover e DropdownMenu e adiciona SplashScreen e ProgressBar confiáveis." \
  -m "Implementation: IMP-0020"
```

### NU11 — `feat(data-display): align tables pagination and filter primitives`

- Primary implementation record: `docs/implementation-plan/0025-table-column-alignment.md`
- Trailer: `Implementation: IMP-0025`
- CHANGELOG entries to stage: IMP-0005, IMP-0011, IMP-0013, IMP-0025, IMP-0026
- Files (16):

```text
docs/implementation-plan/0005-controlled-data-table-and-filter-primitives.md
docs/implementation-plan/0011-responsive-spacing-and-overflow.md
docs/implementation-plan/0013-responsive-pagination.md
docs/implementation-plan/0025-table-column-alignment.md
docs/implementation-plan/0026-pagination-footer-spacing.md
src/components/data-display/badge.module.css
src/components/data-display/card.module.css
src/components/data-display/components.test.tsx
src/components/data-display/data-table-layout.ts
src/components/data-display/data-table.component.tsx
src/components/data-display/data-table.module.css
src/components/data-display/data-table.test.tsx
src/components/data-display/filter-chip.module.css
src/components/data-display/pagination.component.tsx
src/components/data-display/pagination.module.css
src/components/data-display/pagination.test.tsx
```

Staging and commit command (run from repository root):

```sh
git add -A -- \
    docs/implementation-plan/0005-controlled-data-table-and-filter-primitives.md \
    docs/implementation-plan/0011-responsive-spacing-and-overflow.md \
    docs/implementation-plan/0013-responsive-pagination.md \
    docs/implementation-plan/0025-table-column-alignment.md \
    docs/implementation-plan/0026-pagination-footer-spacing.md \
    src/components/data-display/badge.module.css \
    src/components/data-display/card.module.css \
    src/components/data-display/components.test.tsx \
    src/components/data-display/data-table-layout.ts \
    src/components/data-display/data-table.component.tsx \
    src/components/data-display/data-table.module.css \
    src/components/data-display/data-table.test.tsx \
    src/components/data-display/filter-chip.module.css \
    src/components/data-display/pagination.component.tsx \
    src/components/data-display/pagination.module.css \
    src/components/data-display/pagination.test.tsx
# Stage only the CHANGELOG hunks for: IMP-0005, IMP-0011, IMP-0013, IMP-0025, IMP-0026
git add -p -- CHANGELOG.md
pnpm implementation:validate -- --staged
git commit \
  -m "feat(data-display): align tables pagination and filter primitives" \
  -m "Alinha tabelas, paginação, filtros e cartões sob uma única configuração de alinhamento." \
  -m "Implementation: IMP-0025"
```

### NU12 — `feat(showcase): rebuild routed documentation application`

- Primary implementation record: `docs/implementation-plan/0038-route-based-documentation-architecture.md`
- Trailer: `Implementation: IMP-0038`
- CHANGELOG entries to stage: IMP-0022, IMP-0038, IMP-0039, IMP-0040, IMP-0041, IMP-0042, IMP-0043, IMP-0044, IMP-0045, IMP-0046, IMP-0060, IMP-0068
- Files (67):

```text
docs/implementation-plan/0022-documentation-showcase-layout.md
docs/implementation-plan/0038-route-based-documentation-architecture.md
docs/implementation-plan/0039-persistent-documentation-sidebar.md
docs/implementation-plan/0040-documentation-visual-hierarchy.md
docs/implementation-plan/0041-code-presentation-system.md
docs/implementation-plan/0042-standardized-component-documentation-template.md
docs/implementation-plan/0043-on-this-page-navigation.md
docs/implementation-plan/0044-shared-playground-architecture.md
docs/implementation-plan/0045-global-documentation-search.md
docs/implementation-plan/0046-api-reference-tables.md
docs/implementation-plan/0060-storybook-sidebar-header-positioning.md
docs/implementation-plan/0068-showcase-documentation-application-isolation.md
showcase/index.html
showcase/src/adapters/code-highlighter-adapter.ts
showcase/src/documentation/actions.tsx
showcase/src/documentation/api-property-table.tsx
showcase/src/documentation/code-block.tsx
showcase/src/documentation/component-doc-view.tsx
showcase/src/documentation/component-playground.tsx
showcase/src/documentation/composition-guide.tsx
showcase/src/documentation/data-display.tsx
showcase/src/documentation/documentation-model.test.ts
showcase/src/documentation/documentation-model.ts
showcase/src/documentation/documentation-search-index.ts
showcase/src/documentation/documentation-search.tsx
showcase/src/documentation/documentation-sections.ts
showcase/src/documentation/documentation.css
showcase/src/documentation/feedback.tsx
showcase/src/documentation/foundations.tsx
showcase/src/documentation/guide-pages.tsx
showcase/src/documentation/inputs.tsx
showcase/src/documentation/layout.tsx
showcase/src/documentation/motion.tsx
showcase/src/documentation/on-this-page.tsx
showcase/src/documentation/outline.ts
showcase/src/documentation/overlays.tsx
showcase/src/documentation/registry.ts
showcase/src/documentation/story-examples.ts
showcase/src/generated/component-reference.ts
showcase/src/main.tsx
showcase/src/routing.test.ts
showcase/src/routing.ts
showcase/src/showcase.css
showcase/src/showcase.test.tsx
showcase/src/showcase.tsx
showcase/src/stories.tsx
showcase/vite.config.ts
src/showcase/showcase.css
src/showcase/showcase.test.tsx
src/showcase/showcase.tsx
src/showcase/stories.tsx
storybook/index.html
storybook/main.tsx
storybook/public/branding/nex-ui-logo-horizontal-dark.svg
storybook/public/branding/nex-ui-logo-horizontal-light.svg
storybook/public/branding/nex-ui-logo-stacked-dark.svg
storybook/public/branding/nex-ui-logo-stacked-light.svg
storybook/public/branding/nex-ui-symbol-dark.svg
storybook/public/branding/nex-ui-symbol-light.svg
tests/api-property-table.test.tsx
tests/component-documentation-template.test.tsx
tests/documentation-outline.test.ts
tests/documentation-search-index.test.ts
tests/documentation-search.test.tsx
tests/documentation-typography.test.ts
tests/on-this-page.test.tsx
vite.storybook.config.ts
```

Staging and commit command (run from repository root):

```sh
git add -A -- \
    docs/implementation-plan/0022-documentation-showcase-layout.md \
    docs/implementation-plan/0038-route-based-documentation-architecture.md \
    docs/implementation-plan/0039-persistent-documentation-sidebar.md \
    docs/implementation-plan/0040-documentation-visual-hierarchy.md \
    docs/implementation-plan/0041-code-presentation-system.md \
    docs/implementation-plan/0042-standardized-component-documentation-template.md \
    docs/implementation-plan/0043-on-this-page-navigation.md \
    docs/implementation-plan/0044-shared-playground-architecture.md \
    docs/implementation-plan/0045-global-documentation-search.md \
    docs/implementation-plan/0046-api-reference-tables.md \
    docs/implementation-plan/0060-storybook-sidebar-header-positioning.md \
    docs/implementation-plan/0068-showcase-documentation-application-isolation.md \
    showcase/index.html \
    showcase/src/adapters/code-highlighter-adapter.ts \
    showcase/src/documentation/actions.tsx \
    showcase/src/documentation/api-property-table.tsx \
    showcase/src/documentation/code-block.tsx \
    showcase/src/documentation/component-doc-view.tsx \
    showcase/src/documentation/component-playground.tsx \
    showcase/src/documentation/composition-guide.tsx \
    showcase/src/documentation/data-display.tsx \
    showcase/src/documentation/documentation-model.test.ts \
    showcase/src/documentation/documentation-model.ts \
    showcase/src/documentation/documentation-search-index.ts \
    showcase/src/documentation/documentation-search.tsx \
    showcase/src/documentation/documentation-sections.ts \
    showcase/src/documentation/documentation.css \
    showcase/src/documentation/feedback.tsx \
    showcase/src/documentation/foundations.tsx \
    showcase/src/documentation/guide-pages.tsx \
    showcase/src/documentation/inputs.tsx \
    showcase/src/documentation/layout.tsx \
    showcase/src/documentation/motion.tsx \
    showcase/src/documentation/on-this-page.tsx \
    showcase/src/documentation/outline.ts \
    showcase/src/documentation/overlays.tsx \
    showcase/src/documentation/registry.ts \
    showcase/src/documentation/story-examples.ts \
    showcase/src/generated/component-reference.ts \
    showcase/src/main.tsx \
    showcase/src/routing.test.ts \
    showcase/src/routing.ts \
    showcase/src/showcase.css \
    showcase/src/showcase.test.tsx \
    showcase/src/showcase.tsx \
    showcase/src/stories.tsx \
    showcase/vite.config.ts \
    src/showcase/showcase.css \
    src/showcase/showcase.test.tsx \
    src/showcase/showcase.tsx \
    src/showcase/stories.tsx \
    storybook/index.html \
    storybook/main.tsx \
    storybook/public/branding/nex-ui-logo-horizontal-dark.svg \
    storybook/public/branding/nex-ui-logo-horizontal-light.svg \
    storybook/public/branding/nex-ui-logo-stacked-dark.svg \
    storybook/public/branding/nex-ui-logo-stacked-light.svg \
    storybook/public/branding/nex-ui-symbol-dark.svg \
    storybook/public/branding/nex-ui-symbol-light.svg \
    tests/api-property-table.test.tsx \
    tests/component-documentation-template.test.tsx \
    tests/documentation-outline.test.ts \
    tests/documentation-search-index.test.ts \
    tests/documentation-search.test.tsx \
    tests/documentation-typography.test.ts \
    tests/on-this-page.test.tsx \
    vite.storybook.config.ts
# Stage only the CHANGELOG hunks for: IMP-0022, IMP-0038, IMP-0039, IMP-0040, IMP-0041, IMP-0042, IMP-0043, IMP-0044, IMP-0045, IMP-0046, IMP-0060, IMP-0068
git add -p -- CHANGELOG.md
pnpm implementation:validate -- --staged
git commit \
  -m "feat(showcase): rebuild routed documentation application" \
  -m "Reconstrói o showcase em rotas, busca global, playground, código, outline e
documentação por componente." \
  -m "Implementation: IMP-0038"
```

### NU13 — `docs(readme): adopt branding and refresh documentation screenshots`

- Primary implementation record: `docs/implementation-plan/0073-professional-readme-and-visual-documentation-redesign.md`
- Trailer: `Implementation: IMP-0073`
- CHANGELOG entries to stage: IMP-0048, IMP-0049, IMP-0050, IMP-0071, IMP-0073
- Files (36):

```text
README.md
docs/design/DOCUMENTATION_DESIGN.md
docs/engineering/DOCUMENTATION_STANDARDS.md
docs/engineering/SCREENSHOT_GENERATION.md
docs/implementation-plan/0048-readme-redesign.md
docs/implementation-plan/0049-readme-screenshots-update.md
docs/implementation-plan/0050-readme-documentation-standards.md
docs/implementation-plan/0071-professional-branding-and-readme-redesign.md
docs/implementation-plan/0073-professional-readme-and-visual-documentation-redesign.md
docs/screenshots/nex-ui-dark-desktop.png
docs/screenshots/nex-ui-dark-mobile.png
docs/screenshots/nex-ui-light-desktop.png
docs/screenshots/nex-ui-light-mobile.png
docs/screenshots/readme/component-collection-dark-desktop.webp
docs/screenshots/readme/component-collection-light-desktop.webp
docs/screenshots/readme/component-documentation-dark-desktop.webp
docs/screenshots/readme/component-documentation-light-desktop.webp
docs/screenshots/readme/data-table-dark-desktop.webp
docs/screenshots/readme/data-table-light-desktop.webp
docs/screenshots/readme/design-tokens-dark-desktop.webp
docs/screenshots/readme/design-tokens-light-desktop.webp
docs/screenshots/readme/dropdown-menu-dark-desktop.webp
docs/screenshots/readme/dropdown-menu-light-desktop.webp
docs/screenshots/readme/playground-api-dark-desktop.webp
docs/screenshots/readme/playground-api-light-desktop.webp
docs/screenshots/readme/responsive-dark-mobile.webp
docs/screenshots/readme/responsive-light-mobile.webp
docs/screenshots/readme/showcase-overview-dark-desktop.webp
docs/screenshots/readme/showcase-overview-light-desktop.webp
docs/screenshots/readme/skeleton-dark-desktop.webp
docs/screenshots/readme/skeleton-light-desktop.webp
showcase/public/branding/nex-ui-icon-dark.svg
showcase/public/branding/nex-ui-icon-light.svg
showcase/public/branding/nex-ui-logo-dark.svg
showcase/public/branding/nex-ui-logo-light.svg
tests/readme.test.ts
```

Staging and commit command (run from repository root):

```sh
git add -A -- \
    README.md \
    docs/design/DOCUMENTATION_DESIGN.md \
    docs/engineering/DOCUMENTATION_STANDARDS.md \
    docs/engineering/SCREENSHOT_GENERATION.md \
    docs/implementation-plan/0048-readme-redesign.md \
    docs/implementation-plan/0049-readme-screenshots-update.md \
    docs/implementation-plan/0050-readme-documentation-standards.md \
    docs/implementation-plan/0071-professional-branding-and-readme-redesign.md \
    docs/implementation-plan/0073-professional-readme-and-visual-documentation-redesign.md \
    docs/screenshots/nex-ui-dark-desktop.png \
    docs/screenshots/nex-ui-dark-mobile.png \
    docs/screenshots/nex-ui-light-desktop.png \
    docs/screenshots/nex-ui-light-mobile.png \
    docs/screenshots/readme/component-collection-dark-desktop.webp \
    docs/screenshots/readme/component-collection-light-desktop.webp \
    docs/screenshots/readme/component-documentation-dark-desktop.webp \
    docs/screenshots/readme/component-documentation-light-desktop.webp \
    docs/screenshots/readme/data-table-dark-desktop.webp \
    docs/screenshots/readme/data-table-light-desktop.webp \
    docs/screenshots/readme/design-tokens-dark-desktop.webp \
    docs/screenshots/readme/design-tokens-light-desktop.webp \
    docs/screenshots/readme/dropdown-menu-dark-desktop.webp \
    docs/screenshots/readme/dropdown-menu-light-desktop.webp \
    docs/screenshots/readme/playground-api-dark-desktop.webp \
    docs/screenshots/readme/playground-api-light-desktop.webp \
    docs/screenshots/readme/responsive-dark-mobile.webp \
    docs/screenshots/readme/responsive-light-mobile.webp \
    docs/screenshots/readme/showcase-overview-dark-desktop.webp \
    docs/screenshots/readme/showcase-overview-light-desktop.webp \
    docs/screenshots/readme/skeleton-dark-desktop.webp \
    docs/screenshots/readme/skeleton-light-desktop.webp \
    showcase/public/branding/nex-ui-icon-dark.svg \
    showcase/public/branding/nex-ui-icon-light.svg \
    showcase/public/branding/nex-ui-logo-dark.svg \
    showcase/public/branding/nex-ui-logo-light.svg \
    tests/readme.test.ts
# Stage only the CHANGELOG hunks for: IMP-0048, IMP-0049, IMP-0050, IMP-0071, IMP-0073
git add -p -- CHANGELOG.md
pnpm implementation:validate -- --staged
git commit \
  -m "docs(readme): adopt branding and refresh documentation screenshots" \
  -m "Adota branding e padrões de README com capturas atualizadas do showcase." \
  -m "Implementation: IMP-0073"
```

### NU14 — `test(audit): cover component quality and documentation regressions`

- Primary implementation record: `docs/implementation-plan/0082-unit-test-quality-and-coverage-audit.md`
- Trailer: `Implementation: IMP-0082`
- CHANGELOG entries to stage: IMP-0078, IMP-0079, IMP-0080, IMP-0081, IMP-0082, IMP-0083, IMP-0086
- Files (7):

```text
docs/implementation-plan/0078-complete-component-quality-audit.md
docs/implementation-plan/0079-visual-identity-and-ui-ux-quality-audit.md
docs/implementation-plan/0080-responsive-layout-audit.md
docs/implementation-plan/0081-async-feedback-and-motion-audit.md
docs/implementation-plan/0082-unit-test-quality-and-coverage-audit.md
docs/implementation-plan/0083-final-comprehensive-readiness-validation.md
docs/implementation-plan/0086-complete-visual-readiness-validation.md
```

Staging and commit command (run from repository root):

```sh
git add -A -- \
    docs/implementation-plan/0078-complete-component-quality-audit.md \
    docs/implementation-plan/0079-visual-identity-and-ui-ux-quality-audit.md \
    docs/implementation-plan/0080-responsive-layout-audit.md \
    docs/implementation-plan/0081-async-feedback-and-motion-audit.md \
    docs/implementation-plan/0082-unit-test-quality-and-coverage-audit.md \
    docs/implementation-plan/0083-final-comprehensive-readiness-validation.md \
    docs/implementation-plan/0086-complete-visual-readiness-validation.md
# Stage only the CHANGELOG hunks for: IMP-0078, IMP-0079, IMP-0080, IMP-0081, IMP-0082, IMP-0083, IMP-0086
git add -p -- CHANGELOG.md
pnpm implementation:validate -- --staged
git commit \
  -m "test(audit): cover component quality and documentation regressions" \
  -m "Adiciona testes de auditoria de componentes, documentação, densidade e tipografia." \
  -m "Implementation: IMP-0082"
```

### NU15 — `perf(bundle): optimize library and showcase production bundles`

- Primary implementation record: `docs/implementation-plan/0087-javascript-bundle-performance-optimization.md`
- Trailer: `Implementation: IMP-0087`
- CHANGELOG entries to stage: IMP-0087, IMP-0088
- Files (3):

```text
docs/implementation-plan/0087-javascript-bundle-performance-optimization.md
docs/implementation-plan/0088-build-warning-remediation.md
vite.config.ts
```

Staging and commit command (run from repository root):

```sh
git add -A -- \
    docs/implementation-plan/0087-javascript-bundle-performance-optimization.md \
    docs/implementation-plan/0088-build-warning-remediation.md \
    vite.config.ts
# Stage only the CHANGELOG hunks for: IMP-0087, IMP-0088
git add -p -- CHANGELOG.md
pnpm implementation:validate -- --staged
git commit \
  -m "perf(bundle): optimize library and showcase production bundles" \
  -m "Externaliza dependências declaradas e separa vendors estáveis do showcase para reduzir chunks." \
  -m "Implementation: IMP-0087"
```

### NU16 — `docs(audit): reconcile historical implementation records`

- Primary implementation record: `docs/implementation-plan/0085-historical-implementation-plan-reconciliation.md`
- Trailer: `Implementation: IMP-0085`
- CHANGELOG entries to stage: IMP-0008, IMP-0009, IMP-0012, IMP-0014, IMP-0084, IMP-0085
- Files (6):

```text
docs/implementation-plan/0008-visual-consistency-and-dimension-stability.md
docs/implementation-plan/0009-consolidation-and-readiness-audit.md
docs/implementation-plan/0012-storybook-layout-and-alignment-audit.md
docs/implementation-plan/0014-complete-design-system-experience.md
docs/implementation-plan/0084-git-repository-state-recovery.md
docs/implementation-plan/0085-historical-implementation-plan-reconciliation.md
```

Staging and commit command (run from repository root):

```sh
git add -A -- \
    docs/implementation-plan/0008-visual-consistency-and-dimension-stability.md \
    docs/implementation-plan/0009-consolidation-and-readiness-audit.md \
    docs/implementation-plan/0012-storybook-layout-and-alignment-audit.md \
    docs/implementation-plan/0014-complete-design-system-experience.md \
    docs/implementation-plan/0084-git-repository-state-recovery.md \
    docs/implementation-plan/0085-historical-implementation-plan-reconciliation.md
# Stage only the CHANGELOG hunks for: IMP-0008, IMP-0009, IMP-0012, IMP-0014, IMP-0084, IMP-0085
git add -p -- CHANGELOG.md
pnpm implementation:validate -- --staged
git commit \
  -m "docs(audit): reconcile historical implementation records" \
  -m "Reconcilia registros históricos, estado Git e auditoria final com evidências atualizadas." \
  -m "Implementation: IMP-0085"
```

### NU17 — `docs(governance): record atomic commit recovery and final readiness`

- Primary implementation record: `docs/implementation-plan/0089-atomic-commit-recovery-and-final-readiness.md`
- Trailer: `Implementation: IMP-0089`
- CHANGELOG entries to stage: IMP-0089
- Files (1):

```text
docs/implementation-plan/0089-atomic-commit-recovery-and-final-readiness.md
```

Staging and commit command (run from repository root):

```sh
git add -A -- \
    docs/implementation-plan/0089-atomic-commit-recovery-and-final-readiness.md
# Stage only the CHANGELOG hunks for: IMP-0089
git add -p -- CHANGELOG.md
pnpm implementation:validate -- --staged
git commit \
  -m "docs(governance): record atomic commit recovery and final readiness" \
  -m "Documenta inventário de mudanças, plano de commits atômicos e verificação de prontidão." \
  -m "Implementation: IMP-0089"
```

## 17. Affected Files and Modules

All 325 status entries (329 pathnames including rename sources) across `.github/`, root configuration, `docs/`, `graphify-out/`, `packages/eslint-plugin-nex-ui/`, `scripts/`, `showcase/`, `src/` and `tests/`, plus this record. Every file appears exactly once in the commit file lists in section 16.

## 18. Public API and Contract Changes

None introduced by this record. The planned commits contain previously implemented public API additions (TextArea, DropdownMenu, AsyncSelect, SplashScreen, ProgressBar measured progress) already documented by their records.

## 19. Dependencies

No dependency changes by this record. The worktree includes already-prepared dependency metadata changes (`release-please`, `eslint-plugin-jsdoc`, `sugar-high`) owned by the release/tooling commits and reflected in `pnpm-lock.yaml`.

## 20. Data and State Changes

Index/history only when a human executes the plan. Current worktree content is preserved; no file content is discarded.

## 21. Security Considerations

No credentials are added. Release workflow changes use pinned action SHAs and least-privilege permissions as already implemented. Do not push or publish without authorization.

## 22. Performance Considerations

Commits NU15 contains the measured bundle optimization (library 206.83 kB to 123.17 kB; showcase main chunk 642.22 kB to 425.56 kB).

## 23. Accessibility Considerations

Component commits include the accessibility behavior and tests already implemented; no new accessibility changes.

## 24. Internationalization Considerations

Unaffected by this record; showcase/component documentation copy is already committed content.

## 25. Theme and UI/UX Considerations

Design-system commits (NU07, NU08, NU10, NU12) carry visual identity and component styling changes already validated in prior records; no new visual changes.

## 26. Error Handling

If `git add -p` produces a combined hunk, split it with `git add -e` rather than staging unrelated entries. If a hook fails, fix the staged snapshot; never bypass with `--no-verify`. If a file is missing from the index after reset, restore it from the backup patch.

## 27. Edge Cases

Partially staged files (`MM`, `AM`, `RM`) use the current worktree content as final. Deletions (old showcase/storybook files) and renames are included with `git add -A`. `CHANGELOG.md` spans every commit and requires per-commit hunk staging. Untracked audit records are new files added with their commits. `pnpm-lock.yaml` is owned by NU01.

## 28. Unit Testing Strategy

No new tests are introduced by this record. Every commit with source changes includes its existing unit tests; hooks run the full unit suite before each commit. After commit execution run `pnpm quality` and `pnpm lint:commits -- main HEAD`.

## 29. Actual Unit Test Results

Current worktree `pnpm quality` (2026-12-26) passes: 68 test files / 390 tests plus 11 README documentation tests; coverage statements 95.11%, branches 88.55%, functions 97.87%, lines 95.03%. `pnpm lint:commits` cannot validate the new history until commits exist.

## 30. Quality Gate Results

`pnpm quality` exit 0 in the current worktree on 2026-12-26: source comments, lint/governance, typecheck, styles, theme tokens, dependency-cruiser architecture, coverage tests (68 test files/390 tests; statements 95.11%, branches 88.55%, functions 97.87%, lines 95.03%), docs governance (including 11 README documentation tests), Prettier, showcase build (main 425.56 kB; react-vendor 142.26 kB), library build (`dist/index.js` 123.17 kB), `verify-package` (58 files, 79759 compressed bytes) and isolated `verify-consumer` all pass. `pnpm implementation:validate` and `pnpm implementation:validate -- --staged` pass for the current snapshots, including this record and CHANGELOG entry.

## 31. Migration and Compatibility

No API migration. Commit order preserves a valid repository state after each commit because records and CHANGELOG entries are committed together.

## 32. Rollback Strategy

Before execution keep the index backup patch and status file. To abort partially executed recovery, soft-reset to the original HEAD (`62455f4`) after preserving any created commits in a temporary branch; do not hard reset or clean.

## 33. Risks and Mitigations

Risk: losing staged versions when resetting the index -> mitigated by `git diff --cached --binary` backup before `git reset`. Risk: CHANGELOG hunk mis-staging -> validated by `pnpm implementation:validate -- --staged`. Risk: hook failure -> fix staged state, never bypass. Risk: pushing without authorization -> never push in this plan.

## 34. Known Limitations

Commits were not created and the worktree is not clean because runtime policy prohibits `git add`/`git commit`. Current feature branch has no upstream and is 1 behind / 3 ahead of `main`; no remote feature branch exists. Visual validation evidence for IMP-0086 and several historical IN_PROGRESS records remains incomplete for full readiness. `release-please-manifest.json` contains 0.1.0 while `package.json` is 0.13.0; this pre-existing release-baseline discrepancy must be resolved before the next release flow and is not changed by this recovery.

## 35. Implementation Deviations

No Git mutation was executed. The original plan to assign a separate graphify commit was consolidated into NU06 to keep the architecture tooling record in the same commit as the graph artifacts. Shared aggregate files were assigned to a single owning commit instead of hunk-splitting every one of them; `CHANGELOG.md` alone requires hunk staging.

## 36. Implementation Progress

2026-12-26: Inventoried all 325 paths; mapped records; designed 16 atomic commit groups; ran `pnpm quality` (exit 0) and staged snapshot validation; created and validated this record and CHANGELOG entry; documented exact staging/commit commands and pending human steps.

## 37. Related Resources

Git status/branch/ls-remote evidence; docs/engineering/IMPLEMENTATION_TRACEABILITY.md; commitlint.config.mjs; .husky hooks; pnpm quality logs; records IMP-0001 to IMP-0088.

## 38. Final Outcome

Recovery plan complete and validated, but execution pending: commits not created (runtime restriction), worktree not clean, feature branch not pushed and merge workflow not run. The project is not declared fully ready; quality gates pass and the path to atomic commits and merge is fully specified.

## 39. Validation Plan

Before execution: `pnpm install --frozen-lockfile --offline`, `pnpm implementation:validate`, `pnpm quality` (already green). For each proposed commit: verify `git diff --cached --stat` equals the listed files plus CHANGELOG entries, then `pnpm implementation:validate -- --staged`; commit with hooks enabled. After all commits: `git status --short` must be empty; `pnpm implementation:validate`, `pnpm quality`, `pnpm lint:commits -- main HEAD`, and `git log --oneline main..HEAD` must pass. Merge workflow only after explicit authorization and ruleset-compatible PR squash merge; verify `main` equals `origin/main` after fetch. Acceptance: all commands succeed, no hook bypass, no unintended files in commits, CHANGELOG/record consistency holds at each commit.

## 41. Current delta handoff — 2026-12-27 (authoritative append)

This section completes the recovery handoff for the current worktree. Execute the existing base groups `NU01–NU17 (16 actual commit groups; NU03 merged into NU06)` first (using their exact file lists and CHANGELOG entry staging instructions), then execute these delta groups in the listed order. Together they assign every current status path exactly once; the delta path set was script-verified against `git status --porcelain=v1 -z` minus the base plan path list, excluding `CHANGELOG.md` which is staged per entry.

**Preserve existing work:** before executing anything, back up the current index as described in the base recovery procedure (`git diff --cached > ../{repo}-index-backup.patch`), then perform the documented mixed reset only if you accept rebuilding the index from the backed-up state. Never run `git add .`; use only the exact `git add -A --` lists below, then stage only the listed CHANGELOG entry IDs with `git add -p -- {changelog}` (or `git add -e` when one hunk mixes several entries). Hooks remain enabled.

**Per-commit gate (run from the repository root):**

```sh
pnpm -C nex-ui implementation:validate -- --staged
# Then run the displayed git commit command.
```

### NU18 — `docs(governance): enforce mandatory implementation quality gates`

- Primary implementation record: `docs/implementation-plan/0090-mandatory-implementation-quality-gates.md` (trailer `Implementation: IMP-0090`).
- CHANGELOG entries to stage in this commit: `IMP-0090`.
- Exact files:

```text
.github/AGENTS.md
docs/engineering/IMPLEMENTATION_WORKFLOW.md
docs/implementation-plan/0090-mandatory-implementation-quality-gates.md
```

Staging and commit command (run from repository root):

```sh
git add -A -- \
  .github/AGENTS.md \
  docs/engineering/IMPLEMENTATION_WORKFLOW.md \
  docs/implementation-plan/0090-mandatory-implementation-quality-gates.md
git add -p -- CHANGELOG.md
git commit \
  -m "docs(governance): enforce mandatory implementation quality gates" \
  -m "Document the mandatory implementation workflow and quality expectations for every change, and link the IMP-0090 record to its changelog entry." \
  -m "Implementation: IMP-0090"
```

### NU19 — `build(validation): add content-aware validation cache keys`

- Primary implementation record: `docs/implementation-plan/0091-incremental-validation-and-cache-optimization.md` (trailer `Implementation: IMP-0091`).
- CHANGELOG entries to stage in this commit: `IMP-0091`.
- Exact files:

```text
scripts/shared/validation-cache.mjs
scripts/validation-cache.test.mjs
docs/implementation-plan/0091-incremental-validation-and-cache-optimization.md
```

Staging and commit command (run from repository root):

```sh
git add -A -- \
  scripts/shared/validation-cache.mjs \
  scripts/validation-cache.test.mjs \
  docs/implementation-plan/0091-incremental-validation-and-cache-optimization.md
git add -p -- CHANGELOG.md
git commit \
  -m "build(validation): add content-aware validation cache keys" \
  -m "Add cache-key helpers and tests for eslint, prettier, stylelint and vitest cache locations with deterministic invalidation." \
  -m "Implementation: IMP-0091"
```

### NU20 — `feat(validation): add graph-backed affected module validation`

- Primary implementation record: `docs/implementation-plan/0092-affected-module-validation.md` (trailer `Implementation: IMP-0092`).
- CHANGELOG entries to stage in this commit: `IMP-0092`.
- Exact files:

```text
scripts/shared/affected-module-validation.mjs
scripts/affected-validation.test.mjs
docs/implementation-plan/0092-affected-module-validation.md
```

Staging and commit command (run from repository root):

```sh
git add -A -- \
  scripts/shared/affected-module-validation.mjs \
  scripts/affected-validation.test.mjs \
  docs/implementation-plan/0092-affected-module-validation.md
git add -p -- CHANGELOG.md
git commit \
  -m "feat(validation): add graph-backed affected module validation" \
  -m "Add affected module detection and CLI modes with comprehensive fallback, plus unit tests and IMP-0092 documentation." \
  -m "Implementation: IMP-0092"
```

### NU21 — `chore(quality): standardize canonical and affected validation commands`

- Primary implementation record: `docs/implementation-plan/0093-standardized-quality-commands.md` (trailer `Implementation: IMP-0093`).
- CHANGELOG entries to stage in this commit: `IMP-0093`.
- Exact files:

```text
.husky/pre-commit
docs/implementation-plan/0093-standardized-quality-commands.md
```

Staging and commit command (run from repository root):

```sh
git add -A -- \
  .husky/pre-commit \
  docs/implementation-plan/0093-standardized-quality-commands.md
git add -p -- CHANGELOG.md
git commit \
  -m "chore(quality): standardize canonical and affected validation commands" \
  -m "Route local quality commands through the affected-validation implementation and update pre-commit behavior and documentation." \
  -m "Implementation: IMP-0093"
```

### NU22 — `ci(pages): deploy production showcase to GitHub Pages`

- Primary implementation record: `docs/implementation-plan/0094-automated-showcase-github-pages-deployment.md` (trailer `Implementation: IMP-0094`).
- CHANGELOG entries to stage in this commit: `IMP-0094`.
- Exact files:

```text
.github/workflows/pages.yml
docs/distribution/SHOWCASE_DEPLOYMENT.md
docs/implementation-plan/0094-automated-showcase-github-pages-deployment.md
```

Staging and commit command (run from repository root):

```sh
git add -A -- \
  .github/workflows/pages.yml \
  docs/distribution/SHOWCASE_DEPLOYMENT.md \
  docs/implementation-plan/0094-automated-showcase-github-pages-deployment.md
git add -p -- CHANGELOG.md
git commit \
  -m "ci(pages): deploy production showcase to GitHub Pages" \
  -m "Add main-only validated Pages workflow, production base routing, deployment documentation and IMP-0094 evidence." \
  -m "Implementation: IMP-0094"
```

### NU23 — `fix(overlays): bound dropdown positioning to viewport space`

- Primary implementation record: `docs/implementation-plan/0095-intelligent-dropdown-positioning.md` (trailer `Implementation: IMP-0095`).
- CHANGELOG entries to stage in this commit: `IMP-0095`.
- Exact files:

```text
src/components/inputs/dropdown-positioning.test.tsx
src/components/inputs/multi-select.component.tsx
src/components/overlays/filter-popover.component.tsx
src/components/overlays/floating-positioning.test.tsx
docs/implementation-plan/0095-intelligent-dropdown-positioning.md
```

Staging and commit command (run from repository root):

```sh
git add -A -- \
  src/components/inputs/dropdown-positioning.test.tsx \
  src/components/inputs/multi-select.component.tsx \
  src/components/overlays/filter-popover.component.tsx \
  src/components/overlays/floating-positioning.test.tsx \
  docs/implementation-plan/0095-intelligent-dropdown-positioning.md
git add -p -- CHANGELOG.md
git commit \
  -m "fix(overlays): bound dropdown positioning to viewport space" \
  -m "Improve shared Floating UI sizing, flip and visual-viewport handling, and constrain select, multi-select, command-search and filter popover layouts." \
  -m "Implementation: IMP-0095"
```

### NU24 — `docs(governance): record atomic commit recovery and final readiness`

- Primary implementation record: `docs/implementation-plan/0096-atomic-commit-recovery-and-final-readiness.md` (trailer `Implementation: IMP-0096`).
- CHANGELOG entries to stage in this commit: `IMP-0096`.
- Exact files:

```text
docs/implementation-plan/0096-atomic-commit-recovery-and-final-readiness.md
```

Staging and commit command (run from repository root):

```sh
git add -A -- \
  docs/implementation-plan/0096-atomic-commit-recovery-and-final-readiness.md
git add -p -- CHANGELOG.md
git commit \
  -m "docs(governance): record atomic commit recovery and final readiness" \
  -m "Add the recovery record, validation evidence and exact human commit handoff for the remaining Nex UI worktree changes." \
  -m "Implementation: IMP-0096"
```

### Post-delta verification

After the final delta commit, verify clean trees, branch/upstream state and rerun the complete canonical pipeline in both repositories:

```sh
cd nex-ui
git status --short
git branch -vv
git rev-parse --abbrev-ref --symbolic-full-name @{u}
pnpm implementation:validate
pnpm quality
cd ../nex-sign-vault/frontend
git status --short
# Repeat the branch/upstream checks from the repository root; do not push without authorization.
pnpm implementation:validate
pnpm quality
```

External blockers remain: runtime policy prohibits `git add`/`git commit` in this session, so no commits were created and worktrees remain dirty. NexSignVault remote baseline (`main`/upstream) remains unresolved per IMP-0078/IMP-0083. Manual visual evidence requirements remain tracked by the corresponding implementation records and must be recorded before claiming full readiness.

## 42. Consolidation execution audit — 2026-12-27

- **State before human execution:** branch `feat/complete-design-system-experience`, HEAD `62455f419ba2ce90b896f40237db5dc42dfa5ae9`, remote `origin` = `git@github.com:NexGlobalOrg/nex-ui.git`, no upstream configured; 347 porcelain status entries (327 staged, 43 unstaged-modified paths, 16 untracked paths).
- **Recovery backup:** staged/unstaged patches, untracked archive and status snapshot saved outside the repository at `/Users/gabrielflores/Documents/projects/production/nex-workspace-consolidation-backup-20261227-093802/nex-ui/`; patches stat-checked (327 staged file entries / 43 unstaged file entries), untracked archive verified (16 entries).
- **Ownership verification:** parsed all 23 `git add -A --` groups in this plan (NU01–NU17 base, NU18–NU24 delta): 349 unique pathnames cover 349 status pathnames exactly once; only `CHANGELOG.md` is intentionally staged per entry with `git add -p`; no duplicate or unassigned paths.
- **Quality evidence (current worktree):** `pnpm quality` exit 0; 72 test files / 415 tests passed; coverage 94.84% statements, 88.33% branches, 97.89% functions, 94.89% lines; lint, typecheck, docs/design/readme, formatting, showcase build, package build, `package:verify` and `verify:consumer` passed. `pnpm implementation:validate` exit 0 for records and changelog.
- **Commit status:** no commits created; runtime policy prohibits `git add`/`git commit`. Working tree remains dirty and branch has no upstream; do not claim clean-tree, merge or release readiness.
- **IN_PROGRESS record audit:** `IMP-0008`, `IMP-0017`, `IMP-0074`–`IMP-0082`, `IMP-0086` have partial implementation/unit coverage but outstanding manual visual/audit matrices → **IN_PROGRESS**; `IMP-0089` and `IMP-0096` → **BLOCKED** on human commit execution/merge baseline; `IMP-0090`–`IMP-0093` implementation and current quality evidence exist but original timing/targeted-command evidence and record closure remain incomplete → **IN_PROGRESS**; `IMP-0094` local workflow/build/tests pass but public Pages deployment/manual verification remains → **IN_PROGRESS**; `IMP-0095` focused tests/full quality pass but manual desktop/mobile visual verification remains → **IN_PROGRESS**. No record is marked COMPLETE solely to clear backlog.
- **Unresolved gaps:** manual browser visual validation (desktop/tablet/mobile, light/dark/system, overlays/dropdowns, loading/empty/error states) remains unverified; human atomic commits and post-commit clean-tree/upstream/quality checks remain pending; no push, merge, deployment or publication performed.
