---
id: IMP-0091
title: "Incremental validation and cache optimization"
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

# IMP-0091 — Incremental validation and cache optimization

## 1. Executive Summary

Introduce clearly separated incremental and comprehensive validation modes and configure native tool caches for faster local feedback without weakening repository quality gates. The comprehensive canonical pipeline remains mandatory before closure, merges, and release. Measure baseline and post-change execution time and record actual evidence.

## 2. Background and Context

The repository already has a canonical quality pipeline, unit coverage thresholds, governance validation, custom lint rules, TypeScript or Go builds, and Husky/Make orchestration. Current scripts run full validation commands without explicit incremental modes or complete cache-key invalidation coverage.

## 3. Problem Statement

Local development repeats unchanged validation work and does not expose a supported incremental mode. Tool-native caches are not consistently configured with namespaced invalidation keys that account for custom rules, configuration, dependencies, lockfiles, TypeScript settings, shared packages, and tool versions.

## 4. Motivation

Content-aware caching and affected-change execution shorten feedback while preserving the same engineering guarantees. Explicit comprehensive validation retains full repository inspection for final closure and merge.

## 5. Objectives

Configure supported native caching where available; document incremental versus comprehensive commands; ensure cache invalidation covers config, custom rules, dependencies, lockfile, TypeScript settings, shared packages, and tool versions; do not commit cache files; measure before/after performance; execute canonical quality gates.

## 6. Non-Objectives

Do not weaken or disable lint rules, custom rules, type checks, unit tests, coverage thresholds, architecture checks, documentation gates, build checks, or hook failure propagation. Do not add E2E/integration suites. Do not skip comprehensive checks for closure. Do not modify product behavior or public contracts.

## 7. Requirements

Preserve every existing validation rule and threshold. Reuse existing tool capabilities before adding a cache-key helper. Cache keys must invalidate on config/custom-rule/dependency/lockfile/TypeScript/shared-package/tool-version changes. Cache files stay under ignored local cache directories. Incremental mode documents affected checks and warns that shared dependencies, architecture, contracts, and configuration changes require broader validation. Comprehensive commands remain full.

## 8. Acceptance Criteria

Incremental and comprehensive modes are documented and runnable. Native caches are enabled for supported tools with invalidation-safe paths; custom rule/config/shared dependency changes change the cache key. Generated cache files are ignored and untracked. Canonical comprehensive quality passes with all existing thresholds unchanged. Baseline and post-change timings are recorded. Unit tests cover added cache helper or validator behavior.

## 9. Existing Implementation Analysis

Current Nex UI package scripts run full ESLint, Stylelint, Prettier, TypeScript, Vitest, architecture, build, package, and consumer checks. TypeScript typecheck is not configured for incremental state, and ESLint/Stylelint/Prettier caches are not configured with invalidation-safe paths covering custom rule, config, lockfile, tsconfig, and tool-version changes. Vitest cache capabilities are not exposed through an explicit incremental command.

## 10. Impact Analysis

Affected: package configuration, lint/format/test/build scripts, TypeScript cache configuration, optional cache-key helper and tests, ignore files, quality documentation, implementation plan, and changelog. Product source and public APIs stay unchanged.

## 11. Architecture and Design

Keep canonical comprehensive commands as the final gate. Add explicit incremental commands that use native tool caches and affected-test selection. Use a small tested cache-key resolver only where native invalidation misses config/custom-rule/dependency inputs. Store caches under ignored .cache, node_modules/.tmp, or .tools as owned by each repository.

## 12. Alternatives Considered

Using only tool-default caches was rejected where native hashes omit custom plugin implementation or shared dependency/tool inputs. Skipping tests or coverage in comprehensive mode was rejected. A custom external build system was rejected; native pinned tooling remains authoritative.

## 13. Technical Decisions

Use native --cache/--cache-strategy content and --cache-location where supported. Use TypeScript incremental/tsbuildinfo for typecheck while preserving clean builds. Expose Vitest changed/module-cache commands. Use a small repository-local cache-key resolver only for invalidation gaps and unit-test it. Preserve every threshold and rule. Report exact timing methodology.

## 14. Implementation Strategy

Create record and changelog first. Record baseline timings for incremental-equivalent and comprehensive commands. Implement cache paths and incremental commands, update ignore/docs, add tests, run targeted checks, rerun comprehensive quality, record before/after results, and update plan/changelog.

## 15. Atomic Commit Plan

