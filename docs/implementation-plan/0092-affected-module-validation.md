---
id: IMP-0092
title: "Affected module validation"
repository: nex-ui
area: "validation-tooling"
type: "tooling"
status: IN_PROGRESS
created: 2026-12-27
updated: 2026-12-27
completed: null
related_implementations: []
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0092 — Affected module validation

## 1. Executive Summary

Add a reliable affected-module validation strategy that derives changed files from Git baseline, index, worktree, and untracked paths; expands affected modules through existing dependency graph capabilities; runs relevant ESLint, Stylelint, unit tests, type checking, and architecture checks; and falls back to comprehensive quality for configuration/tooling/public-API or uncertain cases.

## 2. Background and Context

Nex UI already have comprehensive canonical quality pipelines, cached lint/type/test support, dependency-cruiser architecture graphs, Vitest affected-test capabilities, and workspace package filtering. Current local validation does not derive a coherent affected module plan from all Git change sources and dependency relationships.

## 3. Problem Statement

Developers lack one reliable way to determine which modules, tests, lint targets, type checks, and architecture checks are affected by staged, unstaged, untracked, and branch-committed changes. Filename heuristics alone can miss shared dependency consumers or over/under-select validation.

## 4. Motivation

Affected validation reduces local feedback time while preserving comprehensive closure validation. Graph-based consumer expansion and conservative fallback protect shared dependencies, public APIs, and tooling changes.

## 5. Objectives

Collect changed paths from an appropriate Git baseline plus staged, unstaged, and untracked changes; classify affected modules using dependency-cruiser/Vitest workspace capabilities; execute relevant ESLint, Stylelint, unit tests, type checking, and architecture checks; fall back to comprehensive validation when uncertain; add unit tests for custom detection; document strategy and limitations; preserve mandatory comprehensive closure.

## 6. Non-Objectives

Do not weaken or skip mandatory comprehensive validation at closure, merge, or release. Do not introduce E2E/integration suites. Do not replace canonical lint/test/type/architecture tools. Do not rely on filenames alone for tests or shared consumers. Do not commit generated cache files.

## 7. Requirements

Account for modified, staged, unstaged, untracked implementation files, and baseline comparison. Include direct/transitive dependency consumers, shared packages, public APIs, design tokens, reusable components, and configuration/tooling/dependency changes. Use Vitest/dependency-cruiser/pnpm capabilities before custom code. Trigger comprehensive validation for lint/config/custom-rule/shared-tooling/dependency changes and uncertain detection. Add unit tests for custom detection logic. Keep quality pipeline mandatory.

## 8. Acceptance Criteria

An affected validation command exists and reports its changed-path source, affected modules/files, and fallback reason. Targeted runs execute relevant ESLint, Stylelint when applicable, affected unit tests, type checking, and architecture checks. Shared changes include consumers. Unsafe or uncertain changes trigger comprehensive validation. Unit tests cover baseline/change collection, comprehensive triggers, affected expansion, and fallback behavior. Documentation explains modes and limitations. Comprehensive quality passes unchanged.

## 9. Existing Implementation Analysis

Git status/diff can supply staged, unstaged, untracked, and committed changes. dependency-cruiser emits JSON module graphs for Nex UI and NSV, and has affected/focus options. Vitest exposes related/changed test selection and fs module cache. pnpm supports workspace package filters; NSV workspace package manifests define shared package dependencies. Existing lint, style, type, architecture, and quality scripts can be composed without changing thresholds.

## 10. Impact Analysis

Add affected-validation script(s) and unit tests, package scripts, documentation of modes/limitations, ignore coverage for affected caches if needed, implementation plan, and changelog. Existing canonical quality and component behavior remain unchanged.

## 11. Architecture and Design

Resolve baseline (`--base`, origin/main, main, HEAD fallback) and collect all changed path sources with a Set. Detect comprehensive triggers first (lint/style/ts/tooling configs, custom lint tools, dependency manifests/lockfiles, shared tooling, public API/design tokens, unsupported paths, git/graph failure). Otherwise build the existing module graph (dependency-cruiser JSON for Nex UI file relationships; workspace package graph for NSV) and expand reverse dependents transitively. Run affected ESLint/style targets, Vitest related tests plus changed tests, incremental/full applicable typecheck, and architecture checks. Print a concise evidence summary and propagate failures.

## 12. Alternatives Considered

Filename-only heuristics were rejected for missing shared dependency consumers. Running only Vitest changed was rejected because lint, style, typecheck, and architecture must also run. Always running comprehensive quality was rejected for active development feedback. Replacing dependency-cruiser/Vitest with custom parsers was rejected; custom logic only combines their existing outputs.

## 13. Technical Decisions

Use Git command output as the source of changed paths, dependency-cruiser JSON output for file dependency traversal in Nex UI, pnpm workspace manifest graph for NSV packages, Vitest related/changed for test selection, and existing lint/style/type/architecture commands. Fall back to comprehensive quality on uncertainty or protected change classes. Document static-analysis limits.

## 14. Implementation Strategy

