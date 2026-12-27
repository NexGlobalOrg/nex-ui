---
id: IMP-0093
title: "Standardized quality commands"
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

# IMP-0093 — Standardized quality commands

## 1. Executive Summary

Standardize developer-facing validation commands across NexGlobal repositories without weakening any quality gate or duplicating implementations. Provide canonical affected counterparts for lint, test, and quality, route them through the existing affected-validation implementation and native cached tooling, update Husky development feedback, and document comprehensive closure expectations.

## 2. Background and Context

The repositories already have comprehensive quality pipelines, custom lint/rule tooling, cached lint/type/test mechanisms, architecture checks, and graph-backed affected-module validation. Command names and affected counterparts remain inconsistent between repositories and between high-level and tool-specific scripts; Husky hooks still invoke full validation commands in several paths.

## 3. Problem Statement

Developers lack one uniform set of commands for lint, test, typecheck, and quality plus their affected variants. Existing alias/incremental names differ by repository, some commands duplicate sub-validations, and hooks do not consistently use the fast affected path during development.

## 4. Motivation

Consistent commands reduce cognitive overhead, encourage fast graph-backed development feedback, and keep comprehensive quality as the explicit final gate. Shared affected implementations and canonical command composition avoid drift and duplicated validation logic.

## 5. Objectives

Provide canonical `lint`, `lint:affected`, `test`, `test:affected`, `typecheck`, `quality`, and `quality:affected` commands (Makefile equivalents in NexLightChain), route affected variants through one graph-backed implementation, remove duplicated validation composition, update custom lint participation, configure Husky fast validation, keep CI authoritative and comprehensive, update AGENTS/skills/README/engineering docs, validate every command, and preserve all quality gates.

## 6. Non-Objectives

Do not weaken, bypass, or remove any lint, test, type, coverage, architecture, documentation, build, security, or governance gate. Do not add E2E or integration suites. Do not commit cache files. Do not replace comprehensive quality with affected validation for closure, merge, or release.

## 7. Requirements

Provide equivalent canonical commands across repositories. Preserve existing conventions where they already satisfy responsibilities. Avoid duplicated validation implementations. Use standard tools and supported cache mechanisms. Ensure custom lint rules run through canonical lint commands. Configure Husky with appropriate fast development checks. Keep CI authoritative and require comprehensive quality before merging. Update AGENTS.md, skills, README.md, and engineering documentation. Validate every introduced/modified command. Do not weaken any gate.

## 8. Acceptance Criteria

All requested command names exist and invoke their intended checks. Affected variants reuse the single affected-validation implementation and emit clear fallback behavior. Comprehensive quality remains complete and uses canonical commands without duplicate validation. Custom lint rules run in canonical lint commands. Husky uses fast affected validation while comprehensive quality remains pre-push/CI. AGENTS, skills, README, and engineering docs describe exact commands and limits. Each new/modified command is executed and recorded. Full canonical quality passes in all affected repositories.

## 9. Existing Implementation Analysis

Nex UI and NexSignVault package scripts already expose lint/test/typecheck/quality and an affected-validation script plus cached incremental helpers; command naming and quality composition contain duplicated tool steps. NexLightChain exposes Make lint/test/quality and a fast cached incremental target but lacks standardized affected command names. Husky hooks currently invoke full lint/test in several repositories.

## 10. Impact Analysis

Affected: package scripts/Makefile targets, affected-validation CLI modes and tests, Husky hook commands, quality/documentation/AGENTS/skills/README references, implementation plans, and changelogs. Product behavior and public APIs stay unchanged.

## 11. Architecture and Design

Make comprehensive commands the authoritative final gate. Define canonical affected commands that delegate to the single affected-validation script with mode selection (`lint`, `test`, or full affected quality). Compose comprehensive quality from canonical subcommands where practical to avoid duplicate work. Keep Makefile orchestration for NexLightChain and reuse native Go caches for its fast affected-mode targets. Hooks use fast affected validation; pre-push and CI retain comprehensive quality.

## 12. Alternatives Considered

Adding separate scripts per affected concern was rejected because it would duplicate dependency detection, fallback logic, and command orchestration. Keeping multiple inconsistent alias names was rejected for developer confusion. Running only affected validation in CI was rejected because shared/config/public changes can require repository-wide validation.

## 13. Technical Decisions

Use one affected-validation script with explicit modes, one canonical package script/hook per responsibility, existing cached tool invocations, and canonical quality composition. Preserve existing command names where equivalent. Document fallback and mandatory comprehensive closure. No new runtime dependency.