Manual atomic boundaries: cache/key helper and tests; script/tsconfig/package scripts changes; documentation/plan/changelog. Runtime prohibits Git mutation; report exact staging commands and commit messages for manual execution.

## 16. Detailed Implementation

Document incremental versus comprehensive workflows and invalidation inputs. Configure native caches with ignored namespaced locations; use incremental TypeScript state where safe; reduce unambiguous repeated work without dropping final gates; add/update focused tests for cache-key or validator behavior; measure timing before and after.

## 17. Affected Files and Modules

Package scripts/configuration, lint/style/format/typecheck/test scripts, TypeScript configs, optional validation-cache helper and tests, ignore file, quality/engineering documentation, implementation plan, and changelog.

## 18. Public API and Contract Changes

No public package API or external contract changes.

## 19. Dependencies

No new runtime dependency is planned. Reuse existing pinned ESLint, Stylelint, Prettier, TypeScript, and Vitest tooling.

## 20. Data and State Changes

Only local ignored cache artifacts and build-info files are added. No product persistence changes.

## 21. Security Considerations

Cache files contain local validation results, not secrets; keep them ignored. Do not alter hook failure behavior. Cache path resolution must avoid arbitrary path deletion or escape.

## 22. Performance Considerations

Measure baseline and post-change timings. Gains come from skipped unchanged lint/style/format work, incremental TypeScript state, and Vitest module/result caching.

## 23. Accessibility Considerations

No user-facing accessibility changes.

## 24. Internationalization Considerations

No user-facing copy or locale changes.

## 25. Theme and UI/UX Considerations

No visual or theme changes.

## 26. Error Handling

Cache misses or corruption fall back to full tool execution. Cache-key failures and tool failures surface nonzero and are never masked.

## 27. Edge Cases

Stale cache after config/custom-rule/dependency/tool/tsconfig/shared-package changes must invalidate. Missing cache directories are created safely. Incremental commands never claim comprehensive coverage; final closure runs full canonical quality.

## 28. Unit Testing Strategy

Keep unit-test-only policy. Add focused tests for cache-key invalidation behavior and changed scripts; run existing affected unit tests. No browser, E2E, or integration suites.

## 29. Actual Unit Test Results

Pending implementation. Record exact commands and outcomes after execution.

## 30. Quality Gate Results

Pending implementation. Record baseline and post-change canonical quality timings and results after execution.

## 31. Migration and Compatibility

No consumer migration required. Existing commands remain compatible; new incremental commands supplement comprehensive quality.

## 32. Rollback Strategy

Revert cache configuration/scripts/config changes together; no data rollback required. Remove ignored local cache directories when reverting.

## 33. Risks and Mitigations

Stale cache risk: key on all invalidation inputs and test. Hidden weakening risk: keep comprehensive quality intact and verify thresholds. Script risk: focused tests and path guards. Tool incompatibility risk: verify native CLI support and measure. Concurrency risk: unique cache paths per tool/key.

## 34. Known Limitations

Incremental mode cannot infer every semantic cross-package effect; documentation directs broad/full validation for shared dependencies, architecture, lint config, contracts, and closure. Static cache keying cannot hash runtime/environment state completely. Native cache semantics remain owned by pinned tool versions.

## 35. Implementation Deviations

None yet. Record any deviation during implementation.

## 36. Implementation Progress

2026-12-27: Audited pipelines and native cache capabilities; created optimization plan and linked changelog entry before implementation.

## 37. Related Resources

Engineering quality gates, implementation workflow/traceability policies, package scripts or package scripts, lint/style/format/TypeScript/Vitest/Go configurations, and cache documentation.

## 38. Final Outcome

In progress. Do not mark complete until cache/incremental modes are verified, measured results recorded, and canonical quality passes.

## 39. Validation Plan

Validate plan/changelog before implementation. Measure baseline equivalent commands and canonical quality. Run focused cache/helper tests, cache warm/cold timing runs, lint, typecheck, affected unit tests, build/architecture validations, full pnpm quality, and implementation-record validation. Confirm cache invalidation scenarios and no threshold changes. Record actual commands/results and performance.

## 40. Mandatory Implementation Workflow

1. Read applicable AGENTS.md files and skills. 2. Create and validate this plan and CHANGELOG entry. 3. Implement. 4. Add/update unit tests. 5. Execute applicable skills. 6. Run standard/custom lint. 7. Run affected unit tests. 8. Run applicable type checks. 9. Run build/architecture checks. 10. Correct all violations. 11. Record actual validation. 12. Create atomic Conventional Commits.
