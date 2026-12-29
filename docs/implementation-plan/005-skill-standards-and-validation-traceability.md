---
id: IMP-005
title: "Standardize skills and validation traceability"
repository: nex-ui
area: "governance"
type: "governance"
status: AWAITING_DELIVERY
created: 2026-12-29
updated: 2026-12-29
completed: null
related_implementations: []
related_issues: []
related_pull_requests: []
related_decisions: []
depends_on: []
remediation_of:
  - IMP-001
  - IMP-003
remediation_reason: "IMP-001 and IMP-003 remain active delivery records; this governance implementation standardizes the recovered .agents skill tree and adds executable validation traceability without replacing their product behavior or delivery evidence."
breaking_change: false
affected_versions: []
---

# IMP-005 — Standardize skills and validation traceability

## 1. Executive Summary

Standardize every repository-owned Nex UI skill under `.agents/skills/` with complete activation, ownership, prerequisite, implementation, prohibited-pattern, related-skill, validation, remediation, definition-of-done, and evidence sections; define lifecycle activation; add a validation traceability matrix; and extend the existing governance validator and tests to enforce the standard.

## 2. Background and Context

IMP-003 moved skills to `.agents/skills/`. Existing skills vary in structure and the governance validator checks only a subset of headings, metadata, line limits, catalog links, and path references. Engineering standards exist in AGENTS.md, docs/architecture, docs/design, docs/engineering, package/eslint/stylelint/Vitest configuration, scripts, Husky hooks, and GitHub Actions.

## 3. Problem Statement

Skill instructions do not consistently expose scope, prerequisites, prohibited patterns, related skills, evidence, or exact repository commands, and validation traceability is scattered across engineering documentation rather than mapped requirement by requirement.

## 4. Motivation

Make repository-owned skills complete, discoverable, executable contracts whose requirements map to actual scripts, tests, and CI gates without inventing tools or claiming semantic review as automated enforcement.

## 5. Objectives

Standardize all 13 skills; keep each under 200 lines; define the 16-phase lifecycle activation matrix; add `docs/engineering/SKILL_VALIDATION_TRACEABILITY.md`; extend `validate-repository-governance.mjs` and tests; remove obsolete FlowGraph instructions from skills; preserve unrelated product behavior.

## 6. Non-Objectives

No component, design, package, release, dependency, workflow, branch-protection, or product behavior changes; no new orchestration system; no browser/E2E suites; no weakening of existing gates or coverage thresholds.

## 7. Requirements

Every skill declares valid frontmatter and the required headings; skills reference real scripts and configuration; prohibited patterns and related skills are explicit; activation covers all lifecycle phases; traceability distinguishes automated from semantic review; validators reject missing sections, invalid validation commands, obsolete paths, and FlowGraph references; positive and negative tests cover each new rule.

## 8. Acceptance Criteria

All skills pass structural validation and line limits; activation matrix lists all lifecycle phases and skills; traceability document maps each standard to owning skill, documentation, enforcement, command, tests, and CI; validator tests prove positive and negative cases; focused and full `pnpm quality` pass; atomic commit delivered through existing branch and PR workflow.

## 9. Existing Implementation Analysis

`validate-repository-governance.mjs` validates skill frontmatter, names, required headings, line limits, catalog inclusion, documentation links, discovery configuration, and agent skill references. `package.json` defines lint, test, coverage, docs, architecture, build, package, consumer, and affected commands. Skills currently lack mandatory Scope and ownership, Prerequisites, Prohibited patterns, Related skills, and Evidence sections.

## 10. Impact Analysis

Affected: `.agents/skills/`, `docs/engineering/SKILL_VALIDATION_TRACEABILITY.md`, `scripts/governance/validate-repository-governance.mjs` and its tests, `CHANGELOG.md`, and this plan. Unaffected: product source, contracts, dependencies, workflows, release metadata, and design tokens.

## 11. Architecture and Design

Keep `.agents/skills/` as the sole canonical repository skill tree. Skills stay concise operational contracts linked to canonical engineering documents. The traceability matrix maps requirements to owning skills, canonical docs, executable enforcement, commands, positive/negative tests, CI gates, and semantic-review limits. Existing governance validation remains the single enforcement entry point.