## 14. Implementation Strategy

Create plan/changelog first. Update affected-validation modes and tests, canonical scripts/targets, hook commands, and documentation; validate individual commands and full quality; record evidence; update plan/changelog.

## 15. Atomic Commit Plan

Manual atomic boundaries: affected command implementation/tests; canonical scripts/Makefile/hooks; documentation/plan/changelog. Runtime prohibits Git mutation; report exact staging commands and messages.

## 16. Detailed Implementation

Add/standardize canonical commands and affected aliases; remove duplicate sub-validation chains; update Husky pre-commit; update Makefile targets for NLC; update AGENTS, skills, README, and engineering docs; run all introduced/modified commands and canonical quality.

## 17. Affected Files and Modules

Package manifests/scripts, Makefile, affected-validation scripts/tests, Husky hooks, AGENTS.md, skills, README, engineering quality/traceability docs, implementation plans, and CHANGELOG.

## 18. Public API and Contract Changes

No product/package public API changes.

## 19. Dependencies

No new dependency planned; reuse existing tools and caches.

## 20. Data and State Changes

No product persistence changes; local ignored caches only.

## 21. Security Considerations

Hooks/commands do not bypass gates or expose secrets; subprocess paths use validated args; no Git mutation in automated scripts.

## 22. Performance Considerations

Affected commands reuse graph filtering and native caches; comprehensive commands avoid duplicate tool runs where composition permits; CI/pre-push retain full validation.

## 23. Accessibility Considerations

No user-facing changes.

## 24. Internationalization Considerations

No user-facing copy changes.

## 25. Theme and UI/UX Considerations

No visual changes.

## 26. Error Handling

Commands exit nonzero on detection or validation failure; affected detection uncertainty falls back to comprehensive validation; missing scripts/unknown modes report actionable errors.

## 27. Edge Cases

Empty changes, staged/unstaged/untracked changes, shared dependency consumers, configuration/tooling changes, no affected tests, hook invocation with only docs changes, and root-only commits are handled through affected fallback and explicit comprehensive commands.

## 28. Unit Testing Strategy

Keep unit-only policy. Extend affected-validation tests for mode selection and canonical command behavior; validate all introduced/modified scripts and Make targets. No browser/E2E/integration suites.

## 29. Actual Unit Test Results

Pending implementation. Record exact commands and results after execution.

## 30. Quality Gate Results

Pending implementation. Record individual command checks and full canonical quality results after execution.

## 31. Migration and Compatibility

Existing comprehensive commands remain compatible; affected commands become standardized canonical names while retaining compatibility aliases where useful.

## 32. Rollback Strategy

Revert command scripts/hooks/docs together; no data migration required.

## 33. Risks and Mitigations

Risk of command drift: single affected implementation plus docs; risk of weakening: keep quality composition complete and verify thresholds; risk of hooks slowing: use affected modes; risk of NLC duplicated work: centralized Make targets and caches.

## 34. Known Limitations

Affected detection shares graph limitations (dynamic imports, generated code, external internals); fallback comprehensive handles uncertainty. NLC affected mode uses native Go caches and fast target subsets; comprehensive quality remains mandatory for closure.

## 35. Implementation Deviations

None yet. Record deviations during implementation.

## 36. Implementation Progress

2026-12-27: Audited current scripts, hooks, docs, and Make targets; created standardized-command plan and linked changelog entry before implementation.

## 37. Related Resources

Package scripts, Makefile, affected-validation scripts/tests, Husky hooks, quality/traceability/implementation-workflow docs, AGENTS.md, skills, README, and changelog.

## 38. Final Outcome

In progress. Do not mark complete until commands, hooks, docs, targeted command validation, and full quality pass.

## 39. Validation Plan

Validate plan/changelog before implementation. Extend/run affected-validation unit tests. Execute each canonical command and affected variant (including fallback and targeted paths). Run lint, typecheck, unit tests, architecture, build, and full canonical quality. Confirm hooks and docs reference exact commands and no threshold/rule weakened. Record actual results.

## 40. Mandatory Implementation Workflow

1. Read applicable AGENTS.md files and skills. 2. Create and validate this plan and CHANGELOG entry. 3. Implement. 4. Add/update unit tests. 5. Execute applicable skills. 6. Run standard/custom lint. 7. Run affected unit tests. 8. Run applicable type checks. 9. Run build/architecture checks. 10. Correct all violations. 11. Record actual validation. 12. Create atomic Conventional Commits.