Create record/changelog first. Implement detection helpers and runner scripts with unit tests; add package script command; validate targeted and fallback cases; document strategy/limitations; run focused tests, lint, typecheck, canonical quality; record results and update plan/changelog.

## 15. Atomic Commit Plan

Manual atomic boundaries: detection/runner scripts and tests; package/docs/plan/changelog changes. Runtime prohibits Git mutation; provide exact staging commands and commit messages for manual execution.

## 16. Detailed Implementation

Create baseline/status collection including untracked files, comprehensive trigger classifier, dependency consumer expansion, Vitest related test execution, affected lint/style/typecheck/architecture orchestration, and safe fallback. Add unit tests using temporary Git fixtures and synthetic graph inputs. Update scripts and documentation.

## 17. Affected Files and Modules

Affected-validation script(s) and tests, package scripts, engineering quality/traceability docs, ignore rules if needed, implementation plan, and changelog.

## 18. Public API and Contract Changes

No public product/package API changes.

## 19. Dependencies

Reuse installed Git, dependency-cruiser, Vitest, pnpm, ESLint, Stylelint, TypeScript, and existing scripts; no new runtime dependency planned.

## 20. Data and State Changes

No product persistence changes. Only local ignored affected/cache state if created.

## 21. Security Considerations

Git and subprocess commands use argument arrays without dynamic shell interpolation. Do not expose secrets; changed paths and commands are local evidence. Scripts must not delete files or stage/commit changes.

## 22. Performance Considerations

Targeted mode limits lint/style/test targets through graph relationships and Vitest related tests. Architecture/typecheck may remain repository-wide but use existing incremental/cache support. Comprehensive fallback intentionally runs full canonical quality.

## 23. Accessibility Considerations

No user-facing accessibility changes.

## 24. Internationalization Considerations

No user-facing copy changes.

## 25. Theme and UI/UX Considerations

No visual changes.

## 26. Error Handling

Unresolvable baseline, unreadable graph/manifest, unknown path class, empty affected module set with changed code, or command failure must surface an actionable error or comprehensive fallback. Never silently report success when detection is uncertain.

## 27. Edge Cases

Staged vs unstaged overlap, renames/deletions, untracked new source/test files, empty diff, detached HEAD, missing origin/main/main, config/lockfile/tooling changes, shared package consumer expansion, public API/design token changes, and missing CSS/tests are handled explicitly.

## 28. Unit Testing Strategy

Add unit tests for Git change collection including staged/unstaged/untracked and baseline diff, comprehensive trigger classification, graph consumer expansion, and fallback decisions. Use temporary Git fixtures or pure graph fixtures; keep tests isolated and unit-only.

## 29. Actual Unit Test Results

Pending implementation. Record exact commands and outcomes after execution.

## 30. Quality Gate Results

Pending implementation. Record targeted affected runs, comprehensive quality, lint, typecheck, architecture, and build results after execution.

## 31. Migration and Compatibility

Existing canonical commands remain compatible; affected validation is an added development command. Final closure still requires comprehensive quality.

## 32. Rollback Strategy

Remove affected-validation scripts/tests/package scripts/docs together; no data migration or product rollback needed.

## 33. Risks and Mitigations

False negatives from static graphs: expand through dependency graph, include changed test files, fallback on config/tooling/public/shared uncertainty. False positives: comprehensive fallback is safe but slower. Subprocess/path risk: use argument arrays and validate paths. Stale caches: affected mode reuses cache-safe lint/test settings and comprehensive triggers invalidation classes.

## 34. Known Limitations

Static dependency graphs cannot see runtime dynamic imports, reflection, generated code, external plugin behavior, or every semantic public API effect. Vitest related cannot see tests without static module edges. File-level Nex UI graph may omit external package internals. Uncertain or protected changes fall back to comprehensive validation; documentation states this.

## 35. Implementation Deviations

None yet. Record any deviation during implementation.

## 36. Implementation Progress

2026-12-27: Audited Git/Vitest/dependency-cruiser/pnpm capabilities; created affected-module validation plan and linked changelog entry before implementation.

## 37. Related Resources

Git commands, dependency-cruiser configuration/JSON output, Vitest related/changed docs, pnpm workspace filters, existing quality scripts, implementation traceability/quality docs.

## 38. Final Outcome

In progress. Do not mark complete until detection, runner, tests, documentation, targeted verification, and comprehensive quality pass.

## 39. Validation Plan

Validate plan/changelog before implementation. Add focused unit tests for Git changed-path collection, comprehensive triggers, consumer/dependency expansion, and fallback decisions. Exercise targeted validation on representative source/shared/test changes and comprehensive fallback on config/tooling changes. Run lint, typecheck, unit tests, architecture, build, and full canonical quality. Record actual commands/results and limitations.

## 40. Mandatory Implementation Workflow

1. Read applicable AGENTS.md files and skills. 2. Create and validate this plan and CHANGELOG entry. 3. Implement. 4. Add/update unit tests. 5. Execute applicable skills. 6. Run standard/custom lint. 7. Run affected unit tests. 8. Run applicable type checks. 9. Run build/architecture checks. 10. Correct all violations. 11. Record actual validation. 12. Create atomic Conventional Commits.