## 12. Alternatives Considered

Creating a new orchestration system or duplicate skill validator was rejected because existing `.agents` discovery and governance validation already cover structural checks. Rewriting all engineering docs was rejected to keep the change bounded and avoid duplicating canonical sources.

## 13. Technical Decisions

Enforce the same section contract for every skill, validate `pnpm` scripts referenced in each Validation section against `package.json`, require lifecycle phases in `SKILL_ACTIVATION.md`, reject legacy paths and FlowGraph references in skills, and document standards in one traceability matrix.

## 14. Implementation Strategy

Create this plan and changelog entry; update skills; update catalog and activation matrix; add traceability document; extend validator and tests; format; run focused tests, governance, and full quality; record evidence; commit and open a pull request.

## 15. Atomic Commit Plan

One implementation commit for skills, validator, tests, traceability document, plan evidence, and changelog; one follow-up documentation commit records the open pull request reference without changing code.

## 16. Detailed Implementation

Update each skill with complete headings and exact commands; add 16 lifecycle phases to SKILL_ACTIVATION.md; create SKILL_VALIDATION_TRACEABILITY.md; extend validator checks and Vitest fixtures; update plan and changelog evidence.

## 17. Affected Files and Modules

`.agents/skills/*/SKILL.md`, `.agents/skills/README.md`, `.agents/skills/SKILL_ACTIVATION.md`, `docs/engineering/SKILL_VALIDATION_TRACEABILITY.md`, `scripts/governance/validate-repository-governance.mjs`, `scripts/governance/validate-repository-governance.test.mjs`, `CHANGELOG.md`, and this plan.

## 18. Public API and Contract Changes

No public package API changes. Repository skill contracts gain mandatory sections and validation traceability.

## 19. Dependencies

No dependency changes. Existing Node, pnpm, Prettier, ESLint, Stylelint, Vitest, dependency-cruiser, and Graphify tooling remain unchanged.

## 20. Data and State Changes

No runtime data or persistence changes. Governance records and skill metadata change.

## 21. Security Considerations

Skills preserve secret, credential, dependency, package, and validation policies; no sensitive data is introduced. Automated checks remain structural; security reviews remain semantic.

## 22. Performance Considerations

Validator additions are linear scans over repository text and add negligible runtime.

## 23. Accessibility Considerations

The accessibility skill retains mandatory visual and semantic review; no UI behavior changes.

## 24. Internationalization Considerations

No locale or translation behavior changes; engineering instructions remain English.

## 25. Theme and UI/UX Considerations

No visual rendering changes. Design-system and theme skill contracts remain intact.

## 26. Error Handling

Validator findings identify the skill path, missing section, unknown command, obsolete path, or missing lifecycle phase and exit nonzero.

## 27. Edge Cases

Handle commands with `--` flags, `pnpm --filter`, and `pnpm exec`; ignore fenced examples where not commands; preserve historical plan references outside skills.

## 28. Unit Testing Strategy

Extend `validate-repository-governance.test.mjs` with fixtures covering complete skills, missing sections, unknown validation scripts, lifecycle phase omission, obsolete paths, and FlowGraph references.

## 29. Actual Unit Test Results

2026-12-29: `pnpm exec vitest run scripts/governance/validate-repository-governance.test.mjs` passed (1 file / 32 tests). Full `pnpm quality` passed (77 test files / 474 tests; README tests 1 file / 11 tests).

## 30. Quality Gate Results

2026-12-29: `pnpm quality` exited 0: lint (governance, release, workflows, script organization, source comments, styles, theme, architecture, docs, ESLint zero warnings), typecheck, `test:coverage` (statements 94.84%, branches 88.33%, functions 97.89%, lines 94.89%), docs checks, Prettier check, showcase build/verification, library build, package verification (`@nexglobalorg/nex-ui@0.13.0`, 58 production files, 80,915 compressed bytes), and isolated packed consumer verification all passed. `pnpm implementation:validate` and `pnpm format:check` passed; `node scripts/governance/validate-repository-governance.mjs` validated governance documentation and skills. Every skill declares Validation scripts, Configuration files and Regression tests with existing repository-relative paths; missing declarations and missing paths are rejected by governance validation with positive/negative coverage. No FlowGraph reference or legacy skill path remains in `.agents/skills`; all 13 skills are within the 200-line limit. The FlowGraph-removal PR remains a separate dependency for repository-wide historical references.

