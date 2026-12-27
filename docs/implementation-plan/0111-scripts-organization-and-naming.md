---
id: IMP-0111
title: "Scripts organization and naming"
repository: nex-ui
area: "quality-tooling"
type: "tooling"
status: COMPLETED
created: 2026-12-27
updated: 2026-12-27
completed: 2026-12-27
related_implementations: ["IMP-0108"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0111 — Scripts organization and naming

## 1. Executive Summary

Reorganized the flat `scripts/` directory into responsibility subdirectories
with action-oriented kebab-case names and migrated every reference. No
behaviour changed: `pnpm quality` passes with every existing command name.

## 2. Background and Context

Before this change 32 executable scripts and their tests lived in the
`scripts/` root with `check-`, `verify-`, and bare names.

## 3. Problem Statement

A flat directory with mixed prefixes hid ownership and made discoverability
and naming inconsistent with the repository's action-oriented conventions.

## 4. Motivation

Grouping by responsibility and naming by action improves discoverability
without changing behaviour.

## 5. Objectives

Move every script into a responsibility directory, rename with action
prefixes, migrate references, update agent instructions, and validate.

## 6. Non-Objectives

Do not change any validation behaviour, command name, threshold, or test
expectation beyond paths.

## 7. Requirements

Only `AGENTS.md` and subdirectories live in `scripts/`; names use lowercase
kebab-case with action prefixes; unit tests stay beside their implementation;
repository paths resolve two levels above the script file.

## 8. Acceptance Criteria

Every script is organized and referenced correctly; `pnpm quality` passes;
agent instructions describe the standard.

## 9. Existing Implementation Analysis

`scripts/` held 35 files; `docs/implementation-plan` historical link targets
pointed to old script paths; three scripts resolved the package root with
`new URL("../", import.meta.url)`.

## 10. Impact Analysis

`scripts/**`, `package.json` scripts, `.husky`, workflows, Vitest/TypeScript
aliases, living documentation, skills, historical plan links, `AGENTS.md`,
`CHANGELOG.md`, and this record.

## 11. Architecture and Design

Directories: `build`, `design`, `documentation`, `governance`, `package`,
`release`, `shared`. Renames: `clean-build.mjs` →
`build/clean-build-artifacts.mjs`, `verify-package.mjs` →
`package/validate-package-distribution.mjs`, `verify-consumer.mjs` →
`package/verify-isolated-package-consumer.mjs`, `check-governance.mjs` →
`governance/validate-repository-governance.mjs`,
`implementation-governance.mjs` →
`governance/validate-implementation-records.mjs`, `check-workflows.mjs` →
`governance/validate-workflow-policy.mjs`, `release-orchestrator.mjs` →
`release/orchestrate-release.mjs`, `check-release-metadata.mjs` →
`release/validate-release-metadata.mjs`, `check-source-comments.mjs` →
`documentation/validate-source-comments.mjs`,
`check-component-documentation.mjs` →
`documentation/validate-component-documentation.mjs`,
`check-design-governance.mjs` →
`documentation/validate-design-governance.mjs`,
`check-documentation-design.mjs` →
`documentation/validate-documentation-design.mjs`,
`verify-showcase-artifact.mjs` → `documentation/verify-showcase-artifact.mjs`,
`check-theme-tokens.mjs` → `design/validate-theme-tokens.mjs`,
`affected-validation.mjs` → `shared/affected-module-validation.mjs`,
`validation-cache.mjs` → `shared/validation-cache.mjs`,
`rewrite-package-declarations.mjs` → `package/rewrite-package-declarations.mjs`.

## 12. Alternatives Considered

Partial reorganization was rejected because it would keep overlapping flat
paths.

## 13. Technical Decisions

Paths resolve relative to the new depth; references were migrated
mechanically and validated by the canonical pipeline.

## 14. Implementation Strategy

Move with `git mv`, rewrite references, fix relative path depth, validate.

## 15. Atomic Commit Plan

One commit: `refactor(tooling): organize scripts by responsibility`.

## 16. Detailed Implementation

See section 11.

## 17. Affected Files and Modules

See section 10.

## 18. Public API and Contract Changes

None; canonical command names are unchanged.

## 19. Dependencies

None.

## 20. Data and State Changes

None.

## 21. Security Considerations

Unchanged.

## 22. Performance Considerations

Unchanged.

## 23. Accessibility Considerations

Not applicable.

## 24. Internationalization Considerations

None.

## 25. Theme and UI/UX Considerations

None.

## 26. Error Handling

Unchanged.

## 27. Edge Cases

Relative root resolution at the new depth; historical Markdown link targets.

## 28. Unit Testing Strategy

Every relocated test moved with its implementation and passes.

## 29. Actual Unit Test Results

`pnpm quality` ran the full suite from the new locations: 448 tests passed
plus the documentation test file with 11 tests.

## 30. Quality Gate Results

`pnpm quality` exited 0 after the reorganization: 76 test files, 448 tests,
coverage 94.84% statements, 88.33% branches, 97.89% functions, and 94.89%
lines; lint, architecture, typecheck, formatting, showcase build and
artifact verification, package build, package verification, and consumer
verification passed.

## 31. Migration and Compatibility

Command names are preserved; only file paths changed.

## 32. Rollback Strategy

Reverse the moves and reference replacements.

## 33. Risks and Mitigations

Risk: missed reference — mitigated by running the whole pipeline and the
Markdown link test.

## 34. Known Limitations

The validator enforces approved directories, kebab-case names, forbidden
generic names, configuration references, and orphaned scripts; it does not
enforce action prefixes because shared library modules legitimately keep noun
names.

## 35. Implementation Deviations

Enforcement was added by the follow-up commit recorded in this record rather
than a separate record.

## 36. Implementation Progress

2026-12-27: Scripts moved and renamed, references migrated, validation run.

2026-12-27: enforcement added as
`scripts/governance/validate-script-organization.mjs` (path rules, configuration
references, orphaned scripts) with six unit tests and wired into `pnpm lint`
and `lint:incremental`.

## 37. Related Resources

`scripts/AGENTS.md`, `package.json`, IMP-0108.

## 38. Final Outcome

Scripts are grouped by responsibility with action-oriented names and every
command still works.

## 39. Validation Plan

Run `pnpm quality`, `pnpm implementation:validate`, and the affected script
commands.

## 40. Mandatory Implementation Workflow

1. Read AGENTS and skills. 2. Scripts audited. 3. Record and changelog
   created. 4. Moves and renames applied. 5. References migrated. 6. Canonical
   pipeline run.
