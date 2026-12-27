---
id: IMP-0075
title: "Automated engineering standards enforcement"
repository: nex-ui
area: "engineering-standards-enforcement"
type: "governance"
status: IN_PROGRESS
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations: []
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0075 — Automated engineering standards enforcement

## 1. Executive Summary

Review engineering requirements from AGENTS.md, skills, architecture and project documentation; identify requirements enforced only by manual review or AI instruction; and enforce automatable requirements through established tools, existing custom plugins, architecture validation, and typed validators integrated into pnpm lint.

## 2. Background and Context

Both repositories define extensive engineering requirements in AGENTS.md, skills, design/architecture docs and quality scripts. Many are enforced by existing ESLint, TypeScript, Stylelint, dependency-cruiser, Knip, jscpd and repository validators, but some still rely on manual review or prompt discipline.

## 3. Problem Statement

Requirements that depend only on reviewer memory or AI instruction recur as defects and cannot be verified reproducibly. Conversely, adding unnecessary custom rules duplicates established tooling and increases maintenance cost.

## 4. Motivation

Automated enforcement makes engineering standards objective, repeatable and visible in the canonical lint pipeline, while preserving existing gates and reserving manual review for semantic or subjective requirements.

## 5. Objectives

Map documented requirements to current automated enforcement; identify gaps; close automatable gaps using the mandated priority order; concentrate custom ESLint rules in the existing plugin; integrate validations into pnpm lint; add positive and negative tests for all custom rule changes; document non-automatable requirements; update skills, AGENTS.md and engineering docs; run complete quality pipelines and finalize records.

## 6. Non-Objectives

Do not weaken or remove existing validations, introduce suppression directives, duplicate equivalent standard-tool behavior in custom rules, add browser/E2E suites, publish packages, push remotely, or change unrelated runtime behavior.

## 7. Requirements

Create and validate this record and changelog entry before implementation; apply enforcement priority order; keep validators typed and tested; preserve all existing quality commands; update all affected documentation and skills.

## 8. Acceptance Criteria

Every automatable manual-only requirement identified is enforced through an established tool, configurable tool, existing custom plugin, architecture rule or typed validator; pnpm lint executes all applicable validations; new/modified custom rules have positive and negative unit tests; no suppressions or weakened gates are introduced; non-automatable requirements are explicitly documented; skills, AGENTS.md and engineering docs reflect automated enforcement; validation commands and complete quality pipelines are executed with recorded evidence.

## 9. Existing Implementation Analysis

Both repositories already run ESLint, TypeScript, Prettier, Stylelint, dependency-cruiser/Knip/jscpd and repository-specific governance validators through pnpm lint and pnpm quality. Requirement coverage and remaining manual-only gaps must be audited from AGENTS.md, skills and architecture documents.

## 10. Impact Analysis

Affected areas include ESLint configs and custom plugin rules/tests, Stylelint configuration, dependency-cruiser rules, repository governance scripts/tests, package lint scripts, AGENTS.md, skills and engineering documentation.

## 11. Architecture and Design

Maintain one enforcement pipeline per repository: primary pnpm lint runs governance prechecks, builds workspace/plugin artifacts, runs complete ESLint and styles, and executes all other applicable static validations. Custom rules live only in the existing project plugin and mirror established conventions.

## 12. Alternatives Considered

Relying on manual review or AI prompts was rejected because it is unverifiable and recurring. Duplicating standard-tool behavior with custom rules was rejected by the mandated priority order.

## 13. Technical Decisions

Use standard/configurable tool options first; extend the existing ESLint plugin only for repository-specific semantic requirements not covered by installed plugins; use typed validators for filesystem/cross-file repository policies; document subjective requirements with evidence expectations.

## 14. Implementation Strategy

Map requirements to enforcement, classify gaps, implement in priority order, add tests, wire into pnpm lint, update docs/AGENTS/skills, run validators and full quality gates, and finalize records.

## 15. Atomic Commit Plan

Human commits required because runtime policy prohibits Git mutation: separate record creation, automated enforcement implementation, tests, and documentation/skill updates.

## 16. Detailed Implementation

Pending implementation.

## 17. Affected Files and Modules

AGENTS.md files, skills, architecture/engineering documentation, ESLint configs and custom plugin rules/tests, Stylelint config/rules, dependency-cruiser config, repository validator scripts/tests, package lint scripts, implementation record and CHANGELOG.

## 18. Public API and Contract Changes

No runtime package API changes expected; lint/config validation contracts may become stricter.

## 19. Dependencies

Prefer existing installed tools; no new dependencies unless justified and documented.

## 20. Data and State Changes

None.

## 21. Security Considerations

Validators must not introduce secret scanning regressions or allow suppression; no remote publication.

## 22. Performance Considerations

New checks should integrate efficiently into existing lint runs and avoid duplicate scanning where possible.

## 23. Accessibility Considerations

Any accessibility requirement automated by existing tooling must preserve existing accessibility checks and not rely on subjective claims.

## 24. Internationalization Considerations

Localization requirements remain mostly manual/semantic unless an existing tool enforces them; document non-automatable parts.

## 25. Theme and UI/UX Considerations

Design and visual requirements should use established tooling where feasible; subjective visual quality remains manual with documented evidence.

## 26. Error Handling

Validators must fail clearly with actionable paths/messages, never silently pass or weaken gates on input errors.

## 27. Edge Cases

Configuration files, tests, scripts and generated/excluded paths need explicit scope decisions; avoid both false positives and accidental exclusions.

## 28. Unit Testing Strategy

Add positive, negative and edge tests for all new/modified custom rules and validators; preserve unit-test-only strategy.

## 29. Actual Unit Test Results

Pending execution.

## 30. Quality Gate Results

Pending execution.

## 31. Migration and Compatibility

Existing lint commands and quality pipelines remain the canonical entry points; enforcement additions are backward-compatible for compliant code.

## 32. Rollback Strategy

Revert specific new rules, configs, scripts and docs without weakening unrelated gates.

## 33. Risks and Mitigations

Risk of false positives: validate against full codebase and add focused tests. Risk of duplicate tooling: follow priority order and document rationale.

## 34. Known Limitations

Requirements requiring human judgment, product intent, visual assessment or external state cannot be fully automated; document them explicitly.

## 35. Implementation Deviations

Pending implementation.

## 36. Implementation Progress

2026-12-26: Created plan and changelog entry; pending requirement-to-enforcement audit and implementation.

- 2026-12-26 reconciliation (IMP-0085): classified IMP-0075 as IN_PROGRESS. Reconciled as IN_PROGRESS (IMP-0085): enforcement, custom rules and validators are active and the quality gate passes; the formal requirement-to-enforcement matrix and non-automatable exceptions record are still required by the plan.

## 37. Related Resources

AGENTS.md files, skills, architecture/design/engineering documentation, quality gates, ESLint plugin, Stylelint/dependency-cruiser configs, repository validators.

## 38. Final Outcome

Reconciled as IN_PROGRESS (IMP-0085): enforcement, custom rules and validators are active and the quality gate passes; the formal requirement-to-enforcement matrix and non-automatable exceptions record are still required by the plan.

## 39. Validation Plan

Before implementation, validate this record and changelog. Inventory documented engineering requirements and map each to existing enforcement or manual-only status. For each new/modified rule or validator, run positive and negative unit tests. Run canonical pnpm lint in both repositories and the complete pnpm quality pipelines. Confirm new validations execute inside pnpm lint, no suppressions or weakened gates exist, skills/AGENTS/docs match enforcement, and record exact command evidence in sections 29-30 before finalizing.
