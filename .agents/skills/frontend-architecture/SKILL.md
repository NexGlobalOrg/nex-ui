---
name: frontend-architecture
description: Maintain Nex UI package boundaries, module ownership, public exports, and dependency direction.
---

# Frontend architecture

## Activation

Use for package layout, module ownership, export maps, import changes, or
consumer/application boundary questions.

## Scope and ownership

Owns package layering, dependency direction, module isolation, imports, and public package boundaries. Does not own visual styling, test authoring, or release operations.

## Prerequisites

Read `docs/architecture/package-architecture.md`, `docs/architecture/component-architecture.md`, `docs/architecture/dependency-rules.md`, `docs/architecture/public-api.md`, `dependency-cruiser.cjs`, and relevant AGENTS.md files.

## Implementation

1. Read `AGENTS.md`, `docs/architecture/package-architecture.md`,
   `docs/architecture/component-architecture.md`, and
   `docs/architecture/dependency-rules.md`.
2. Trace the relevant imports from `src/index.ts` to source modules and check
   the component inventory before creating abstractions.
3. Keep generic UI, tokens, keyboard behavior, and adapter contracts in Nex UI.
   Keep domain models, records, product status mappings, API clients,
   translations, persistence, and workflows in the consuming application.
   Asynchronous state follows the
   [loading feedback contract](../../../docs/design/async-feedback.md).
   Showcase documentation stays route-based with per-component pages and one
   shared template per the [documentation design standards](../../../docs/design/documentation-design.md).
4. Route consumers through public package exports. Use `@/` for source imports.
   Preserve one-way dependencies and isolate vendor imports in an approved
   adapter.
5. Update dependency-cruiser, ESLint, package exports, docs, skills, tests, and
   Graphify together if a boundary changes.

## Prohibited patterns

Do not import product code into Nex UI, bypass package exports, introduce circular dependencies, add consumer-specific escape hatches, use vendor types across boundaries, or ignore dependency-cruiser findings.

## Related skills

`component-development`, `external-library-integration`, `quality-gate-integrity`, `source-code-documentation`.

## Validation

Run `pnpm lint:architecture`, `pnpm lint`, `pnpm typecheck`, `pnpm design:check`,
`pnpm docs:check`, relevant unit tests, and `pnpm build`. Verify the packed
consumer for public export changes; do not invoke browser/E2E suites.

Validation scripts: `scripts/governance/validate-repository-governance.mjs`, `scripts/shared/affected-module-validation.mjs`.
Configuration files: `dependency-cruiser.cjs`, `tsconfig.json`, `eslint.config.mjs`.
Regression tests: `scripts/shared/affected-module-validation.test.mjs`, `scripts/governance/validate-repository-governance.test.mjs`.

## Remediation

For a cycle or forbidden dependency, identify the ownership mistake and move
the responsibility to its correct layer. Do not ignore a path or add a
consumer-specific escape hatch. If no clean direction exists, report the
verified conflict and alternatives before expanding the API.

## Definition of done

No product dependency enters Nex UI; imports resolve through documented
boundaries; architecture tests and consumer verification pass; documentation
describes the actual graph.

## Evidence

Record boundary/import changes, `pnpm lint:architecture`, `pnpm lint`, `pnpm typecheck`, `pnpm build`, package verification when exports change, and documentation updates.