## 31. Migration and Compatibility

All repository skills migrate together; no duplicate skill tree or compatibility alias is created. Existing agent skill references remain valid.

## 32. Rollback Strategy

Revert the implementation commit on the dedicated delivery branch without rewriting history; restore prior skill files from the commit parent if needed.

## 33. Risks and Mitigations

Risk of breaking existing skills or validators: mitigated by fixing all skills and adding positive/negative tests before running full quality. Risk of false claims: traceability distinguishes automated enforcement from semantic review.

## 34. Known Limitations

Historical FlowGraph references in other active PRs and baseline records are owned by the FlowGraph-removal pull request; this change removes FlowGraph instructions from skills and records the dependency. Visual and semantic reviews remain human review responsibilities.

## 35. Implementation Deviations

Validator additionally rejects obsolete legacy skill paths and retired FlowGraph guidance in skills, validates pnpm scripts referenced by skills against `package.json`, requires explicit Validation scripts, Configuration files and Regression tests declarations whose repository-relative paths exist, and requires 16 lifecycle phases plus traceability matrix markers. The explicit reference declarations close the review gap where skills named commands without naming their governing scripts, configuration and regression tests. Skill content moved explanatory detail to existing canonical docs and kept every skill below 200 lines; the accessibility skill preserved the full proactive padding review checklist item while condensing duplicated validation prose to meet the limit; traceability script references use exact repository paths and a no-op test replacement was removed.

## 36. Implementation Progress

2026-12-29: Created plan and changelog entry before edits; standardized all 13 skills, updated catalog and lifecycle activation matrix, added the traceability matrix, extended validator and tests, corrected oversized skill and obsolete path finding, and reran canonical gates. Atomic commit `0eb9856` is on `chore/skill-standards-traceability`; PR https://github.com/NexGlobalOrg/nex-ui/pull/41 is open against the stacked `.agents` migration branch `chore/repository-skill-agent-ownership` (PR #40). Independent review, required CI and owner-controlled merge remain pending.

2026-12-29: Review gap closure added Validation scripts, Configuration files and Regression tests declarations to every skill and extended governance validation/tests to require non-empty declarations and existing repository-relative paths; no gate was weakened.

## 37. Related Resources

`docs/engineering/IMPLEMENTATION_WORKFLOW.md`, `docs/engineering/QUALITY_GATES.md`, `docs/engineering/CODE_QUALITY_POLICY.md`, `docs/architecture/DEPENDENCY_RULES.md`, `.agents/skills/SKILL_ACTIVATION.md`.

## 38. Final Outcome

All skills, lifecycle activation, traceability documentation, validator rules, and positive/negative tests are implemented and locally validated with canonical `pnpm quality` passing. Implementation is committed and pushed; correction commit adds explicit skill reference declarations and path validation. PR https://github.com/NexGlobalOrg/nex-ui/pull/41 remains open for independent review, required CI verification, retargeting after PR #40, and manual owner squash merge.

## 39. Validation Plan

Run focused `pnpm exec vitest run scripts/governance/validate-repository-governance.test.mjs`, `pnpm implementation:validate`, `pnpm docs:check`, `pnpm lint:governance`, `pnpm format:check`, and full `pnpm quality`. Verify every skill has required sections and valid commands, all lifecycle phases exist, traceability references resolve, and positive/negative validator tests pass.

## 40. Mandatory Implementation Workflow

- [x] 1. Read applicable AGENTS.md files and skills.
- [x] 2. Create and validate this numbered plan and its CHANGELOG entry before edits.
- [x] 3. Implement the changes.
- [x] 4. Add or update relevant unit tests.
- [x] 5. Execute applicable skills.
- [x] 6. Execute relevant standard and custom lint validations.
- [x] 7. Execute affected unit tests.
- [x] 8. Execute applicable type checking.
- [x] 9. Execute applicable build and architecture validations.
- [x] 10. Correct all introduced or affected violations.
- [x] 11. Record actual validation results.
- [x] 12. Create atomic Conventional Commits.
