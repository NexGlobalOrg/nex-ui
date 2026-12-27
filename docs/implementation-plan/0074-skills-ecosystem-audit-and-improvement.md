---
id: IMP-0074
title: "Skills ecosystem audit and improvement"
repository: nex-ui
area: "skills-governance"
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

# IMP-0074 — Skills ecosystem audit and improvement

## 1. Executive Summary

Audit the entire skill ecosystem of the repository, execute every skill's validation procedures across the full codebase, correct confirmed problems, and improve or add focused skills that define objective acceptance criteria and required verification evidence.

## 2. Background and Context

Nex UI maintains project-owned skills in `.github/skills/`, a skill catalog and activation matrix, `scripts/governance/validate-repository-governance.mjs`, canonical docs and `pnpm quality`. The audit covers all 13 skills and the full package/showcase/docs surface.

## 3. Problem Statement

Individual skills may be outdated, incomplete, ambiguous, generic, duplicated, contradictory, misaligned with current architecture, or missing objective acceptance criteria and evidence requirements. Reading skills alone does not establish that their validation procedures were executed against the whole repository.

## 4. Motivation

Agents and maintainers rely on skills as executable workflows. Weak or overlapping skills cause recurring defects, inconsistent validation, and incomplete evidence. Auditing and correcting the ecosystem improves repeatable engineering quality.

## 5. Objectives

Inventory and read every skill; run each applicable validation procedure over the entire codebase; classify each skill against the audit criteria; consolidate duplicate or contradictory guidance; strengthen existing skills with purpose, scope, activation, mandatory requirements, validation, anti-patterns, remediation, acceptance criteria and evidence; add focused skills only where a real responsibility gap exists; update catalog, activation matrix, AGENTS references and validators; correct all confirmed source or documentation problems required by those skills.

## 6. Non-Objectives

Do not publish packages, push remotely, deploy infrastructure, weaken quality gates, disable rules, introduce browser automation suites, rewrite unrelated historical records, or create redundant skills for concerns already covered clearly.

## 7. Requirements

Create and validate this numbered implementation record and its CHANGELOG entry before changes; preserve repository conventions and the 200-line skill limit; keep one responsibility per skill; run repository lint and quality gates; keep changes atomic and traceable; leave commit creation to a human where runtime policy forbids Git mutations.

## 8. Acceptance Criteria

Every skill has been read and audited against all listed quality criteria; every applicable validation procedure has been executed against the full repository and reported with evidence; confirmed violations from those procedures are corrected; skills define all required workflow elements including measurable acceptance criteria and verification evidence; no overlapping unnecessary skills are introduced; catalog and activation matrix remain aligned; skill validators and applicable lint/quality gates pass or remaining blockers are documented with exact evidence.

## 9. Existing Implementation Analysis

Inventory found 13 skill directories under `.github/skills/`: accessibility-visual-quality, agent-graphify-maintenance, component-development, component-testing, design-system, external-library-integration, frontend-architecture, implementation-traceability, motion-system, package-release-validation, project-compliance-audit, quality-gate-integrity and source-code-documentation.

## 10. Impact Analysis

Affected files include SKILL.md files, skill catalog and activation matrix, AGENTS references where skill workflows change, skill validation scripts/tests when stricter checks are added, canonical docs referenced by skills, and any source or documentation files confirmed non-compliant by executed skill procedures.

## 11. Architecture and Design

Treat skills as one governance system: inventory, read, map responsibilities to avoid overlap, execute each validation procedure, record findings, remediate confirmed issues in owning files, strengthen skill contracts, update validators to enforce objective structure and evidence, and validate the full repository.

## 12. Alternatives Considered

Reading skills and reporting subjective recommendations was rejected because the objective requires executing validation procedures and correcting confirmed problems. Creating a broad new catch-all skill was rejected because it would overlap existing specialized workflows.

## 13. Technical Decisions

Preserve the native skills directory and existing validator commands; improve skills in place when ownership is correct; add a new skill only for a demonstrated responsibility gap; enforce required sections and measurable evidence with existing governance mechanisms rather than suppressive exceptions.

## 14. Implementation Strategy

Create and validate plan/changelog; inventory and read each skill; execute validations; classify findings; update skills, catalog, activation matrix and validators; fix confirmed repo violations; run skill validators, lint, format and quality gates; record actual evidence and finalize records.

## 15. Atomic Commit Plan

Human commits required because runtime policy forbids git mutation: separate coherent units for implementation records, skill content and catalog improvements, validator/test updates, and confirmed code/documentation corrections.

## 16. Detailed Implementation

Pending implementation.

## 17. Affected Files and Modules

.github/skills/**/SKILL.md, .github/skills/README.md, .github/skills/SKILL_ACTIVATION.md, AGENTS.md skill references, scripts/governance/validate-repository-governance.mjs and its tests when validation changes, docs referenced by skills, package.json/README/docs or source files confirmed non-compliant.

## 18. Public API and Contract Changes

None expected for runtime package APIs. Skill metadata, mandatory sections, catalog/matrix parity and validator contracts may become stricter.

## 19. Dependencies

No runtime dependency additions expected; changes should use existing validation tooling.

## 20. Data and State Changes

None.

## 21. Security Considerations

Skill validation procedures may inspect repository content; do not introduce secrets, unsafe commands, destructive operations, or remote publication steps.

## 22. Performance Considerations

Validation procedures should rely on canonical commands and targeted checks where possible; no runtime performance impact is expected.

## 23. Accessibility Considerations

Skills governing accessibility and visual quality must retain concrete acceptance evidence and verification procedures; no accessibility regressions may be introduced.

## 24. Internationalization Considerations

Skill documentation remains English; no locale behavior changes expected.

## 25. Theme and UI/UX Considerations

Visual and design skills must remain aligned with current tokens, themes and documented visual verification evidence; no UI changes are planned except confirmed required corrections.

## 26. Error Handling

If a skill procedure fails, record the exact command/output, determine whether the skill or repository is wrong, correct the underlying cause, and rerun the validation rather than suppressing it.

## 27. Edge Cases

Skills that reference unavailable tooling or release-blocked workflows must state truthful limits and required evidence. Overlapping skills must be consolidated or given explicit non-overlapping ownership.

## 28. Unit Testing Strategy

Add or update focused unit tests for any modified skill validation scripts; retain unit-test-only strategy; run existing skill and governance test suites.

## 29. Actual Unit Test Results

Pending execution.

## 30. Quality Gate Results

Pending execution.

## 31. Migration and Compatibility

Existing skill paths and commands remain compatible where possible; stricter requirements apply to all skills and are documented centrally.

## 32. Rollback Strategy

Restore prior skill files, catalog, activation matrix, validators, plan and changelog entries without rewriting history.

## 33. Risks and Mitigations

Risk of subjective audit: mitigate with objective criteria and executed command evidence. Risk of overlap: maintain a responsibility map. Risk of breaking validators: add focused tests and run canonical gates.

## 34. Known Limitations

Remote publication, push and Git commit creation may remain blocked by runtime policy; such steps must be reported with exact human follow-up.

## 35. Implementation Deviations

Pending implementation.

## 36. Implementation Progress

2026-12-26: Created plan and changelog entry; pending full skill reads, validation execution, remediation and gate evidence.

- 2026-12-26 reconciliation (IMP-0085): classified IMP-0074 as IN_PROGRESS. Reconciled as IN_PROGRESS (IMP-0085): repository skill checks pass, but the original requirements demand a complete skill-by-skill audit with recorded validation evidence; that matrix/evidence remains outstanding.

## 37. Related Resources

Repository skill catalog and activation matrix, AGENTS.md, skill validator scripts, canonical quality documentation, CHANGELOG.

## 38. Final Outcome

Reconciled as IN_PROGRESS (IMP-0085): repository skill checks pass, but the original requirements demand a complete skill-by-skill audit with recorded validation evidence; that matrix/evidence remains outstanding.

## 39. Validation Plan

Before editing skills: validate this record and changelog. Execute every skill's applicable validation procedures against the entire repository using their exact canonical commands and record outputs. Run the skill-specific validator command (and tests), formatting, lint, and the repository quality gate. Confirm every stated acceptance criterion with command output and file/content evidence; record results in sections 29-30 and finalize the record only when verified or with documented blockers.
